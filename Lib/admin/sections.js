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
// Languages of the site and of the admin editor. To add one later, add one line here.
export const LANGUAGES = [
  { code: "en", short: "EN", label: "English", dir: "ltr" },
  { code: "ps", short: "PS", label: "پښتو", dir: "rtl" },
  { code: "fa", short: "FA", label: "دری", dir: "rtl" },
  // we can add more languages like this
  // { code: "us", short: "US", label: "USA", dir: "ltr" },
];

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
    description:
      "The photo slider under the video, and the Our Businesses page. It slides by itself every 2 seconds.",
    fields: [
      ltext("eyebrow", { label: "Businesses page: small label", max: 30 }),
      ltext("heading", { label: "Businesses page: heading", max: 120 }),
      ltext("intro", { label: "Businesses page: short text", multiline: true, max: 300 }),
    ],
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
      rich("description", {
        label: "Description (Our Businesses page)",
        max: 4000,
        hint: "Long text for the Our Businesses page. Write it in English, پښتو and دری.",
      }),
      link("href", {
        label: "Read More button link",
        required: true,
        placeholder: "/businesses/medical",
        hint: "The page that opens when someone clicks Read More.",
      }),
    ],
    defaults: {
      content: {
        eyebrow: { en: "What we do", ps: "موږ څه کوو", fa: "کارهای ما" },
        heading: {
          en: "Built on quality, trust and long-term partnerships.",
          ps: "په کیفیت، باور او اوږدمهالو همکاریو ولاړ.",
          fa: "بنا شده بر کیفیت، اعتماد و همکاری‌های بلندمدت.",
        },
        intro: {
          en: "Explore the sectors where Oxin Ariana Group delivers exceptional services across Afghanistan.",
          ps: "هغه برخې وپیژنئ چې اکسین اریانا ګروپ په ټول افغانستان کې پکې ځانګړې خدمتونه وړاندې کوي.",
          fa: "بخش‌هایی را بشناسید که گروه اکسین آریانا در سراسر افغانستان در آن‌ها خدمات برجسته ارائه می‌دهد.",
        },
      },
      cards: seed([
        {
          title: { en: "Construction", ps: "ودانۍ", fa: "ساختمان‌سازی" },
          image: "",
          description: {
            en: "<p>Construction is where Oxin Ariana Group began. We plan, design and build <strong>roads, bridges, schools, hospitals, offices and homes</strong> across Afghanistan, with one promise: to deliver on time, on budget and to the highest standard.</p><p>Our engineers, site managers and skilled workers follow strict quality checks at every stage, from the first survey and design to the final handover. We use proven materials and modern machinery, and we put the <strong>safety</strong> of our people and the communities around our sites first.</p><p>Our clients include government bodies, international organisations and private companies. They return to us because we communicate openly, solve problems early and stand behind our work long after a project is finished.</p>",
            ps: "<p>ودانیز برخه هغه ځای دی چې اکسین اریانا ګروپ له همدې ځایه پیل کړ. موږ په ټول افغانستان کې <strong>سړکونه، پلونه، ښوونځي، روغتونونه، دفترونه او کورونه</strong> پلان، ډیزاین او جوړوو، او یوه ژمنه لرو: په وخت، د بودیجې په چوکاټ کې او د لوړ معیار سره کار سپارل.</p><p>زموږ انجنیران، د کار د ځای مدیران او ماهر کارګران په هر پړاو کې، له لومړي سروې او ډیزاین څخه تر وروستي تسلیمۍ پورې، د کیفیت سخت کنټرول تعقیبوي. موږ ثابت شوي مواد او عصري ماشینونه کاروو، او د خپلو کارکوونکو او د کار شاوخوا ټولنو <strong>خوندیتوب</strong> ته لومړیتوب ورکوو.</p><p>زموږ پیرودونکي دولتي ادارې، نړیوالې موسسې او خصوصي شرکتونه دي. دوی بیا موږ ته راځي ځکه چې موږ په پرانیستې توګه اړیکه نیسو، ستونزې وختي حل کوو، او د پروژې له پای ته رسېدو وروسته هم د خپل کار شاته ولاړ یو.</p>",
            fa: "<p>ساختمان‌سازی جایی است که گروه اکسین آریانا از آنجا آغاز کرد. ما در سراسر افغانستان <strong>جاده‌ها، پل‌ها، مکاتب، شفاخانه‌ها، دفاتر و خانه‌ها</strong> را برنامه‌ریزی، طراحی و می‌سازیم، با یک وعده: تحویل به‌موقع، در چارچوب بودجه و با بالاترین معیار.</p><p>انجنیران، مدیران پروژه و کارگران ماهر ما در هر مرحله، از نخستین سروی و طراحی تا تحویل نهایی، کنترل‌های دقیق کیفیت را دنبال می‌کنند. ما از مواد آزموده‌شده و ماشین‌آلات مدرن استفاده می‌کنیم و <strong>ایمنی</strong> کارکنان و جوامع اطراف پروژه‌ها را در اولویت می‌گذاریم.</p><p>مشتریان ما نهادهای دولتی، سازمان‌های بین‌المللی و شرکت‌های خصوصی هستند. آن‌ها دوباره به سراغ ما می‌آیند، زیرا ما شفاف ارتباط می‌گیریم، مشکلات را زود حل می‌کنیم و حتی پس از پایان پروژه پشت کارمان می‌ایستیم.</p>",
          },
          href: "/businesses/construction",
        },
        {
          title: { en: "Agriculture", ps: "کرنه", fa: "کشاورزی" },
          image: "",
          description: {
            en: "<p>Agriculture is the backbone of Afghanistan's economy, and we are proud to support it. Our agriculture business works with <strong>local farmers</strong> to grow more, waste less and earn a fair income from their land.</p><p>We bring modern farming methods, quality seeds, efficient irrigation and practical training to the field. By using water and land wisely, farmers can raise higher yields even in dry seasons, while protecting the soil for the next generation.</p><p>We also help farmers reach the market, with storage, transport and fair purchasing. Strong farms mean stronger families, more jobs in the villages and <strong>safer food supplies</strong> for the whole country.</p>",
            ps: "<p>کرنه د افغانستان د اقتصاد ملا ده، او موږ د هغې په ملاتړ ویاړو. زموږ د کرنې سوداګري له <strong>سیمه ییزو بزګرانو</strong> سره کار کوي چې ډیر حاصل ترلاسه کړي، لږ ضایع کړي او د خپلې ځمکې څخه عادلانه عاید ومومي.</p><p>موږ عصري کرنیز طریقې، کیفیتي تخمونه، موثره اوبولګول او عملي روزنې میدان ته راوړو. کله چې بزګر اوبه او ځمکه په هوښیارۍ سره وکاروي، حتی په وچو فصلونو کې هم ډیر حاصل اخلي، او ځمکه د راتلونکې نسل لپاره ساتي.</p><p>موږ بزګرانو سره د بازار په موندلو کې هم مرسته کوو، د ذخیرې، ترانسپورت او عادلانه پیرود له لارې. پیاوړې فارمونه یعنې پیاوړې کورنۍ، په کلیو کې ډیرې دندې او د ټول هېواد لپاره <strong>خوندي خوراکي توکي</strong>.</p>",
            fa: "<p>کشاورزی ستون فقرات اقتصاد افغانستان است و ما به حمایت از آن افتخار می‌کنیم. بخش کشاورزی ما با <strong>دهقانان محلی</strong> کار می‌کند تا محصول بیشتری برداشت کنند، کمتر ضایع کنند و از زمین خود درآمد عادلانه به دست آورند.</p><p>ما روش‌های مدرن زراعت، بذر باکیفیت، آبیاری مؤثر و آموزش‌های عملی را به مزرعه می‌آوریم. وقتی آب و زمین هوشمندانه مصرف شود، دهقانان حتی در فصل‌های خشک هم محصول بیشتری می‌گیرند و خاک برای نسل بعدی حفظ می‌شود.</p><p>ما همچنین با انبارداری، ترانسپورت و خرید عادلانه به دهقانان کمک می‌کنیم به بازار برسند. مزارع قوی یعنی خانواده‌های قوی‌تر، کار بیشتر در روستاها و <strong>غذای امن‌تر</strong> برای کل کشور.</p>",
          },
          href: "/businesses/agriculture",
        },
        {
          title: { en: "Medical", ps: "طبي", fa: "طبی" },
          image: "",
          description: {
            en: "<p>Good health is the foundation of every strong community. Our medical business builds and runs <strong>well-equipped clinics and medical centres</strong> that bring modern care closer to the families who need it.</p><p>Our centres are staffed by qualified doctors, nurses and technicians, and supported by up-to-date equipment and clean, safe facilities. We offer general consultation, diagnostics, maternity and child care, and emergency support, all with respect and privacy for every patient.</p><p>We believe quality healthcare should not depend on where you live. That is why we keep investing in new locations, training for our staff and fair prices, so more people can receive the care they deserve.</p>",
            ps: "<p>ښه روغتیا د هرې پیاوړې ټولنې بنسټ دی. زموږ طبي سوداګري <strong>ښه سمبال کلینیکونه او طبي مرکزونه</strong> جوړوي او چلوي چې عصري روغتیایي خدمات هغو کورنیو ته نږدې کوي چې ورته اړتیا لري.</p><p>زموږ په مرکزونو کې وړ ډاکټران، نرسان او تخنیکران کار کوي، او نوي تجهیزات او پاک او خوندي ځایونه ورسره ملاتړ کوي. موږ عمومي معاینې، تشخیصیه خدمات، د میندو او ماشومانو پاملرنه او بیړنی ملاتړ وړاندې کوو، او د هر ناروغ درناوی او محرمیت ساتو.</p><p>موږ باور لرو چې کیفیتي روغتیایي پاملرنه باید د دې پورې اړه ونلري چې تاسو چیرته ژوند کوئ. له همدې امله په نویو ځایونو، د کارکوونکو په روزنه او عادلانه بیو کې پانګونه کوو، څو ډیر خلک هغه پاملرنه ترلاسه کړي چې مستحق یې دي.</p>",
            fa: "<p>سلامت خوب بنیاد هر جامعه قوی است. بخش درمانی ما <strong>کلینیک‌ها و مراکز درمانی مجهز</strong> می‌سازد و اداره می‌کند تا خدمات درمانی مدرن را به خانواده‌هایی که به آن نیاز دارند نزدیک‌تر کند.</p><p>در مراکز ما داکتران، نرس‌ها و تکنیسین‌های مجرب کار می‌کنند و تجهیزات به‌روز و محیط پاک و ایمن از آن‌ها پشتیبانی می‌کند. ما معاینه عمومی، تشخیص، مراقبت از مادر و کودک و کمک‌های اضطراری را با احترام و حفظ حریم خصوصی هر مریض ارائه می‌دهیم.</p><p>ما باور داریم که مراقبت صحی باکیفیت نباید به محل زندگی شما بستگی داشته باشد. به همین دلیل در مراکز جدید، آموزش کارکنان و قیمت‌های عادلانه سرمایه‌گذاری می‌کنیم تا افراد بیشتری از مراقبتی که شایسته آن هستند برخوردار شوند.</p>",
          },
          href: "/businesses/medical",
        },
        {
          title: { en: "Education", ps: "زده کړه", fa: "آموزش" },
          image: "",
          description: {
            en: "<p>Education opens the door to a better future, and it is one of the most important investments we make. Our education business supports <strong>schools, learning centres and training programmes</strong> that give young people the skills they need to succeed.</p><p>We focus on quality teaching, safe and comfortable classrooms, and modern learning materials. Alongside the regular curriculum, we offer language courses, computer skills and professional training that prepare students for real jobs.</p><p>Every student deserves a chance to learn. We work closely with families and local communities to make education reachable for everyone, and to build a generation that will lead Afghanistan with <strong>knowledge and confidence</strong>.</p>",
            ps: "<p>زده کړه د ښه راتلونکي دروازه پرانیزي، او دا یوه تر ټولو مهمه پانګونه ده چې موږ یې کوو. زموږ د زده کړې سوداګري <strong>ښوونځي، زده کړې مرکزونه او روزنیز پروګرامونه</strong> ملاتړ کوي چې ځوانانو ته هغه مهارتونه ورکوي چې د بریالیتوب لپاره ورته اړتیا لري.</p><p>موږ په کیفیتي تدریس، خوندي او آرامو ټولګیو او عصري زده کړیزو موادو تمرکز کوو. د عادي نصاب تر څنګ، ژبنۍ کورسونه، د کمپیوټر مهارتونه او مسلکي روزنې وړاندې کوو چې زده کوونکي د ریښتینو دندو لپاره چمتو کوي.</p><p>هر زده کوونکی د زده کړې حق لري. موږ له کورنیو او سیمه ییزو ټولنو سره نږدې کار کوو چې زده کړه د هر چا لپاره السرسې وړ شي، او داسې نسل جوړ کړو چې افغانستان په <strong>پوهې او باور</strong> سره رهبري کړي.</p>",
            fa: "<p>آموزش دروازه آینده بهتر را باز می‌کند و یکی از مهم‌ترین سرمایه‌گذاری‌های ماست. بخش آموزش ما از <strong>مکاتب، مراکز آموزشی و برنامه‌های تربیتی</strong> حمایت می‌کند که مهارت‌های لازم برای موفقیت را به جوانان می‌دهد.</p><p>ما بر تدریس باکیفیت، صنف‌های ایمن و راحت و مواد آموزشی مدرن تمرکز داریم. در کنار نصاب عادی، کورس‌های زبان، مهارت‌های کمپیوتر و آموزش‌های حرفه‌ای ارائه می‌دهیم که شاگردان را برای کار واقعی آماده می‌کند.</p><p>هر شاگرد حق یادگیری دارد. ما با خانواده‌ها و جوامع محلی نزدیک کار می‌کنیم تا آموزش برای همه در دسترس باشد و نسلی بسازیم که افغانستان را با <strong>دانش و اعتمادبه‌نفس</strong> رهبری کند.</p>",
          },
          href: "/businesses/education",
        },
        {
          title: { en: "Real Estate", ps: "املاک", fa: "املاک" },
          image: "",
          description: {
            en: "<p>A home or an office is often the biggest decision a person makes. Our real estate business helps families and companies <strong>buy, sell, rent and develop property</strong> with honest advice and full transparency.</p><p>We develop residential and commercial projects with careful planning, good locations and reliable construction. Every property is checked for clear ownership and fair value, so our clients can decide with confidence and without hidden surprises.</p><p>From the first visit to the final paperwork, our team stays beside you. We think in the long term, and we measure our success by the value our clients gain years after they sign.</p>",
            ps: "<p>کور یا دفتر ډیری وختونه تر ټولو لوی پریکړه وي چې یو انسان یې کوي. زموږ د املاکو سوداګري کورنیو او شرکتونو سره مرسته کوي چې په صادقانه مشوره او بشپړ شفافیت سره <strong>ملکیت وپېري، وپلورې، کرایه کړي او جوړ کړي</strong>.</p><p>موږ استوګنیز او سوداګریز پروژې په دقیق پلان، ښو موقعیتونو او باوري ودانیز کار سره جوړوو. هر ملکیت د روښانه ملکیت او عادلانه ارزښت لپاره ارزول کېږي، څو زموږ پیرودونکي په ډاډ او پټو ستونزو پرته پریکړه وکړي.</p><p>له لومړي لیدنې تر وروستیو سندونو پورې، زموږ ټیم ستاسو تر څنګ ولاړ وي. موږ اوږدمهاله فکر کوو، او خپل بریا د هغه ارزښت په اندازه ګڼو چې پیرودونکي یې د لاسلیک څو کاله وروسته ترلاسه کوي.</p>",
            fa: "<p>خانه یا دفتر اغلب بزرگ‌ترین تصمیمی است که یک نفر می‌گیرد. بخش املاک ما به خانواده‌ها و شرکت‌ها کمک می‌کند با مشاوره صادقانه و شفافیت کامل <strong>ملک بخرند، بفروشند، کرایه کنند و بسازند</strong>.</p><p>ما پروژه‌های مسکونی و تجارتی را با برنامه‌ریزی دقیق، موقعیت‌های خوب و ساخت‌وساز مطمئن می‌سازیم. هر ملک از نظر مالکیت روشن و ارزش عادلانه بررسی می‌شود تا مشتریان ما با اطمینان و بدون سورپرایز پنهان تصمیم بگیرند.</p><p>از نخستین بازدید تا آخرین سند، تیم ما در کنار شماست. ما بلندمدت فکر می‌کنیم و موفقیت خود را با ارزشی می‌سنجیم که مشتریان سال‌ها پس از امضا به دست می‌آورند.</p>",
          },
          href: "/businesses/real-estate",
        },
        {
          title: { en: "Investment", ps: "پانګونه", fa: "سرمایه‌گذاری" },
          image: "",
          description: {
            en: "<p>Investment is how we turn today's resources into tomorrow's opportunities. Our investment business builds <strong>long-term partnerships</strong> with public and private partners and backs projects that create jobs and lasting value for Afghanistan.</p><p>We look for solid ideas with a clear plan, honest numbers and a real benefit for the community. Every project is studied carefully for risk and return, and we stay involved after the investment, supporting management and growth.</p><p>Trust is at the centre of everything we do. We share information openly, keep our promises and treat every partner as a partner for generations, not just for a single deal.</p>",
            ps: "<p>پانګونه هغه لار ده چې موږ د نن سرچینې د سبا په فرصتونو بدلوو. زموږ د پانګونې سوداګري له دولتي او خصوصي ملګرو سره <strong>اوږدمهاله ملګرتیاوې</strong> جوړوي او هغه پروژې ملاتړ کوي چې دندې او افغانستان ته دايمي ارزښت جوړوي.</p><p>موږ داسې قوي فکرونه لټوو چې روښانه پلان، صادقې شمېرې او د ټولنې لپاره ریښتینی ګټه ولري. هره پروژه د خطر او ګټې له اړخه په دقت سره څېړل کېږي، او له پانګونې وروسته هم موږ په مدیریت او وده کې ملاتړ کوو.</p><p>باور زموږ د هر کار په مرکز کې دی. موږ معلومات په پرانیستې توګه شریکوو، خپلې ژمنې ترسره کوو، او هر ملګری د څو نسلونو ملګری ګڼو، نه یوازې د یوې معاملې.</p>",
            fa: "<p>سرمایه‌گذاری راهی است که منابع امروز را به فرصت‌های فردا تبدیل می‌کنیم. بخش سرمایه‌گذاری ما با شرکای دولتی و خصوصی <strong>همکاری‌های بلندمدت</strong> می‌سازد و از پروژه‌هایی حمایت می‌کند که کار و ارزش پایدار برای افغانستان ایجاد می‌کنند.</p><p>ما به دنبال ایده‌های محکم با برنامه روشن، ارقام صادقانه و منفعت واقعی برای جامعه هستیم. هر پروژه از نظر ریسک و بازده با دقت بررسی می‌شود و ما پس از سرمایه‌گذاری هم در مدیریت و رشد در کنار پروژه می‌مانیم.</p><p>اعتماد در مرکز همه کارهای ماست. ما اطلاعات را شفاف در میان می‌گذاریم، به وعده‌هایمان عمل می‌کنیم و هر شریک را شریک نسل‌ها می‌دانیم، نه فقط برای یک معامله.</p>",
          },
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
  about: {
    name: "About Page",
    group: "Pages",
    icon: "Home",
    description:
      "The /about page: hero photo, story, chairman, welcome text and the Let's talk block.",
    fields: [
      /* Hero */
      image("hero", {
        label: "Hero photo (top of page)",
        ratio: 16 / 9,
        hint: "Wide landscape photo, about 2400px wide.",
      }),
      rich("title", { label: "Page title", line: true, required: true, max: 40 }),
      ltext("homeLabel", { label: "Breadcrumb: Home", max: 20 }),
      ltext("backLabel", { label: "Back button text", max: 20 }),

      /* Story */
      rich("intro", {
        label: "Our story (2 paragraphs)",
        hint: "The first letter is shown in gold. Shown at the left of the chairman photo.",
      }),
      image("person", {
        label: "Chairman photo",
        ratio: 4 / 5,
        hint: "Portrait photo, about 1000 × 1250.",
      }),
      ltext("personName", { label: "Chairman name", required: true, max: 60 }),
      ltext("personRole", { label: "Chairman title", max: 60 }),
      rich("welcome", {
        label: "Welcome text (full width)",
        hint: "Shown under the chairman photo.",
      }),

      /* Let's talk block */
      image("team", {
        label: "Team photo (wide strip)",
        ratio: 24 / 5,
        hint: "Very wide photo, about 2400 × 500.",
      }),
      ltext("ctaEyebrow", { label: "Small text above heading", max: 30 }),
      rich("ctaLine1", { label: "Heading line 1", line: true, max: 40 }),
      rich("ctaLine2", { label: "Heading line 2", line: true, max: 40 }),
      ltext("ctaButton", { label: "Button text", max: 24 }),
      link("ctaHref", { label: "Button link" }),
      rich("ctaText", { label: "Text under the divider (use bold for key words)" }),
    ],
    defaults: {
      content: {
        // default pictures: put these files in public/images (an upload in the admin replaces them)
        hero: "/images/about-hero.jpg",
        person: "/images/about-chairman.jpg",
        team: "/images/about-team.jpg",

        title: { en: "About Us", ps: "زموږ په اړه", fa: "درباره ما" },
        homeLabel: { en: "Home", ps: "کور", fa: "خانه" },
        backLabel: { en: "Back", ps: "شاته", fa: "بازگشت" },

        intro: {
          en: "<p>Oxin Ariana Group is an Afghan company working in construction, agriculture, medical services, education, real estate and investment. We work with one goal: to create lasting value for our people and our country.</p><p>Since our first project, our team has grown through trust, hard work and respect for quality. Every business in our group follows the same promise: deliver on time, on budget and to the highest standard.</p>",
          ps: "<p>اوکسین آریانا ګروپ یو افغاني شرکت دی چې د ودانۍ، کرنې، طبي خدمتونو، زده کړې، املاکو او پانګونې په برخو کې کار کوي. موږ د یوه هدف لپاره کار کوو: زموږ د خلکو او هېواد لپاره دايمي ارزښت جوړول.</p><p>د لومړۍ پروژې راهیسې زموږ ټیم په باور، سخت کار او د کیفیت په درناوي وده کړې ده. زموږ د ګروپ هره سوداګري ورته ژمنه لري: په وخت، د بودیجې په چوکاټ کې او د لوړ معیار سره کار سپارل.</p>",
          fa: "<p>گروه اوکسین آریانا یک شرکت افغانی است که در بخش‌های ساختمان‌سازی، کشاورزی، خدمات درمانی، آموزش، املاک و سرمایه‌گذاری فعالیت می‌کند. ما با یک هدف کار می‌کنیم: ایجاد ارزش پایدار برای مردم و کشورمان.</p><p>از نخستین پروژه تا امروز، تیم ما با اعتماد، تلاش و احترام به کیفیت رشد کرده است. هر کسب‌وکار گروه ما یک وعده دارد: تحویل به‌موقع، در چارچوب بودجه و با بالاترین معیار.</p>",
        },
        personName: {
          en: "Chairman Name",
          ps: "د رئیس نوم",
          fa: "نام رئیس",
        },
        personRole: { en: "Chairman", ps: "رئیس", fa: "رئیس هیئت مدیره" },
        welcome: {
          en: "<p>Welcome to Oxin Ariana Group. We are proud of the people who work with us and the partners who trust us.</p><p>Our doors are open to new ideas, new projects and new partnerships. Whatever you plan to build, we would be glad to build it together.</p>",
          ps: "<p>اوکسین آریانا ګروپ ته ښه راغلاست. موږ په هغو خلکو چې زموږ سره کار کوي او هغو ملګرو چې پر موږ باور لري، ویاړو.</p><p>زموږ دروازې نویو فکرونو، نویو پروژو او نویو ملګرتیاوو ته پرانیستې دي. هر څه چې جوړول یې غواړئ، موږ به خوښ شو چې په ګډه یې جوړ کړو.</p>",
          fa: "<p>به گروه اوکسین آریانا خوش آمدید. ما به افرادی که با ما کار می‌کنند و شریکانی که به ما اعتماد دارند افتخار می‌کنیم.</p><p>درهای ما به روی ایده‌ها، پروژه‌ها و همکاری‌های تازه باز است. هر چه می‌خواهید بسازید، خوشحال می‌شویم آن را با هم بسازیم.</p>",
        },

        ctaEyebrow: { en: "COLLABORATION", ps: "همکاري", fa: "همکاری" },
        ctaLine1: { en: "Got a project?", ps: "پروژه لرئ؟", fa: "پروژه‌ای دارید؟" },
        ctaLine2: { en: "Let's talk.", ps: "راسره خبرې وکړئ.", fa: "با ما صحبت کنید." },
        ctaButton: { en: "Contact us", ps: "موږ سره اړیکه", fa: "تماس با ما" },
        ctaHref: "/contact",
        ctaText: {
          en: "<p>Tell us about your idea. Our team will reply within <strong>one working day</strong> and help you plan the <strong>next step</strong>.</p>",
          ps: "<p>موږ ته خپل فکر ووایاست. زموږ ټیم به په <strong>یوه کاري ورځ</strong> کې ځواب درکړي او ستاسو سره به د <strong>راتلونکي ګام</strong> په پلان کې مرسته وکړي.</p>",
          fa: "<p>ایده خود را با ما در میان بگذارید. تیم ما در <strong>یک روز کاری</strong> پاسخ می‌دهد و در برنامه‌ریزی <strong>گام بعدی</strong> کمک می‌کند.</p>",
        },
      },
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
