// Lib/Kliniko/validateSection.js

import sanitizeHtml from "sanitize-html";

// ==========================================
// VALIDATION LIMITS
// ==========================================

const MAX_CARDS = 50;
const MAX_RICH_LENGTH = 10000;

// ==========================================
// RICH TEXT FORMATTING RULES
// ==========================================

const COLOR = [/^#[a-f\d]{3,8}$/i, /^rgba?\([\d.,\s%]+\)$/i];

const SIZE = [/^\d+(?:\.\d+)?(?:px|pt|rem|em|%)$/i];

const PADDING = [
  /^\d+(?:\.\d+)?(?:px|rem|em)?(?:\s+\d+(?:\.\d+)?(?:px|rem|em)?){0,3}$/i,
];

const STYLE_RULES = {
  color: COLOR,

  "background-color": COLOR,

  "font-size": SIZE,

  "font-weight": [/^(?:normal|bold|bolder|lighter|[1-9]00)$/i],

  "font-style": [/^(?:normal|italic|oblique)$/i],

  "line-height": [/^(?:normal|\d+(?:\.\d+)?(?:px|pt|rem|em|%)?)$/i],

  "text-align": [/^(?:left|center|right|justify)$/i],

  "text-decoration": [
    /^(?:none|underline|line-through|underline line-through)$/i,
  ],

  "vertical-align": [
    /^(?:baseline|sub|super|top|middle|bottom|\d+(?:\.\d+)?(?:px|em|rem|%))$/i,
  ],

  "letter-spacing": [/^-?\d+(?:\.\d+)?(?:px|rem|em)$/i],

  "text-transform": [/^(?:none|uppercase|lowercase|capitalize)$/i],

  padding: PADDING,

  "border-radius": SIZE,
};

// ==========================================
// CLEAN RICH TEXT HTML
// ==========================================

const cleanHtml = (html) =>
  sanitizeHtml(html, {
    allowedTags: [
      ...new Set([
        ...sanitizeHtml.defaults.allowedTags,

        "p",
        "div",
        "span",
        "br",

        "strong",
        "b",
        "em",
        "i",
        "u",
        "s",

        "mark",
        "sub",
        "sup",

        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",

        "ul",
        "ol",
        "li",

        "blockquote",
        "pre",
        "code",
        "a",
      ]),
    ],

    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,

      "*": ["style", "class", "dir"],

      span: ["data-level"],

      mark: ["data-hl-color", "data-hl-size"],

      li: ["data-list"],

      a: ["href", "title", "target", "rel"],
    },

    allowedClasses: {
      "*": [/^ql-(?:align|size|indent)-[a-z0-9-]+$/, "ql-direction-rtl"],

      span: ["ql-inline-h"],

      mark: ["ql-hl"],
    },

    allowedStyles: {
      "*": STYLE_RULES,
    },

    allowedSchemes: ["https", "http", "mailto", "tel"],

    allowProtocolRelative: false,
  });

// ==========================================
// CHECK VISIBLE RICH TEXT
// ==========================================

