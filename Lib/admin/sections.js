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
  menu: { en: "Menu", ps: "مینو", fa: "منو" },
  close: { en: "Close", ps: "بندول", fa: "بستن" },
  search: { en: "Search", ps: "لټون", fa: "جستجو" },
  light: { en: "Light", ps: "رڼا", fa: "روشن" },
  dark: { en: "Dark", ps: "تیاره", fa: "تیره" },
  followUs: { en: "Follow Us", ps: "موږ تعقیب کړئ", fa: "ما را دنبال کنید" },
  scrollToTop: { en: "Scroll to top", ps: "پورته ته", fa: "رفتن به بالا" },
  getInTouch: { en: "Get In Touch", ps: "اړیکه ونیسئ", fa: "تماس بگیرید" },
  tel: { en: "Tel", ps: "تلیفون", fa: "تلفن" },
  fax: { en: "Fax", ps: "فکس", fa: "فکس" },
  readMore: { en: "Read More", ps: "نور ولولئ", fa: "بیشتر بخوانید" },
  readMoreNews: { en: "Read More News", ps: "نور خبرونه ولولئ", fa: "اخبار بیشتر" },
  latestMedia: { en: "Latest Media", ps: "وروستي خبرونه", fa: "آخرین رسانه‌ها" },
  ourClients: { en: "Our Clients", ps: "زموږ پیرودونکي", fa: "مشتریان ما" },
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

