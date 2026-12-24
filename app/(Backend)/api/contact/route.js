import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connect, guardEdit, guardDelete } from "@/Lib/admin/site";
import ContactMessage from "@/Models/ContactMessage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PER_PAGE = 20;
const LIMIT = 5; // messages per IP per hour
const HOUR = 60 * 60 * 1000;
const hits = new Map(); // ip -> [timestamps]

const json = (data, status = 200) => NextResponse.json(data, { status });

const clean = (v, max, keepLines = false) => {
  let s = String(v ?? "").replace(/<[^>]*>/g, "");
  s = keepLines ? s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim().slice(0, max);
};

/* runs your permission guard; returns a Response if denied, otherwise null */
async function deny(guard, req) {
  try {
    const r = await guard(req);
    if (r instanceof Response) return r;
    if (r && (r.ok === false || r.success === false || r.error)) {
      return json({ error: r.error || "Forbidden" }, r.status || 403);
    }
    return null;
  } catch (e) {
    return json({ error: e?.message || "Forbidden" }, e?.status || 403);
  }
}

const shape = (d) => ({
  id: String(d._id),
  name: d.name,
  company: d.company || "",
  email: d.email,
  phone: d.phone || "",
  subject: d.subject || "",
  message: d.message,
  lang: d.lang || "en",
  read: !!d.read,
  createdAt: d.createdAt,
});

/* ───────── POST: public contact form ───────── */
export async function POST(req) {
  try {
    const b = await req.json().catch(() => ({}));

    // bots: filled honeypot or form sent too fast -> pretend success
    if (b.website || Number(b.took) < 1500) return json({ ok: true });

    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < HOUR);
    if (recent.length >= LIMIT) {
      return json({ ok: false, error: "Too many messages. Try again later." }, 429);
    }
    hits.set(ip, [...recent, now]);

    const data = {
      name: clean(b.name, 120),
      company: clean(b.company, 160),
      email: clean(b.email, 160).toLowerCase(),
      phone: clean(b.phone, 40),
      subject: clean(b.subject, 160),
      message: clean(b.message, 2000, true),
      lang: ["en", "ps", "fa"].includes(b.lang) ? b.lang : "en",
      ip,
    };

    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email);
    if (!data.name || !okEmail || data.message.length < 10 || !b.consent) {
      return json({ ok: false, error: "Please check the form." }, 400);
    }

    await connect();
    await ContactMessage.create(data);
    return json({ ok: true });
  } catch (e) {
    console.error("contact POST:", e);
    return json({ ok: false, error: "Server error." }, 500);
  }
}

/* ───────── GET: admin list (search, filter, pages) ───────── */
export async function GET(req) {
  const denied = await deny(guardEdit, req);
  if (denied) return denied;
  await connect();

  const sp = new URL(req.url).searchParams;
  const filter = sp.get("filter");
  const q = (sp.get("q") || "").trim().slice(0, 80);
  const page = Math.max(1, Number(sp.get("page")) || 1);

  const where = {};
  if (filter === "unread") where.read = false;
  if (filter === "read") where.read = true;
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    where.$or = ["name", "email", "company", "subject", "message"].map((k) => ({ [k]: rx }));
  }

  const [docs, total, unread, count] = await Promise.all([
    ContactMessage.find(where)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PER_PAGE)
      .limit(PER_PAGE)
      .lean(),
    ContactMessage.countDocuments(where),
    ContactMessage.countDocuments({ read: false }),
    ContactMessage.countDocuments({}),
  ]);

  return json({ items: docs.map(shape), total, unread, count, pages: Math.ceil(total / PER_PAGE) });
}

/* ───────── PATCH: admin mark read / unread, or mark all read ───────── */
export async function PATCH(req) {
  const denied = await deny(guardEdit, req);
  if (denied) return denied;
  await connect();

  const b = await req.json().catch(() => ({}));
  if (b.all) {
    await ContactMessage.updateMany({ read: false }, { read: true });
    return json({ ok: true });
  }
  if (!mongoose.isValidObjectId(b.id)) return json({ error: "Bad id" }, 400);
  await ContactMessage.findByIdAndUpdate(b.id, { read: !!b.read });
  return json({ ok: true });
}

/* ───────── DELETE: admin delete one message ───────── */
export async function DELETE(req) {
  const denied = await deny(guardDelete, req);
  if (denied) return denied;
  await connect();

  const id = new URL(req.url).searchParams.get("id");
  if (!mongoose.isValidObjectId(id)) return json({ error: "Bad id" }, 400);
  await ContactMessage.findByIdAndDelete(id);
  return json({ ok: true });
}
