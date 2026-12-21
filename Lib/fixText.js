// Lib/fixText.js
// Shared HTML cleanup for Quill content.
// Call fixData() at the shared API/content boundary.

const COLOR =
  /^(?:#[\da-f]{3}(?:[\da-f])?|#[\da-f]{6}(?:[\da-f]{2})?|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/i;

const SIZE = /^(?:\d+(?:\.\d+)?)(?:px|pt|rem|em|%)$/i;
const PADDING =
  /^(?:\d+(?:\.\d+)?)(?:px|rem|em)?(?:\s+\d+(?:\.\d+)?(?:px|rem|em)?){0,3}$/i;

const STYLE_RULES = {
  color: COLOR,
  "background-color": COLOR,
  "font-size": SIZE,
  "font-weight": /^(?:normal|bold|bolder|lighter|[1-9]00)$/i,
  "font-style": /^(?:normal|italic|oblique)$/i,
  "text-decoration":
    /^(?:none|underline|line-through|underline line-through)$/i,
  "line-height": /^(?:normal|\d+(?:\.\d+)?(?:px|pt|rem|em|%)?)$/i,
  "text-align": /^(?:left|right|center|justify)$/i,
  "vertical-align":
    /^(?:baseline|sub|super|top|middle|bottom|\d+(?:\.\d+)?(?:px|em|rem|%))$/i,
  padding: PADDING,
  "border-radius": SIZE,
};

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "span",
  "mark",
  "a",
  "ul",
  "ol",
  "li",
  "sub",
  "sup",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "pre",
  "code",
]);

const ALIGN_CLASS = /^ql-align-(?:left|center|right|justify)$/;
const SAFE_TAG =
  /<(\/?)\s*([a-z][a-z0-9-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>/gi;
const ATTR = /([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

const EMPTY_INLINE =
  /<(span|strong|b|em|i|u|s|mark)(?:\s[^>]*)?>(?:\s|<br\s*\/?>)*<\/\1>/gi;
const EMPTY_P = /<p(?:\s[^>]*)?>(?:\s|<br\s*\/?>)*<\/p>/gi;
const TRAILING_BR = /(?:<br>\s*)+<\/p>/gi;
const LEADING_BR = /(<p(?:\s[^>]*)?>)\s*(?:<br>\s*)+/gi;
const MANY_BR = /(?:<br>\s*){3,}/gi;

const escapeText = (text) => text.replace(/</g, "&lt;").replace(/>/g, "&gt;");

const escapeAttr = (text) =>
  text
    .replace(/&(?!(?:#\d+|#x[\da-f]+|[a-z][\da-z]+);)/gi, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

function cleanStyle(style) {
  return style
    .split(";")
    .map((declaration) => {
      const colon = declaration.indexOf(":");
      if (colon < 1) return "";

      const property = declaration.slice(0, colon).trim().toLowerCase();
      const value = declaration.slice(colon + 1).trim();
      const rule = STYLE_RULES[property];

      return rule?.test(value) ? `${property}:${value}` : "";
    })
    .filter(Boolean)
    .join(";");
}

function safeHref(value) {
  const href = value.trim();

  if (!href || /[\\\s\u0000-\u001f]/.test(href)) return "";
  if (/^https?:\/\//i.test(href) || /^(?:mailto|tel):/i.test(href)) {
    return href;
  }
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  if (/^#[\w-]*$/.test(href)) return href;

  return "";
}

function buildTag(closing, rawName, rawAttrs) {
  const name = rawName.toLowerCase();

  if (!ALLOWED_TAGS.has(name)) return "";
  if (name === "br") return closing ? "" : "<br>";
  if (closing) return `</${name}>`;

  let style = "";
  let href = "";
  const classes = [];
  let level = "";
  let highlightColor = "";
  let highlightSize = "";

  for (const match of rawAttrs.matchAll(ATTR)) {
    const key = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? "";

    if (key === "style") style = cleanStyle(value);
    if (key === "href" && name === "a") href = safeHref(value);

    if (key === "class") {
      for (const className of value.split(/\s+/)) {
        if (ALIGN_CLASS.test(className)) classes.push(className);
        if (name === "span" && className === "ql-inline-h") {
          classes.push(className);
        }
        if (name === "mark" && className === "ql-hl") {
          classes.push(className);
        }
      }
    }

    if (key === "data-level" && name === "span" && /^[1-6]$/.test(value)) {
      level = value;
    }
    if (key === "data-hl-color" && name === "mark" && COLOR.test(value)) {
      highlightColor = value;
    }
    if (
      key === "data-hl-size" &&
      name === "mark" &&
      /^(?:[1-9]|1[0-6])$/.test(value)
    ) {
      highlightSize = value;
    }
  }

  let output = `<${name}`;

  if (classes.length) {
    output += ` class="${[...new Set(classes)].join(" ")}"`;
  }
  if (level) output += ` data-level="${level}"`;
  if (highlightColor) {
    output += ` data-hl-color="${escapeAttr(highlightColor)}"`;
  }
  if (highlightSize) output += ` data-hl-size="${highlightSize}"`;
  if (style) output += ` style="${escapeAttr(style)}"`;
  if (href) {
    output += ` href="${escapeAttr(href)}" rel="noopener noreferrer"`;
  }

  return `${output}>`;
}

/* Safe rich HTML cleanup that retains Quill formatting. */
export function fixHtml(value) {
  if (typeof value !== "string" || !value.trim()) return "";

  const input = value
    .trim()
    .replace(/^("[\s\S]*"|'[\s\S]*')$/, (quoted) => quoted.slice(1, -1).trim())
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|iframe|object|svg|math|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      "",
    )
    .replace(/\\n/g, "<br>")
    .replace(/&nbsp;|&#160;|&#xA0;|\u00a0/gi, " ");

  let output = "";
  let lastIndex = 0;
  const tagMatcher = new RegExp(SAFE_TAG.source, "gi");
  let match;

  while ((match = tagMatcher.exec(input))) {
    output += escapeText(input.slice(lastIndex, match.index));
    output += buildTag(match[1] === "/", match[2], match[3] || "");
    lastIndex = match.index + match[0].length;
  }

  output += escapeText(input.slice(lastIndex));

  return output
    .replace(EMPTY_INLINE, "")
    .replace(EMPTY_P, "")
    .replace(TRAILING_BR, "</p>")
    .replace(LEADING_BR, "$1")
    .replace(MANY_BR, "<br><br>")
    .replace(/ {2,}/g, " ")
    .replace(/^(?:\s*<br>)+|(?:<br>\s*)+$/gi, "")
    .trim();
}

/* Plain-text helper for required-field checks and search labels. */
export function stripHtml(value) {
  if (typeof value !== "string") return "";

  return value
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<br\s*\/?\s*>/gi, " ")
    .replace(/<\/\s*(?:p|div|h[1-6]|li|tr|blockquote)\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;|&#xA0;|\u00a0/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function hasText(value) {
  return stripHtml(value) !== "";
}

export function sanitizeHtml(value) {
  return fixHtml(value);
}

const NEEDS_FIX = /<[a-z!/]|&nbsp;|&#160;|&#xA0;|\u00a0/i;

const isPlainObject = (value) => {
  if (!value || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

export function fixData(value) {
  if (typeof value === "string") {
    return NEEDS_FIX.test(value) ? fixHtml(value) : value;
  }

  if (Array.isArray(value)) return value.map(fixData);

  if (isPlainObject(value)) {
    const output = {};
    for (const key of Object.keys(value)) {
      output[key] = fixData(value[key]);
    }
    return output;
  }

  return value;
}

export function sanitizeData(value) {
  return fixData(value);
}
