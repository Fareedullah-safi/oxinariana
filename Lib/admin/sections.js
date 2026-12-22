/* Client-safe. One entry in SECTIONS = sidebar item + form + API + validation + sanitizing. */

/* ═══════════ 1. SETTINGS ═══════════ */
export const PLATFORMS = {
  facebook: "Facebook",
  youtube: "YouTube",
  instagram: "Instagram",
  x: "X (Twitter)",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
};
export const PLATFORM_KEYS = Object.keys(PLATFORMS);

// Small site texts used outside the footer. English is the fallback for every language.
export const UI = {
  menu: { en: "Menu" },
  close: { en: "Close" },
  search: { en: "Search" },
  light: { en: "Light" },
  dark: { en: "Dark" },
  followUs: { en: "Follow Us" },
  scrollToTop: { en: "Scroll to top" },
  getInTouch: { en: "Get In Touch" },
  tel: { en: "Tel" },
  fax: { en: "Fax" },
  readMore: { en: "Read More" },
  readMoreNews: { en: "Read More News" },
  latestMedia: { en: "Latest Media" },
  ourClients: { en: "Our Clients" },
};
export const UI_KEYS = Object.keys(UI);

export const LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;

/* ═══════════ 2. FIELD TYPES ═══════════ */
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const strip = (s) =>
  String(s ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
// text in the current language, falling back to English, then to any language
export const tr = (v, lang) =>
  typeof v === "string" ? v : v?.[lang] || v?.en || Object.values(v || {}).find(Boolean) || "";

const humanize = (k) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
const make =
  (type) =>
  (key, o = {}) => ({ type, key, label: humanize(key), ...o });

export const text = make("text"); // plain, one language
export const ltext = make("ltext"); // plain, per language   (multiline: true → textarea)
export const rich = (key, o) => ({ ...make("ltext")(key, o), rich: true }); // colors + formatting (line: true → one-line)
export const link = make("link");
export const email = make("email");
export const date = make("date");
export const number = make("number"); // min, max
export const image = make("image"); // ratio: 16 / 9
export const video = make("video");
export const gallery = make("gallery");
export const links = make("links"); // [{ id, label:{lang}, href }]
export const select = (key, choices, o = {}) => ({
  ...make("select")(key, o),
  choices: choices.map((c) => (typeof c === "string" ? { value: c, label: humanize(c) } : c)),
});
// Options for any field: label, required, max, min, wide, multiline, placeholder, hint, pattern, patternMessage

const seed = (list) => list.map((c, i) => ({ id: `s${i}`, ...c }));

// one optional link field per social network (empty = hidden on the site)
const social = (k) =>
  link(k, {
    label: `${PLATFORMS[k]} link (empty = hidden)`,
    pattern: "^https://\\S+$",
    patternMessage: "must start with https://",
  });

/* ═══════════ 3. SECTIONS — edit here ═══════════ */
export const SECTIONS = {
  navbar: {
    name: "Navbar",
    group: "Website",
    icon: "Menu",
    description:
      "Logo, company name, menu with sub-menus, the Let's talk button and the search box.",
    fields: [
      image("logo", { ratio: 1 }),
      ltext("name", { label: "Company name", required: true, max: 60 }),
      ltext("tagline", { label: "Sub name (optional)", max: 30 }),
      ltext("ctaLabel", { label: "Button text", max: 24 }),
      link("ctaHref", { label: "Button link" }),
      ltext("searchPlaceholder", { label: "Search box placeholder", max: 40 }),
    ],
    cardName: "Menu item",
    labelKey: "label",
    minCards: 1,
    maxCards: 8,
    cardFields: [
      ltext("label", { required: true, max: 30 }),
      link("href", { required: true }),
      links("links", { label: "Sub-menu links (optional)" }),
    ],
    defaults: {
      content: {
        logo: "",
        name: { en: "OXIN ARIANA GROUP" },
        tagline: {},
        ctaLabel: { en: "Let's talk" },
        ctaHref: "/contact",
        searchPlaceholder: { en: "Search..." },
      },
      cards: seed([
        { label: { en: "Home" }, href: "/" },
        {
          label: { en: "Our Businesses" },
          href: "/businesses",
          links: seed([
            { label: { en: "Construction" }, href: "/businesses/construction" },
            { label: { en: "Agriculture" }, href: "/businesses/agriculture" },
            { label: { en: "Medical" }, href: "/businesses/medical" },
          ]),
        },
        { label: { en: "Blog" }, href: "/blog" },
        { label: { en: "About" }, href: "/about" },
        { label: { en: "Contact" }, href: "/contact" },
      ]),
    },
  },

  footer: {
    name: "Footer",
    group: "Website",
    icon: "PanelBottom",
    description:
      "Footer, hamburger-menu contact area and the Follow Us bar all read from here. Enter each thing once.",
    fields: [
      ltext("regionTitle", { label: "Address title (e.g. Emirates)", max: 40 }),
      rich("address", { label: "Address (first line bold = company)", max: 300 }),
      ltext("contactsTitle", { label: "Contacts title", max: 40 }),
      text("phone", { label: "Phone", max: 30 }),
      text("fax", { label: "Fax (optional)", max: 30 }),

      ltext("inquiriesTitle", { label: "Work inquiries title", max: 40 }),
      ltext("inquiriesText", { label: "Work inquiries text", max: 80 }),
      email("inquiriesEmail", { label: "Work inquiries email" }),

      ltext("careerTitle", { label: "Career title", max: 40 }),
      ltext("careerText", { label: "Career text", max: 80 }),
      ltext("careerLinkLabel", { label: "Career link text", max: 40 }),
      link("careerHref", { label: "Career link" }),

      ltext("newsletterTitle", { label: "Newsletter title", max: 60 }),
      ltext("emailPlaceholder", { label: "Email box placeholder", max: 40 }),
      ltext("signUpLabel", { label: "Sign up button text", max: 24 }),
      ltext("consent", { label: "Newsletter checkbox text", multiline: true, max: 200 }),

      rich("copyright", { label: "Copyright line", line: true, max: 200 }),
      links("legal", { label: "Bottom links (Security, Privacy, Terms…)" }),

      social("facebook"),
      social("youtube"),
      social("instagram"),
      social("x"),
      social("linkedin"),
      social("tiktok"),
      social("whatsapp"),
      social("telegram"),
    ],
    defaults: {
      content: {
        regionTitle: { en: "Head Office" },
        address: {
          en: "<p><strong>Oxin Ariana Group - Head Office.</strong></p><p>Street, City, Afghanistan</p>",
        },
        contactsTitle: { en: "Contacts" },
        phone: "+93 000 000 000",
        fax: "",
        inquiriesTitle: { en: "Work Inquiries" },
        inquiriesText: { en: "Interested in working with us?" },
        inquiriesEmail: "info@example.com",
        careerTitle: { en: "Career" },
        careerText: { en: "Looking for a job opportunity?" },
        careerLinkLabel: { en: "See open positions" },
        careerHref: "/careers",
        newsletterTitle: { en: "Sign up for the newsletter" },
        emailPlaceholder: { en: "Email address" },
        signUpLabel: { en: "Sign Up" },
        consent: {
          en: "I'm okay with getting emails and having that activity tracked to improve my experience.",
        },
        copyright: { en: "<p>© 2025 Oxin Ariana Group. All rights reserved.</p>" },
        legal: seed([
          { label: { en: "Security" }, href: "/security" },
          { label: { en: "Privacy & Cookie Policy" }, href: "/privacy" },
          { label: { en: "Terms of Service" }, href: "/terms" },
        ]),
      },
    },
  },

  languages: {
    name: "Languages",
    group: "Website",
    icon: "Languages",
    description:
      "Languages of the site and of this admin. Add one here and every text field gets a tab for it.",
    cardName: "Language",
    labelKey: "label",
    minCards: 1,
    maxCards: 12,
    cardFields: [
      text("code", {
        label: "Code (en, ps, fa…)",
        required: true,
        max: 8,
        pattern: "^[a-z]{2,3}(-[A-Za-z0-9]+)?$",
        patternMessage: "use letters like en, ps, fa",
      }),
      text("label", { label: "Name", required: true, max: 30 }),
      text("short", { label: "Short name", required: true, max: 4 }),
      select(
        "dir",
        [
          { value: "ltr", label: "Left to right" },
          { value: "rtl", label: "Right to left" },
        ],
        { label: "Direction" }
      ),
    ],
    defaults: {
      cards: seed([
        { code: "en", label: "English", short: "EN", dir: "ltr" },
        { code: "ps", label: "پښتو", short: "PS", dir: "rtl" },
        { code: "fa", label: "دری", short: "FA", dir: "rtl" },
      ]),
    },
  },

  ui: {
    name: "Interface Texts",
    group: "Website",
    icon: "Type",
    description: "Small texts (Follow Us, Light, Read More…). Empty language = English.",
    cardName: "Text",
    labelKey: "key",
    maxCards: 40,
    cardFields: [
      select("key", UI_KEYS, { label: "Where it appears" }),
      ltext("value", { required: true, max: 160 }),
    ],
    defaults: { cards: UI_KEYS.map((k) => ({ id: k, key: k, value: UI[k] })) },
  },

  home: {
    name: "Home",
    group: "Pages",
    icon: "Home",
    description: "The fullscreen video of the home page.",
    fields: [video("video", { label: "Hero video (from public/videos)", required: true })],
    defaults: { content: { video: "/videos/home-hero.mp4" } },
  },

  businesses: {
    name: "Businesses",
    group: "Pages",
    icon: "Home",
    description: "Home slider: Medical, Real Estate, Investment…",
    fields: [rich("title", { line: true, max: 80 })],
    cardName: "Business",
    labelKey: "title",
    maxCards: 20,
    cardFields: [
      rich("title", { line: true, required: true, max: 60 }),
      image("image", { ratio: 16 / 10 }),
      link("href"),
    ],
  },

  accomplishment: {
    name: "Latest Project",
    group: "Pages",
    icon: "Home",
    description: "Video block under the businesses slider.",
    fields: [
      rich("title", { line: true, max: 100 }),
      link("youtube", { label: "YouTube link", wide: true }),
      image("cover", { ratio: 16 / 9 }),
    ],
  },

  clients: {
    name: "Clients",
    group: "Pages",
    icon: "Home",
    description: "Our Clients logo slider.",
    fields: [rich("title", { line: true, max: 80 })],
    cardName: "Client",
    labelKey: "name",
    maxCards: 40,
    cardFields: [
      ltext("name", { required: true, max: 60 }),
      image("logo", { ratio: 4 / 3 }),
      link("href"),
    ],
  },

  stats: {
    name: "Numbers",
    group: "Pages",
    icon: "Home",
    description: "Big numbers over a photo (300+ Projects…).",
    fields: [image("background", { ratio: 16 / 9 })],
    cardName: "Number",
    labelKey: "label",
    maxCards: 6,
    cardFields: [
      text("value", { required: true, max: 12 }),
      rich("label", { line: true, required: true, max: 40 }),
    ],
  },

  blog: {
    name: "Blog / News",
    group: "Pages",
    icon: "Home",
    description: "Posts of the Blog page. The newest 3 appear on Home.",
    fields: [
      ltext("eyebrow", { max: 30 }),
      rich("title", { line: true, max: 80 }),
      ltext("buttonLabel", { max: 30 }),
    ],
    cardName: "Post",
    labelKey: "title",
    maxCards: 200,
    cardFields: [
      rich("title", { line: true, required: true, max: 140 }),
      text("slug", {
        required: true,
        max: 80,
        pattern: "^[a-z0-9]+(-[a-z0-9]+)*$",
        patternMessage: "lowercase letters, numbers and dashes only",
      }),
      date("date", { required: true }),
      ltext("category", { max: 30 }),
      number("readTime", { label: "Read time (minutes)", min: 1, max: 60 }),
      image("image", { ratio: 1 }),
      ltext("excerpt", { multiline: true, max: 300 }),
      rich("body"),
    ],
  },
};

/* ═══════════ 4. ENGINE (no need to edit) ═══════════ */
// "/media/image/upload/<your crop>/f_auto,q_auto,w_N/v123/…" — safe to call twice
export function cld(url, w) {
  if (!url || typeof url !== "string") return url || "";
  const m = url.match(
    /^(?:https?:\/\/res\.cloudinary\.com\/[^/]+|\/media)\/(image|video)\/upload\/(.+)$/
  );
  if (!m) return url;
  const parts = m[2].match(/^((?:[^/]+\/)*?)(v\d+\/.+)$/);
  const pre = (parts ? parts[1] : "").replace(/(^|\/)f_auto,q_auto(,w_\d+)?\//g, "$1");
  const rest = parts ? parts[2] : m[2];
  return `/media/${m[1]}/upload/${pre}f_auto,q_auto${w ? `,w_${w}` : ""}/${rest}`;
}

const empty = (f) =>
  f.type === "ltext"
    ? {}
    : f.type === "links" || f.type === "gallery"
      ? []
      : f.type === "select"
        ? (f.choices?.[0]?.value ?? "")
        : "";

export const blank = (key) => {
  const d = SECTIONS[key];
  return {
    content: Object.fromEntries((d?.fields || []).map((f) => [f.key, empty(f)])),
    cards: [],
  };
};
export const blankCard = (def) => ({
  id: uid(),
  ...Object.fromEntries((def.cardFields || []).map((f) => [f.key, empty(f)])),
});

const CLEAN = {
  rich: (s) => s,
  plain: (s) =>
    String(s ?? "")
      .replace(/<[^>]*>/g, "")
      .trim(),
};

function coerce(f, v, clean) {
  const s = (x) => String(x ?? "").trim();
  switch (f.type) {
    case "ltext": {
      const src =
        typeof v === "string"
          ? { en: v }
          : v && typeof v === "object" && !Array.isArray(v)
            ? v
            : {};
      const out = {};
      for (const [l, t] of Object.entries(src)) {
        if (typeof t !== "string" || !/^[a-z]{2,3}(-[A-Za-z0-9]+)?$/.test(l)) continue;
        const c = f.rich ? clean.rich(t) : clean.plain(t);
        if (f.rich ? strip(c) : c) out[l] = c;
      }
      return out;
    }
    case "number": {
      const n = v === "" || v == null ? NaN : Number(v);
      return Number.isFinite(n) ? n : "";
    }
    case "select":
      return f.choices.some((c) => c.value === v) ? v : (f.choices[0]?.value ?? "");
    case "gallery":
      return (Array.isArray(v) ? v : []).filter((x) => typeof x === "string" && x).slice(0, 50);
    case "links":
      return (Array.isArray(v) ? v : []).slice(0, 30).map((x) => ({
        id: String(x?.id || uid()),
        label: coerce({ type: "ltext" }, x?.label, clean),
        href: s(x?.href),
      }));
    case "text":
      return clean.plain(v ?? "");
    default:
      return s(v);
  }
}

// raw = { content, cards } from the database / browser. null → defaults.
export function normalize(key, raw, clean = CLEAN) {
  const def = SECTIONS[key];
  if (!def) return { content: {}, cards: [] };
  const src = raw ?? def.defaults ?? {};
  const dc = def.defaults?.content || {};
  const content = {};
  for (const f of def.fields || []) {
    const v = src.content?.[f.key] !== undefined ? src.content[f.key] : dc[f.key];
    content[f.key] = coerce(f, v ?? empty(f), clean);
  }
  const cards = (Array.isArray(src.cards) ? src.cards : [])
    .slice(0, def.maxCards || 500)
    .map((c) => ({
      id: String(c?.id || uid()),
      ...Object.fromEntries(
        (def.cardFields || []).map((f) => [f.key, coerce(f, c?.[f.key], clean)])
      ),
    }));
  return { content, cards };
}

function check(fields = [], obj, where, errs) {
  for (const f of fields) {
    const v = obj?.[f.key];
    const at = `${where} → ${f.label}`;

    if (f.type === "links") {
      const list = Array.isArray(v) ? v : [];
      if (f.required && !list.length) errs.push(`${at} is required`);
      list.forEach(
        (x, i) => x.href && !LINK.test(x.href) && errs.push(`${at} #${i + 1}: invalid link`)
      );
      continue;
    }
    if (f.type === "gallery") {
      if (f.required && !(v || []).length) errs.push(`${at} is required`);
      continue;
    }

    const vals =
      f.type === "ltext"
        ? Object.values(v || {}).map((t) => (f.rich ? strip(t) : String(t).trim()))
        : [String(v ?? "").trim()];

    if (f.required && !vals.some(Boolean)) {
      errs.push(`${at} is required`);
      continue;
    }
    if (f.type !== "number" && f.max && vals.some((t) => t.length > f.max))
      errs.push(`${at}: maximum ${f.max} characters`);

    const t = vals[0];
    if (!t || f.type === "ltext") continue;
    if (f.type === "link" && !LINK.test(t))
      errs.push(`${at}: use /page, #id, https://, mailto: or tel:`);
    if (f.type === "email" && !/^\S+@\S+\.\S+$/.test(t)) errs.push(`${at}: invalid email`);
    if (f.type === "number") {
      const n = Number(t);
      if (f.min != null && n < f.min) errs.push(`${at}: minimum ${f.min}`);
      if (f.max != null && n > f.max) errs.push(`${at}: maximum ${f.max}`);
    }
    if (f.pattern && !new RegExp(f.pattern).test(t))
      errs.push(`${at}: ${f.patternMessage || "invalid format"}`);
  }
}

// returns a list of error messages (empty list = valid)
export function validate(key, data) {
  const def = SECTIONS[key];
  if (!def) return ["Unknown section"];
  const errs = [];
  check(def.fields, data?.content, def.name, errs);
  if (def.cardFields) {
    const cards = data?.cards || [];
    const nm = def.cardName || "Item";
    if (cards.length < (def.minCards || 0))
      errs.push(`${def.name}: at least ${def.minCards} ${nm} required`);
    if (def.maxCards && cards.length > def.maxCards)
      errs.push(`${def.name}: maximum ${def.maxCards} items`);
    cards.forEach((c, i) => check(def.cardFields, c, `${nm} ${i + 1}`, errs));
  }
  return errs;
}