// default cards get fixed ids (s0, s1…) so they are the same on every server restart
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
  /* ───────── Website ───────── */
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
        name: { en: "OXIN ARIANA GROUP", ps: "اوکسین آریانا ګروپ", fa: "گروه اوکسین آریانا" },
        tagline: {},
        ctaLabel: { en: "Let's talk", ps: "راسره خبرې وکړئ", fa: "با ما صحبت کنید" },
        ctaHref: "/contact",
        searchPlaceholder: { en: "Search...", ps: "لټون...", fa: "جستجو..." },
      },
      cards: seed([
        { label: { en: "Home", ps: "کور", fa: "خانه" }, href: "/" },
        {
          label: { en: "Our Businesses", ps: "زموږ سوداګرۍ", fa: "کسب‌وکارهای ما" },
          href: "/#businesses",
          links: seed([
            {
              label: { en: "Construction", ps: "ودانۍ", fa: "ساختمان‌سازی" },
              href: "/businesses/construction",
            },
            {
              label: { en: "Agriculture", ps: "کرنه", fa: "کشاورزی" },
              href: "/businesses/agriculture",
            },
            { label: { en: "Medical", ps: "طبي", fa: "طبی" }, href: "/businesses/medical" },
          ]),
        },
        { label: { en: "Blog", ps: "بلاګ", fa: "وبلاگ" }, href: "/blog" },
        { label: { en: "About", ps: "زموږ په اړه", fa: "درباره ما" }, href: "/about" },
        { label: { en: "Contact", ps: "اړیکه", fa: "تماس" }, href: "/contact" },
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
      ltext("regionTitle", { label: "Address title (e.g. Head Office)", max: 40 }),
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
        regionTitle: { en: "Head Office", ps: "مرکزي دفتر", fa: "دفتر مرکزی" },
        address: {
          en: "<p><strong>Oxin Ariana Group - Head Office.</strong></p><p>Street, City, Afghanistan</p>",
        },
        contactsTitle: { en: "Contacts", ps: "اړیکې", fa: "تماس‌ها" },
        phone: "+93 000 000 000",
        fax: "",
        inquiriesTitle: { en: "Work Inquiries", ps: "د کار پوښتنې", fa: "درخواست همکاری" },
        inquiriesText: {
          en: "Interested in working with us?",
          ps: "غواړئ زموږ سره کار وکړئ؟",
          fa: "می‌خواهید با ما کار کنید؟",
        },
        inquiriesEmail: "info@example.com",
        careerTitle: { en: "Career", ps: "کار", fa: "فرصت‌های شغلی" },
        careerText: {
          en: "Looking for a job opportunity?",
          ps: "د کار فرصت لټوئ؟",
          fa: "به دنبال فرصت شغلی هستید؟",
        },
        careerLinkLabel: {
          en: "See open positions",
          ps: "پرانیستې دندې وګورئ",
          fa: "موقعیت‌های باز را ببینید",
        },
        careerHref: "/careers",
        newsletterTitle: {
          en: "Sign up for the newsletter",
          ps: "د خبرليک لپاره نوم ولیکئ",
          fa: "عضویت در خبرنامه",
        },
        emailPlaceholder: { en: "Email address", ps: "بریښنالیک", fa: "آدرس ایمیل" },
        signUpLabel: { en: "Sign Up", ps: "نوم لیکنه", fa: "ثبت نام" },
        consent: {
          en: "I'm okay with getting emails and having that activity tracked to improve my experience.",
          ps: "زه راضي یم چې بریښنالیکونه ترلاسه کړم او زما د تجربې د ښه کولو لپاره فعالیت تعقیب شي.",
          fa: "موافقم که ایمیل دریافت کنم و فعالیتم برای بهبود تجربه‌ام پیگیری شود.",
        },
        copyright: { en: "<p>© 2025 Oxin Ariana Group. All rights reserved.</p>" },
        legal: seed([
          { label: { en: "Security", ps: "امنیت", fa: "امنیت" }, href: "/security" },
          {
            label: {
              en: "Privacy & Cookie Policy",
              ps: "د محرمیت او کوکیز پالیسي",
              fa: "سیاست حفظ حریم خصوصی و کوکی",
            },
            href: "/privacy",
          },
          {
            label: { en: "Terms of Service", ps: "د خدمتونو شرایط", fa: "شرایط خدمات" },
            href: "/terms",
          },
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

  /* ───────── Pages · Home blocks (top to bottom) ───────── */
  home: {
    name: "Home · Hero Video",
    group: "Pages",
    icon: "Home",
    description: "The fullscreen video at the top of the home page.",
    fields: [video("video", { label: "Hero video", required: true })],
    defaults: { content: { video: "/videos/home-hero.mp4" } },
  },

  businesses: {
    name: "Home · Businesses Slider",
    group: "Pages",
    icon: "Home",
    description: "The photo slider under the video. It slides by itself every 2 seconds.",
    cardName: "Business",
    labelKey: "title",
    minCards: 1,
    maxCards: 20,
    cardFields: [
      rich("title", {
        label: "Business name",
        line: true,
        required: true,
        max: 40,
        hint: "Shown big on the photo, for example: Medical",
      }),
      image("image", {
        label: "Slide photo",
        ratio: 16 / 10,
        hint: "Landscape photo. You can crop it when you upload.",
      }),
      link("href", {
        label: "Read More button link",
        required: true,
        placeholder: "/businesses/medical",
        hint: "The page that opens when someone clicks Read More.",
      }),
    ],
    defaults: {
      cards: seed([
        {
          title: { en: "Construction", ps: "ودانۍ", fa: "ساختمان‌سازی" },
          image: "",
          href: "/businesses/construction",
        },
        {
          title: { en: "Agriculture", ps: "کرنه", fa: "کشاورزی" },
          image: "",
          href: "/businesses/agriculture",
        },
        {
          title: { en: "Medical", ps: "طبي", fa: "طبی" },
          image: "",
          href: "/businesses/medical",
        },
        {
          title: { en: "Education", ps: "زده کړه", fa: "آموزش" },
          image: "",
          href: "/businesses/education",
        },
        {
          title: { en: "Real Estate", ps: "املاک", fa: "املاک" },
          image: "",
          href: "/businesses/real-estate",
        },
        {
          title: { en: "Investment", ps: "پانګونه", fa: "سرمایه‌گذاری" },
          image: "",
          href: "/businesses/investment",
        },
      ]),
    },
  },

  accomplishment: {
    name: "Home · Construction Video (YouTube)",
    group: "Pages",
    icon: "Home",
    description: "The big YouTube video block with a heading above it.",
    fields: [
      rich("title", {
        label: "Section heading",
        line: true,
        required: true,
        max: 80,
        hint: "Shown centered above the video.",
      }),
      link("youtube", {
        label: "YouTube video link",
        placeholder: "https://www.youtube.com/watch?v=...",
        pattern: "^https://(www\\.|m\\.)?(youtube\\.com|youtu\\.be)/\\S+$",
        patternMessage: "Paste a full YouTube link starting with https://",
        hint: "Open the video on YouTube, copy the address from the browser, paste it here.",
      }),
      image("cover", {
        label: "Cover photo (optional)",
        ratio: 16 / 9,
        hint: "Shown before play. If empty, YouTube's own picture is used.",
      }),
    ],
    defaults: {
      content: {
        title: {
          en: "Latest Construction Accomplishment",
          ps: "د ودانیو وروستۍ لاسته راوړنې",
          fa: "آخرین دستاوردهای ساختمانی",
        },
        youtube: "https://youtu.be/wUSumuUSNok",
        cover: "",
      },
    },
  },

  clients: {
    name: "Home · Our Clients",
    group: "Pages",
    icon: "Home",
    description: "Our Clients logo slider.",
    fields: [rich("title", { label: "Section heading", line: true, max: 80 })],
    cardName: "Client",
    labelKey: "name",
    maxCards: 40,
    cardFields: [
      ltext("name", { label: "Client name (shown when there is no logo)", max: 60 }),
      image("logo", { label: "Client logo", ratio: 4 / 3 }),
      link("href", { label: "Client website (optional)" }),
    ],
    defaults: {
      content: { title: { en: "Our Clients", ps: "زموږ پیرودونکي", fa: "مشتریان ما" } },
      // Sample clients: replace the names with real ones and upload their logos.
      cards: seed([
        { name: { en: "Sample Client 1" }, logo: "", href: "" },
        { name: { en: "Sample Client 2" }, logo: "", href: "" },
        { name: { en: "Sample Client 3" }, logo: "", href: "" },
        { name: { en: "Sample Client 4" }, logo: "", href: "" },
        { name: { en: "Sample Client 5" }, logo: "", href: "" },
        { name: { en: "Sample Client 6" }, logo: "", href: "" },
      ]),
    },
  },

  stats: {
    name: "Home · Numbers",
    group: "Pages",
    icon: "Home",
    description: "Big numbers over a photo (300+ Projects…).",
    fields: [image("background", { label: "Background photo", ratio: 16 / 9 })],
    cardName: "Number",
    labelKey: "label",
    maxCards: 6,
    cardFields: [
      text("value", { label: "Number (e.g. 300+)", required: true, max: 12 }),
      rich("label", { label: "Label (e.g. Projects)", line: true, required: true, max: 40 }),
    ],
    defaults: {
      content: { background: "" },
      cards: seed([
        { value: "300+", label: { en: "PROJECTS", ps: "پروژې", fa: "پروژه‌ها" } },
        {
          value: "3000+",
          label: { en: "QUALIFIED STAFF", ps: "وړ کارکوونکي", fa: "کارمندان ماهر" },
        },
      ]),
    },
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
    defaults: {
      content: {
        eyebrow: { en: "News", ps: "خبرونه", fa: "اخبار" },
        title: { en: "Latest Media", ps: "وروستي خبرونه", fa: "آخرین رسانه‌ها" },
        buttonLabel: { en: "Read More News", ps: "نور خبرونه ولولئ", fa: "اخبار بیشتر" },
      },
      // Sample posts: edit or delete them in the admin.
      cards: seed([
        {
          title: {
            en: "New road project completed ahead of schedule",
            ps: "د سړک نوې پروژه د مهال ویش څخه مخکې بشپړه شوه",
            fa: "پروژه جدید جاده زودتر از موعد تکمیل شد",
          },
          slug: "road-project-completed",
          date: "2025-05-12",
          category: { en: "Construction", ps: "ودانۍ", fa: "ساختمان‌سازی" },
          readTime: 4,
          image: "",
          excerpt: {
            en: "Our team finished the new road project ahead of schedule.",
            ps: "زموږ ټیم د سړک نوې پروژه د مهال ویش څخه مخکې بشپړه کړه.",
            fa: "تیم ما پروژه جدید جاده را زودتر از موعد به پایان رساند.",
          },
          body: {
            en: "<p>Our team finished the new road project ahead of schedule, with quality checks passed at every stage.</p><p>Replace this text with your own article in the admin.</p>",
          },
        },
        {
          title: {
            en: "Modern farming programme launched",
            ps: "د عصري کرنې پروګرام پیل شو",
            fa: "برنامه کشاورزی مدرن آغاز شد",
          },
          slug: "modern-farming-programme",
          date: "2025-04-20",
          category: { en: "Agriculture", ps: "کرنه", fa: "کشاورزی" },
          readTime: 3,
          image: "",
          excerpt: {
            en: "A new programme helps local farmers grow more with less water.",
            ps: "یو نوی پروګرام سیمه ییزو بزګرانو سره مرسته کوي چې په لږ اوبو ډیر حاصل ترلاسه کړي.",
            fa: "یک برنامه جدید به کشاورزان محلی کمک می‌کند با آب کمتر محصول بیشتری بگیرند.",
          },
          body: {
            en: "<p>A new programme helps local farmers grow more with less water.</p><p>Replace this text with your own article in the admin.</p>",
          },
        },
        {
          title: {
            en: "New medical centre opens its doors",
            ps: "نوی طبي مرکز خپل دروازې پرانیستې",
            fa: "مرکز درمانی جدید افتتاح شد",
          },
          slug: "new-medical-centre",
          date: "2025-03-08",
          category: { en: "Medical", ps: "طبي", fa: "طبی" },
          readTime: 5,
          image: "",
          excerpt: {
            en: "The new centre brings modern healthcare closer to the community.",
            ps: "نوی مرکز عصري روغتیایي خدمات ټولنې ته نږدې کوي.",
            fa: "مرکز جدید خدمات درمانی مدرن را به جامعه نزدیک‌تر می‌کند.",
          },
          body: {
            en: "<p>The new centre brings modern healthcare closer to the community.</p><p>Replace this text with your own article in the admin.</p>",
          },
        },
      ]),
    },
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
