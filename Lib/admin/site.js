// Lib/admin/site.js  (server only)
// Database, security, saving, reading, and the API handlers. Nothing else.

import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import mongoose from "mongoose";
import sanitizeHtml from "sanitize-html";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  requireEditPermission,
  requireDeletePermission,
} from "@/Lib/AdminPermission/adminPermissions";
import { stripHtml } from "@/Lib/admin/sanitizeText";
import {
  SECTIONS,
  PLATFORM_KEYS,
  LANGUAGES,
  cld,
  normalize,
  validate,
  tr,
} from "@/Lib/admin/sections";

/* ───────────────────────── 1. errors ───────────────────────── */

export class Fail extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function fail(e) {
  if (e instanceof Fail) return NextResponse.json({ error: e.message }, { status: e.status });
  console.error("[sections api]", e);
  return NextResponse.json({ error: "Server error" }, { status: 500 });
}

/* ───────────────────────── 2. database ───────────────────────── */

export async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing in .env.local");

  const g = globalThis;
  g._siteDb ||= { conn: null, promise: null };
  if (g._siteDb.conn) return g._siteDb.conn;

  try {
    g._siteDb.promise ||= mongoose.connect(uri, { bufferCommands: false });
    g._siteDb.conn = await g._siteDb.promise;
  } catch (e) {
    g._siteDb.promise = null; // allow a retry on the next request
    throw e;
  }
  return g._siteDb.conn;
}

const schema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, immutable: true },
    content: { type: mongoose.Schema.Types.Mixed, default: {} },
    cards: { type: [mongoose.Schema.Types.Mixed], default: [] },
    revision: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false }
);

export const Section =
  mongoose.models.SiteSection || mongoose.model("SiteSection", schema, "sections");

/* ───────────────────────── 3. security ───────────────────────── */

// Your helpers return the session object when allowed and a Response when denied.
// This turns that into: null = allowed, Response = denied.
async function guard(helper, request) {
  const r = await helper(request);
  if (r instanceof Response) return r;
  if (r) return null;
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export const guardEdit = (request) => guard(requireEditPermission, request);
export const guardDelete = (request) => guard(requireDeletePermission, request);

/* ───────────────────────── 4. cleaning text ───────────────────────── */

const COLOR = [
  /^#[0-9a-f]{3}$/i,
  /^#[0-9a-f]{6}$/i,
  /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i,
];

const RICH = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "strike",
    "span",
    "a",
    "h2",
    "h3",
    "h4",
    "ul",
    "ol",
    "li",
    "blockquote",
  ],
  allowedAttributes: {
    "a": ["href", "target", "rel"],
    "*": ["class", "style", "dir"],
  },
  allowedClasses: {
    "*": ["ql-align-*", "ql-size-*", "ql-direction-*", "ql-indent-*"],
  },
  allowedStyles: {
    "*": {
      "color": COLOR,
      "background-color": COLOR,
      "text-align": [/^(left|right|center|justify)$/],
    },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};

export const CLEAN = {
  rich: (v) => (typeof v === "string" ? sanitizeHtml(v, RICH) : ""),
  plain: (v) => String(stripHtml(String(v ?? ""))).trim(),
};

/* ───────────────────────── 5. read / save ───────────────────────── */

function assertSection(key) {
  if (!SECTIONS[key]) throw new Fail(404, `Unknown section "${key}"`);
}

// What a section looks like before anyone has saved it: your defaults from sections.js
function defaults(key) {
  const d = normalize(key, null, CLEAN);
  return { content: d.content ?? {}, cards: d.cards ?? [] };
}

// Admin editor: the saved record, including revision (used to detect edit conflicts).
export async function getSectionRecord(key) {
  assertSection(key);
  await connect();
  const doc = await Section.findOne({ key }).lean();
  if (!doc) return { revision: 0, ...defaults(key) };
  return {
    revision: doc.revision ?? 0,
    content: doc.content ?? {},
    cards: doc.cards ?? [],
  };
}

export async function saveSection(key, body) {
  assertSection(key);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Fail(400, "Empty request");
  }
  if (JSON.stringify(body).length > 500000) throw new Fail(413, "Content is too large");

  const { content, cards } = normalize(key, { content: body.content, cards: body.cards }, CLEAN);

  const errors = validate(key, { content, cards });
  if (errors.length) throw new Fail(400, errors.join(" • "));

  await connect();
  const rev = Number(body.revision) || 0;
  let doc;

  try {
    if (rev === 0) {
      // first save of this section
      const existing = await Section.findOne({ key }).select("revision").lean();
      if (existing && existing.revision > 0) throw new Fail(409, "Changed by someone else");
      doc = await Section.findOneAndUpdate(
        { key },
        { $set: { content, cards, revision: 1 } },
        { upsert: true, new: true }
      ).lean();
    } else {
      // later saves: only works if nobody saved in between
      doc = await Section.findOneAndUpdate(
        { key, revision: rev },
        { $set: { content, cards }, $inc: { revision: 1 } },
        { new: true }
      ).lean();
      if (!doc) throw new Fail(409, "Changed by someone else");
    }
  } catch (e) {
    if (e?.code === 11000) throw new Fail(409, "Changed by someone else");
    throw e;
  }

  return { ok: true, revision: doc.revision, content: doc.content, cards: doc.cards };
}