function visible(html) {
  return sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/&(?:nbsp|#160|#xA0);/gi, " ")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .trim();
}

// ==========================================
// VALIDATE LINKS AND IMAGES
// ==========================================

function validLink(link, isImage = false) {
  if (!link) return true;

  if (link.startsWith("/") && !link.startsWith("//") && !/[\\\s]/.test(link)) {
    return true;
  }

  if (!isImage && /^#[a-z\d_-]+$/i.test(link)) {
    return true;
  }

  try {
    const url = new URL(link);

    return (
      (isImage
        ? url.protocol === "https:"
        : ["http:", "https:"].includes(url.protocol)) && Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

// ==========================================
// CLEAN SECTION FIELDS
// ==========================================

function cleanFields(fields, input, location, errors) {
  const result = {};

  const source =
    input && typeof input === "object" && !Array.isArray(input) ? input : {};

  for (const field of fields) {
    const value = source[field.key];

    const key = `${location}.${field.key}`;

    // ======================================
    // MULTILINGUAL RICH TEXT
    // ======================================

    if (field.type === "rich") {
      if (
        value != null &&
        (typeof value !== "object" || Array.isArray(value))
      ) {
        errors[key] = `${field.label} must contain language translations.`;

        continue;
      }

      const translations = {};

      for (const [code, raw] of Object.entries(value || {})) {
        if (
          !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(code) ||
          typeof raw !== "string"
        ) {
          errors[key] = `${field.label} has an invalid language entry.`;

          continue;
        }

        if (raw.length > MAX_RICH_LENGTH) {
          errors[key] = `${field.label} is too long in ${code}.`;

          continue;
        }

        // Preserve supported rich text formatting.
        translations[code.toLowerCase()] = cleanHtml(raw);
      }

      if (field.required && !visible(translations.en || "")) {
        errors[key] = `${field.label} is required in English.`;
      }

      result[field.key] = translations;

      continue;
    }

    // ======================================
    // ALBUM GALLERY PHOTOS
    // ======================================

    if (field.type === "gallery") {
      const items = value == null || value === "" ? [] : value;

      if (!Array.isArray(items)) {
        errors[key] = `${field.label} must be a list of photos.`;

        continue;
      }

      const photos = [];

      for (const item of items) {
        const photo = typeof item === "string" ? { url: item } : item;

        const url = typeof photo?.url === "string" ? photo.url.trim() : "";

        const publicId = photo?.publicId ?? "";

        if (!url || url.length > 2000 || !validLink(url, true)) {
          errors[key] = `${field.label} contains an invalid image URL.`;

          break;
        }

        if (
          typeof publicId !== "string" ||
          publicId.length > 250 ||
          (publicId &&
            (!/^[a-z\d_./-]+$/i.test(publicId) ||
              publicId.split("/").includes("..")))
        ) {
          errors[key] = `${field.label} contains an invalid image public ID.`;

          break;
        }

        photos.push({
          url,
          publicId,

          ...(photo.alt != null ? { alt: photo.alt } : {}),
        });
      }

      if (field.required && items.length === 0) {
        errors[key] = `${field.label} is required.`;
      }

      result[field.key] = photos;

      continue;
    }

    // ======================================
    // SINGLE IMAGE
    // ======================================

    if (field.type === "image") {
      const url = typeof value === "string" ? value.trim() : "";

      const idValue = source[`${field.key}PublicId`];

      const id = typeof idValue === "string" ? idValue.trim() : "";

      if (url.length > 2000 || !validLink(url, true)) {
        errors[key] =
          `${field.label} must be a valid HTTPS image URL or internal path.`;
      }

      if (
        id.length > 250 ||
        (id && (!/^[a-z\d_./-]+$/i.test(id) || id.split("/").includes("..")))
      ) {
        errors[key] = `${field.label} has an invalid public ID.`;
      }

      result[field.key] = url;

      result[`${field.key}PublicId`] = url ? id : "";

      continue;
    }

    // ======================================
    // TEXT, LINKS, NUMBERS AND DATES
    // ======================================

    if (value != null && typeof value !== "string") {
      errors[key] = `${field.label} must be a string.`;

      continue;
    }

    const v = (value || "").trim();

    if (v.length > 2000) {
      errors[key] = `${field.label} is too long.`;
    }

    // URL validation.

    if (
      ["buttonLink", "appointmentLink", "videoLink", "link"].includes(
        field.key,
      ) &&
      !validLink(v)
    ) {
      errors[key] = `${field.label} must be a valid URL or internal link.`;
    }

    // Date validation.

    if (field.type === "date" && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      errors[key] = `${field.label} requires YYYY-MM-DD.`;
    }

    // Number validation.

    if (
      field.type === "number" &&
      v &&
      (!Number.isFinite(Number(v)) || Number(v) < 1 || Number(v) > 5)
    ) {
      errors[key] = `${field.label} must be between 1 and 5.`;
    }

    result[field.key] = v;
  }

  return result;
}

// ==========================================
// VALIDATE COMPLETE SECTION DRAFT
// ==========================================

export function validateSectionDraft(config, payload) {
  const errors = {};

  // Validate request body.

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      data: null,

      errors: {
        form: "Invalid request body.",
      },
    };
  }

  // Validate section content.

  if (
    payload.content == null ||
    typeof payload.content !== "object" ||
    Array.isArray(payload.content)
  ) {
    return {
      data: null,

      errors: {
        content: "Section content is required.",
      },
    };
  }

  // Validate cards.

  if (payload.cards != null && !Array.isArray(payload.cards)) {
    return {
      data: null,

      errors: {
        cards: "Cards must be an array.",
      },
    };
  }

  const cardsInput = payload.cards || [];

  // Maximum cards validation.

  if (cardsInput.length > MAX_CARDS) {
    errors.cards = `Maximum ${MAX_CARDS} cards allowed.`;
  }

  // Check whether the section supports cards.

  if (!config.cardFields && cardsInput.length) {
    errors.cards = "This section does not support cards.";
  }

  // Clean main section content.

  const content = cleanFields(
    config.fields,
    payload.content,
    "content",
    errors,
  );

  const seenIds = new Set();

  // Clean and validate section cards.

  const cards = (config.cardFields ? cardsInput.slice(0, MAX_CARDS) : []).map(
    (card, index) => {
      const id = card?.id;

      if (
        typeof id !== "string" ||
        !/^[a-z0-9_-]{1,80}$/i.test(id) ||
        seenIds.has(id)
      ) {
        errors[`cards.${index}.id`] = "Each card must have a unique valid ID.";
      }

      if (typeof id === "string") {
        seenIds.add(id);
      }

      return {
        id,

        ...cleanFields(config.cardFields, card, `cards.${index}`, errors),
      };
    },
  );

  return {
    data: Object.keys(errors).length
      ? null
      : {
          content,
          cards,
        },

    errors,
  };
}

// ==========================================
// COLLECT CLOUDINARY IMAGE PUBLIC IDS
// ==========================================

export function collectImageIds(config, data) {
  const all = new Set();

  const add = (fields, values) => {
    for (const field of fields || []) {
      // Gallery images.

      if (field.type === "gallery") {
        const photos = values?.[field.key];

        if (Array.isArray(photos)) {
          for (const photo of photos) {
            if (typeof photo?.publicId === "string" && photo.publicId) {
              all.add(photo.publicId);
            }
          }
        }

        continue;
      }

      // Single images.

      if (field.type !== "image") continue;

      const id = values?.[`${field.key}PublicId`];

      if (typeof id === "string" && id) {
        all.add(id);
      }
    }
  };

  // Main section images.

  add(config.fields, data?.content);

  // Card images.

  for (const card of data?.cards || []) {
    add(config.cardFields, card);
  }

  return all;
}
