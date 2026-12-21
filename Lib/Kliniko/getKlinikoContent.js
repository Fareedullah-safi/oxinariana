import "server-only";

import { SECTIONS } from "@/Lib/Kliniko/sections";
import { STYLE_RULES } from "@/Lib/Kliniko/validateSection";
import connectDB from "@/Lib/mongoDB";
import KlinikoSection from "@/Models/Kliniko/KlinikoSection";

import { connection } from "next/server";
import { cache } from "react";
import sanitizeHtml from "sanitize-html";

// ==========================================
// ALLOWED RICH TEXT FORMATTING
// ==========================================

const SAFE_HTML_OPTIONS = {
  allowedTags: [
    // Basic content
    "p",
    "div",
    "br",
    "span",

    // Headings
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",

    // Text formatting
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",

    // Highlight
    "mark",

    // Subscript and superscript
    "sub",
    "sup",

    // Lists
    "ul",
    "ol",
    "li",

    // Quotes and code
    "blockquote",
    "pre",
    "code",

    // Links
    "a",
  ],

  allowedAttributes: {
    "*": ["style", "class", "dir"],

    // Custom Quill word headings
    span: ["data-level"],

    // Custom Quill highlights
    mark: ["data-hl-color", "data-hl-size"],

    // Quill lists
    li: ["data-list"],

    // Links
    a: ["href", "title"],
  },

  allowedClasses: {
    "*": [/^ql-(?:align|size|indent)-[a-z0-9-]+$/, "ql-direction-rtl"],

    span: ["ql-inline-h"],

    mark: ["ql-hl"],
  },

  // Shared formatting rules from validateSection.js
  allowedStyles: {
    "*": STYLE_RULES,
  },

  allowedSchemes: ["http", "https", "mailto", "tel"],

  allowProtocolRelative: false,
};

// ==========================================
// ALLOWED TAGS WITHOUT LINKS
// ==========================================

const TAGS_WITHOUT_LINKS = SAFE_HTML_OPTIONS.allowedTags.filter(
  (tag) => tag !== "a",
);

// ==========================================
// FIELDS THAT SUPPORT LINKS
// ==========================================

const LINKABLE_FIELDS = new Set([
  "description",
  "bio",
  "excerpt",
  "review",
  "address",
  "copyright",
]);

// ==========================================
// DYNAMIC LANGUAGE CODE VALIDATION
// ==========================================

const LANGUAGE_CODE_PATTERN = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i;

// ==========================================
// SANITIZE ONE RICH TEXT VALUE
// ==========================================

function cleanRichText(value, allowLinks = false) {
  if (typeof value !== "string") {
    return "";
  }

  if (!value.trim()) {
    return "";
  }

  // Normalize unnecessary non-breaking spaces.

  const normalized = value
    .replace(/&nbsp;/gi, " ")
    .replace(/&#160;/gi, " ")
    .replace(/&#xA0;/gi, " ")
    .replace(/\u00a0/g, " ");

  // Preserve supported rich-text formatting.

  return sanitizeHtml(normalized, {
    ...SAFE_HTML_OPTIONS,

    // Prevent nested links inside buttons,
    // linked cards and navigation elements.

    allowedTags: allowLinks
      ? SAFE_HTML_OPTIONS.allowedTags
      : TAGS_WITHOUT_LINKS,
  });
}

// ==========================================
// CLEAN DYNAMIC LANGUAGE TRANSLATIONS
// ==========================================

function cleanTranslations(value, allowLinks) {
  // Preserve support for older plain-string data.

  if (typeof value === "string") {
    return {
      en: cleanRichText(value, allowLinks),
      fa: "",
    };
  }

  // Preserve existing English and Dari defaults.

  const translations = {
    en: "",
    fa: "",
  };

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return translations;
  }

  // Automatically support current and future languages.

  for (const [code, text] of Object.entries(value)) {
    if (!LANGUAGE_CODE_PATTERN.test(code)) {
      continue;
    }

    if (typeof text !== "string") {
      continue;
    }

    translations[code.toLowerCase()] = cleanRichText(text, allowLinks);
  }

  return translations;
}

// ==========================================
// SANITIZE ALL RICH FIELDS
// ==========================================

function cleanFields(fields, values = {}) {
  // Keep existing images, URLs, IDs, dates,
  // numbers, galleries and other data.

  const result = {
    ...values,
  };

  for (const field of fields || []) {
    // Only process rich text fields.

    if (field.type !== "rich") {
      continue;
    }

    const translation = values?.[field.key];

    const allowLinks = LINKABLE_FIELDS.has(field.key);

    result[field.key] = cleanTranslations(translation, allowLinks);
  }

  return result;
}

// ==========================================
// GET ALL KLINIKO CONTENT
// ==========================================

export const getKlinikoContent = cache(async () => {
  // Preserve existing Next.js request behavior.

  await connection();

  // Connect to MongoDB.

  await connectDB();

  // ========================================
  // ONE QUERY FOR ALL SECTIONS
  // ========================================

  const sections = await KlinikoSection.find({
    section: {
      $in: Object.keys(SECTIONS),
    },
  })
    .select("section content cards -_id")
    .lean();

  const data = {};

  // ========================================
  // PREPARE SECTION CONTENT AND CARDS
  // ========================================

  for (const item of sections) {
    const config = SECTIONS[item.section];

    if (!config) {
      continue;
    }

    data[item.section] = {
      // Main section content.

      content: cleanFields(config.fields, item.content || {}),

      // Section cards.

      cards: Array.isArray(item.cards)
        ? item.cards.map((card) => ({
            ...cleanFields(config.cardFields || [], card),
          }))
        : [],
    };
  }

  return data;
});