/* ───────────────────────── 6. public reading ───────────────────────── */

// Put every image / gallery on your own /media domain.
function fixImages(fields = [], obj = {}) {
  const out = { ...obj };
  for (const f of fields) {
    if (f.type === "image" && out[f.key]) out[f.key] = cld(out[f.key]);
    if (f.type === "gallery" && Array.isArray(out[f.key]))
      out[f.key] = out[f.key].map((u) => cld(u));
  }
  return out;
}

// Public pages: { content, cards }. If the database is empty or down, your defaults are used.
export const getSection = cache(async (key) => {
  assertSection(key);
  const def = defaults(key);
  let content = def.content;
  let cards = def.cards;

  try {
    await connect();
    const doc = await Section.findOne({ key }).lean();
    if (doc) {
      content = { ...def.content, ...(doc.content ?? {}) };
      cards = doc.cards ?? [];
    }
  } catch (e) {
    console.error(`[getSection:${key}] database error, using defaults`, e);
  }

  const s = SECTIONS[key];
  return {
    content: fixImages(s.fields, content),
    cards: cards.map((c) => fixImages(s.cardFields, c)),
  };
});

const initials = (name) =>
  String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

// Everything the shell needs: navbar, hamburger, Follow Us bar, footer, labels, languages.
export async function getSite() {
  const [navbar, footer, ui] = await Promise.all(
    ["navbar", "footer", "ui"].map((k) => getSection(k))
  );
  const n = navbar.content;
  const f = footer.content;

  // interface texts: { key: { en, ps, fa } }, English is always filled
  const uiTexts = {};
  for (const c of ui.cards) {
    if (!c?.key || !c.value) continue;
    const v = { ...c.value };
    if (!v.en) v.en = Object.values(v).find(Boolean) || "";
    uiTexts[c.key] = v;
  }

  return {
    brand: {
      name: n.name,
      tagline: n.tagline,
      logo: n.logo,
      emblem: initials(tr(n.name, "en")), // shown when there is no logo
    },
    nav: navbar.cards,
    cta: { label: n.ctaLabel, href: n.ctaHref },
    searchPlaceholder: n.searchPlaceholder,
    languages: LANGUAGES, // fixed list from sections.js (no database section)
    // Follow Us bar + hamburger: only networks that have a link
    socials: PLATFORM_KEYS.filter((k) => f[k]).map((k) => ({ id: k, platform: k, url: f[k] })),
    // hamburger "Get In Touch" / "Work Inquiries" read these (no second copy)
    contact: { address: f.address, email: f.inquiriesEmail, phone: f.phone },
    footer: f,
    ui: uiTexts,
  };
}

/* ───────────────────────── 7. media list ───────────────────────── */

const MEDIA = {
  videos: /\.(mp4|webm|mov|m4v)$/i,
  images: /\.(jpe?g|png|webp|avif|gif|svg)$/i,
};

async function listMedia(request) {
  const dir = new URL(request.url).searchParams.get("dir") || "videos";
  if (!MEDIA[dir]) throw new Fail(400, "Invalid folder");
  let names = [];
  try {
    names = await fs.readdir(path.join(process.cwd(), "public", dir));
  } catch {
    /* folder missing → empty list */
  }
  const files = names
    .filter((n) => MEDIA[dir].test(n))
    .sort()
    .map((n) => `/${dir}/${n}`);
  return NextResponse.json({ files });
}

/* ───────────────────────── 8. API handlers ───────────────────────── */

export async function GET(request, { params }) {
  try {
    const denied = await guardEdit(request);
    if (denied) return denied;
    const { section } = await params;
    if (section === "_media") return await listMedia(request);
    return NextResponse.json(await getSectionRecord(section), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(request, { params }) {
  try {
    const denied = await guardEdit(request);
    if (denied) return denied;
    const { section } = await params;
    const body = await request.json().catch(() => null);
    const result = await saveSection(section, body);
    revalidatePath("/", "layout");
    return NextResponse.json(result);
  } catch (e) {
    return fail(e);
  }
}

// Public: navbar, footer, languages, interface texts.
export async function siteGET() {
  try {
    return NextResponse.json(await getSite(), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return fail(e);
  }
}
