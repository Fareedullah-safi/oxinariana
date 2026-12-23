import { createWriteStream } from "node:fs";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { revalidatePath } from "next/cache";
import { connect, Section, guardEdit } from "@/Lib/admin/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DIR = path.join(process.cwd(), "public", "videos");
const TYPES = { "video/mp4": "mp4", "video/webm": "webm" };
const MAX = 100 * 1024 * 1024; // 100 MB

const reply = (body, status = 200) => Response.json(body, { status });

/* delete a file, only if it is a plain file inside public/videos */
async function remove(url) {
  if (typeof url !== "string") return;
  const name = path.basename(url);
  if (url !== `/videos/${name}`) return;
  await unlink(path.join(DIR, name)).catch(() => {});
}

export async function POST(request) {
  const denied = await guardEdit(request);
  if (denied) return denied;

  let file = null;
  let name = "";

  try {
    const form = await request.formData();
    file = form.get("file");
    const section = String(form.get("section") || "home");

    if (!file || typeof file === "string") return reply({ error: "No file" }, 400);
    const ext = TYPES[file.type];
    if (!ext) return reply({ error: "Only MP4 or WebM videos" }, 400);
    if (file.size > MAX) return reply({ error: "Video is larger than 100 MB" }, 413);

    // 1. save the new video (new name each time, so nobody gets a cached old one)
    await mkdir(DIR, { recursive: true });
    name = `video-${Date.now()}.${ext}`;
    await pipeline(Readable.fromWeb(file.stream()), createWriteStream(path.join(DIR, name)));
    const url = `/videos/${name}`;

    // 2. point the section at the new video (the revision is not changed)
    await connect();
    const before = await Section.findOne({ key: section }).lean();
    const oldUrl = before?.content?.video;
    await Section.updateOne({ key: section }, { $set: { "content.video": url } }, { upsert: true });

    // 3. success: delete the old video
    if (oldUrl && oldUrl !== url) await remove(oldUrl);

    revalidatePath("/", "layout");
    return reply({ ok: true, url });
  } catch (e) {
    console.error("[video api]", e);
    if (name) await remove(`/videos/${name}`); // failed: do not leave a half file
    return reply({ error: "Server error" }, 500);
  }
}
