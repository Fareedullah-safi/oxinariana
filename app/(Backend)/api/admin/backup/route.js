import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import {
  requireDeletePermission,
  requireEditPermission,
} from "@/Lib/AdminPermission/adminPermissions";

import connectDB from "@/Lib/mongoDB";
import Backup from "@/Models/Backup/Backup";
import { Section } from "@/Lib/admin/site";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

const MAX_AUTO_BACKUPS = 5;

// Same response format the Backup Manager already uses.
const reply = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

const savedSections = (backup) => (Array.isArray(backup?.sections) ? backup.sections : []);

// --------------------------------------------------
// CREATE
// --------------------------------------------------
async function createBackup({ name, note = "", kind = "manual" }) {
  const sections = await Section.find({}).select("key content cards -_id").lean();
  const backup = await Backup.create({ name, note, kind, sections });
  return backup.toObject();
}

// Keep the five most recent automatic safety backups.
async function pruneAutoBackups() {
  const old = await Backup.find({ kind: "auto" })
    .sort({ createdAt: -1, _id: -1 })
    .skip(MAX_AUTO_BACKUPS)
    .select("_id")
    .lean();

  if (old.length) await Backup.deleteMany({ _id: { $in: old.map((b) => b._id) } });
}

// --------------------------------------------------
// CHECK A SNAPSHOT BEFORE TOUCHING LIVE DATA
// --------------------------------------------------
async function checkSnapshot(backup) {
  if (!Array.isArray(backup.sections)) throw new Error("Invalid backup format.");

  const keys = new Set();

  for (const item of backup.sections) {
    if (
      typeof item?.key !== "string" ||
      !item.key.trim() ||
      !isObject(item.content) ||
      !Array.isArray(item.cards) ||
      keys.has(item.key)
    ) {
      throw new Error("The backup contains an invalid or duplicate section.");
    }
    keys.add(item.key);

    await new Section({ key: item.key, content: item.content, cards: item.cards }).validate();
  }

  if (keys.size === 0) throw new Error("This backup has no sections.");
}

// --------------------------------------------------
// RESTORE
// --------------------------------------------------
// Restores each saved section by key. Sections created later stay in place.
async function restoreBackup(backup) {
  const items = savedSections(backup);
  if (!items.length) return 0;

  await Section.bulkWrite(
    items.map((s) => ({
      updateOne: {
        filter: { key: s.key },
        update: { $set: { content: s.content, cards: s.cards }, $inc: { revision: 1 } },
        upsert: true,
      },
    }))
  );

  return items.length;
}

// --------------------------------------------------
// GET /api/admin/backup  → list
// --------------------------------------------------
export async function GET() {
  try {
    const permission = await requireEditPermission();
    if (!permission.authorized) return permission.response;

    await connectDB();

    const rows = await Backup.aggregate([
      { $sort: { createdAt: -1, _id: -1 } },
      {
        $project: {
          _id: { $toString: "$_id" },
          name: 1,
          createdAt: 1,
          note: { $ifNull: ["$note", ""] },
          kind: { $ifNull: ["$kind", "manual"] },
          sectionKeys: {
            $map: {
              input: { $cond: [{ $isArray: "$sections" }, "$sections", []] },
              as: "s",
              in: "$$s.key",
            },
          },
        },
      },
    ]);

    const backups = rows.map((b) => ({
      ...b,
      pageCount: 0,
      navbarSaved: b.sectionKeys.includes("navbar"),
    }));

    return reply({ success: true, backups });
  } catch (error) {
    console.error("Backup GET:", error);
    return reply({ success: false, message: "Could not load backups." }, 500);
  }
}

// --------------------------------------------------
// POST /api/admin/backup  → create | restore | delete
// --------------------------------------------------
export async function POST(request) {
  try {
    const permission = await requireEditPermission();
    if (!permission.authorized) return permission.response;

    let body;
    try {
      body = await request.json();
    } catch {
      return reply({ success: false, message: "Invalid JSON." }, 400);
    }

    const { action, backupId } = body ?? {};

    if (!["create", "restore", "delete"].includes(action)) {
      return reply({ success: false, message: "Invalid backup action." }, 400);
    }

    await connectDB();

    // ---------- create ----------
    if (action === "create") {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const note = typeof body.note === "string" ? body.note.trim() : "";

      if (!name || name.length > 120 || note.length > 240) {
        return reply(
          {
            success: false,
            message: "Enter a name of 1–120 characters and a note of up to 240 characters.",
          },
          400
        );
      }

      const backup = await createBackup({ name, note });
      const items = savedSections(backup);

      if (!items.length) {
        await Backup.findByIdAndDelete(backup._id);
        return reply(
          { success: false, message: "Nothing to back up yet. Save at least one section first." },
          400
        );
      }

      return reply({
        success: true,
        navbarSaved: items.some((s) => s.key === "navbar"),
        message: `Backup created (${items.length} sections).`,
      });
    }

    if (typeof backupId !== "string" || !mongoose.isValidObjectId(backupId)) {
      return reply({ success: false, message: "Invalid backup ID." }, 400);
    }

    // ---------- delete ----------
    if (action === "delete") {
      const deletePermission = await requireDeletePermission();
      if (!deletePermission.authorized) return deletePermission.response;

      const deleted = await Backup.findByIdAndDelete(backupId);
      if (!deleted) return reply({ success: false, message: "Backup not found." }, 404);

      return reply({ success: true, message: "Backup deleted successfully." });
    }

    // ---------- restore ----------
    const backup = await Backup.findById(backupId).lean();
    if (!backup) return reply({ success: false, message: "Backup not found." }, 404);

    try {
      await checkSnapshot(backup);
    } catch (error) {
      console.error("Backup validation:", error);
      return reply(
        {
          success: false,
          message: "This backup has invalid data or no supported content. Restore cancelled.",
        },
        422
      );
    }

    // Save the current site before the first live write.
    let safety;
    try {
      safety = await createBackup({
        name: `Auto: before restoring "${backup.name}"`.slice(0, 120),
        note: "Created automatically before restoring a backup.",
        kind: "auto",
      });
    } catch (error) {
      console.error("Safety backup:", error);
      return reply(
        { success: false, message: "Could not create the safety backup. Restore cancelled." },
        500
      );
    }

    let count;
    try {
      count = await restoreBackup(backup);
    } catch (error) {
      console.error("Backup restore:", error);
      try {
        await restoreBackup(safety);
        return reply(
          {
            success: false,
            message: `Restore failed. Saved records from "${safety.name}" were reapplied. Check the site before retrying.`,
          },
          500
        );
      } catch (rollbackError) {
        console.error("Safety restore:", rollbackError);
        return reply(
          {
            success: false,
            message: `Restore and recovery both failed. The safety backup is "${safety.name}".`,
          },
          500
        );
      }
    }

    // Retention runs after restore so a failed restore keeps its recovery point.
    try {
      await pruneAutoBackups();
    } catch (error) {
      console.error("Automatic backup cleanup:", error);
    }

    // Make the public site show the restored content immediately.
    revalidatePath("/", "layout");

    return reply({
      success: true,
      message: `Restored ${count} website sections. Safety backup: "${safety.name}".`,
    });
  } catch (error) {
    console.error("Backup POST:", error);
    return reply({ success: false, message: "Backup request failed. Check the server logs." }, 500);
  }
}
