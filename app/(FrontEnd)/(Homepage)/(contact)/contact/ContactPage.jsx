"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiCheck,
  FiChevronRight,
  FiExternalLink,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSend,
} from "react-icons/fi";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";
import Navbar from "@/app/(FrontEnd)/(Homepage)/Home/Navbar";

/* ───────────────────────── settings ───────────────────────── */

const FALLBACK_HERO = "/images/about-hero.jpg";
const PX = "clamp(20px,7.6vw,180px)";
const LANGS = ["en", "ps", "fa"];

/* ───────────────────────── text: [en, ps, fa] ───────────────────────── */

const TEXT = {
  title: ["Contact Us", "اړیکه ونیسئ", "تماس با ما"],
  home: ["Home", "کور", "خانه"],
  eyebrow: ["Work inquiries", "د کار پوښتنې", "درخواست همکاری"],
  heading: [
    "Let's build something great together.",
    "راځئ یو ښه شی یوځای جوړ کړو.",
    "بیایید با هم چیز بزرگی بسازیم.",
  ],
  intro: [
    "Fill in this form or send us an email with your inquiry. We read every message.",
    "دا فورمه ډکه کړئ یا خپله پوښتنه موږ ته بریښنالیک کړئ. موږ هر پیغام لولو.",
    "این فرم را پر کنید یا درخواست خود را برای ما ایمیل کنید. ما هر پیام را می‌خوانیم.",
  ],
  reply: [
    "We reply within one business day",
    "موږ په یوه کاري ورځ کې ځواب ورکوو",
    "در یک روز کاری پاسخ می‌دهیم",
  ],
  name: ["Name", "نوم", "نام"],
  company: ["Company", "شرکت", "شرکت"],
  email: ["Email", "بریښنالیک", "ایمیل"],
  phone: ["Phone", "تلیفون", "تلفن"],
  subject: ["Subject", "موضوع", "موضوع"],
  message: ["Project details", "د پروژې جزئیات", "جزئیات پروژه"],
  phName: ["Your name", "ستاسو نوم", "نام شما"],
  phCompany: ["Your company name", "د شرکت نوم", "نام شرکت شما"],
  phEmail: ["Your working email", "ستاسو کاري بریښنالیک", "ایمیل کاری شما"],
  phPhone: ["Your phone number", "ستاسو د تلیفون شمېره", "شماره تلفن شما"],
  phSubject: ["Choose a subject", "موضوع غوره کړئ", "یک موضوع انتخاب کنید"],
  phMessage: ["Brief project details", "د پروژې لنډ جزئیات", "جزئیات مختصر پروژه"],
  optional: ["Optional", "اختیاري", "اختیاری"],
  consent: [
    "I'm okay with getting emails and having that activity tracked to improve my experience.",
    "زه موافق یم چې بریښنالیکونه ترلاسه کړم او زما فعالیت د تجربې ښه کولو لپاره تعقیب شي.",
    "موافقم که ایمیل دریافت کنم و فعالیتم برای بهبود تجربه‌ام پیگیری شود.",
  ],
  send: ["Get a Quote", "د بیې غوښتنه", "درخواست قیمت"],
  sending: ["Sending…", "لیږل کیږي…", "در حال ارسال…"],
  eReq: ["This field is required", "دا ځای اړین دی", "این فیلد الزامی است"],
  eEmail: ["Enter a valid email address", "سم بریښنالیک ولیکئ", "ایمیل معتبر وارد کنید"],
  ePhone: ["Enter a valid phone number", "سمه شمېره ولیکئ", "شماره تلفن معتبر وارد کنید"],
  eShort: [
    "Please write at least 10 characters",
    "لږ تر لږه ۱۰ توري ولیکئ",
    "حداقل ۱۰ کاراکتر بنویسید",
  ],
  eConsent: ["Please accept to continue", "د دوام لپاره مو موافقه وکړئ", "برای ادامه، موافقت کنید"],
  failed: [
    "Something went wrong. Please try again.",
    "ستونزه رامنځته شوه. بیا هڅه وکړئ.",
    "مشکلی پیش آمد. دوباره تلاش کنید.",
  ],
  sentTitle: ["Message sent!", "پیغام ولېږل شو!", "پیام ارسال شد!"],
  sentText: [
    "Thank you. Our team will contact you soon.",
    "مننه. زموږ ټیم به ژر درسره اړیکه ونیسي.",
    "ممنون. تیم ما به زودی با شما تماس می‌گیرد.",
  ],
  again: ["Send another message", "بل پیغام ولېږئ", "ارسال پیام دیگر"],
  mapEyebrow: ["Our location", "زموږ ځای", "موقعیت ما"],
  mapTitle: ["Find us on the map", "موږ په نقشه کې ومومئ", "ما را روی نقشه پیدا کنید"],
  mapHint: [
    "Click to use the map",
    "د نقشې کارولو لپاره کلیک وکړئ",
    "برای استفاده از نقشه کلیک کنید",
  ],
  openMaps: ["Open in Maps", "په نقشه کې پرانیزئ", "باز کردن در نقشه"],
};

const SUBJECTS = [
  ["General inquiry", "عمومي پوښتنه", "پرسش عمومی"],
  ["Project", "پروژه", "پروژه"],
  ["Partnership", "همکاري", "همکاری"],
  ["Careers", "کاریرونه", "فرصت‌های شغلی"],
  ["Media", "رسنۍ", "رسانه"],
];

function useX() {
  const { lang, t } = useSite();
  const i = Math.max(0, LANGS.indexOf(lang));
  return {
    i,
    lang,
    x: (k) => TEXT[k]?.[i] ?? "",
    f: (v) => (v && typeof v === "object" ? t(v) : v || ""), // database value -> current language
  };
}

/* ───────────────────────── hero ───────────────────────── */

function Hero({ src }) {
  const { x } = useX();
  return (
    <section className="relative h-svh min-h-[520px] overflow-hidden bg-black text-white">
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.4, ease: "easeOut" }}
      >
        <Image src={src} alt="" fill priority sizes="100vw" className="object-cover" />
      </motion.div>
      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-black/40" />
      <div
        style={{ paddingInline: PX }}
        className="absolute inset-x-0 bottom-0 pb-[clamp(32px,5vw,110px)]"
      >
        <nav
          aria-label="Breadcrumb"
          className="mb-[clamp(8px,1vw,20px)] flex items-center gap-2 text-[clamp(14px,1.15vw,24px)]"
        >
          <Link href="/" className="font-semibold hover:text-site-accent">
            {x("home")}
          </Link>
          <FiChevronRight className="rtl:rotate-180" />
          <span>{x("title")}</span>
        </nav>
        <h1 className="text-[clamp(44px,5.7vw,120px)] font-bold leading-none">{x("title")}</h1>
      </div>
    </section>
  );
}

/* ───────────────────────── form ───────────────────────── */

const EMPTY = {
  name: "",
  company: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  consent: false,
  website: "",
};
const KEYS = ["name", "company", "email", "phone", "message", "consent"];
const INPUT =
  "w-full rounded-[clamp(10px,.9vw,16px)] border bg-site-bg/60 px-[clamp(14px,1.2vw,24px)] text-[clamp(15px,1.1vw,20px)] text-site-text outline-none transition placeholder:text-site-muted/70 focus:border-site-accent focus:ring-4 focus:ring-site-accent/15";
const H = "h-[clamp(52px,3.7vw,66px)]";

/* returns an error key (see TEXT) or false */
function check(k, v) {
  const s = typeof v === "string" ? v.trim() : v;
  if (k === "name" || k === "company") return !s && "eReq";
  if (k === "email") return !s ? "eReq" : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && "eEmail";
  if (k === "phone") return !!s && !/^\+?[\d\s()-]{7,20}$/.test(s) && "ePhone";
  if (k === "message") return !s ? "eReq" : s.length < 10 && "eShort";
  if (k === "consent") return !s && "eConsent";
  return false;
}

function Field({ id, label, optional, error, wide, children }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label
        htmlFor={id}
        className="mb-2 flex items-center justify-between text-[clamp(13px,.95vw,18px)] font-semibold"
      >
        <span>
          {label}
          {!optional && <span className="text-site-accent"> *</span>}
        </span>
        {optional && <span className="text-xs font-normal text-site-muted">{optional}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-e`} role="alert" className="mt-1.5 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

function FormSection() {
  const { x, i, lang } = useX();
  const [v, setV] = useState(EMPTY);
  const [err, setErr] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const t0 = useRef(0);
  useEffect(() => {
    t0.current = Date.now();
  }, []);

  const set = (k, val) => {
    setV((p) => ({ ...p, [k]: val }));
    if (err[k]) setErr((p) => ({ ...p, [k]: check(k, val) }));
  };
  const ctl = (k, h = true) => ({
    "id": `c-${k}`,
    "name": k,
    "value": v[k],
    "onChange": (e) => set(k, e.target.value),
    "onBlur": () => setErr((p) => ({ ...p, [k]: check(k, v[k]) })),
    "aria-invalid": !!err[k],
    "aria-describedby": err[k] ? `c-${k}-e` : undefined,
    "className": `${INPUT} ${h ? H : ""} ${err[k] ? "border-red-500/70" : "border-site-text/10"}`,
  });
  const msg = (k) => (err[k] ? x(err[k]) : "");

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const errors = Object.fromEntries(KEYS.map((k) => [k, check(k, v[k])]));
    const first = KEYS.find((k) => errors[k]);
    setErr(errors);
    if (first) return document.getElementById(`c-${first}`)?.focus();

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, lang, took: Date.now() - t0.current }),
      });
      if (!res.ok) throw new Error(res.status);
      setV(EMPTY);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section style={{ paddingInline: PX }} className="py-[clamp(56px,7vw,150px)]">
      <div className="grid gap-[clamp(28px,4vw,90px)] lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
        <div className="flex flex-col gap-[clamp(14px,1.4vw,28px)] self-start lg:sticky lg:top-[clamp(100px,9vw,160px)]">
          <p className="text-[clamp(12px,.9vw,18px)] font-bold uppercase tracking-[.3em] text-site-accent">
            {x("eyebrow")}
          </p>
          <h2 className="text-[clamp(32px,3.6vw,72px)] font-bold leading-[1.1]">{x("heading")}</h2>
          <p className="max-w-[38ch] text-[clamp(16px,1.25vw,24px)] leading-relaxed text-site-muted">
            {x("intro")}
          </p>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-site-text/10 bg-site-card px-4 py-2 text-[clamp(13px,1vw,18px)]">
            <span className="relative flex size-2.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-green-500/70" />
              <span className="relative size-2.5 rounded-full bg-green-500" />
            </span>
            {x("reply")}
          </span>
        </div>

        <div className="rounded-[clamp(18px,1.6vw,32px)] border border-site-text/10 bg-site-card p-[clamp(20px,2.6vw,56px)] shadow-2xl">
          {status === "sent" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-4 py-[clamp(24px,4vw,80px)] text-center"
            >
              <span className="grid size-[clamp(64px,5vw,96px)] place-items-center rounded-full bg-site-button text-[clamp(28px,2.4vw,44px)] text-white">
                <FiCheck />
              </span>
              <h3 className="text-[clamp(24px,2.2vw,42px)] font-bold">{x("sentTitle")}</h3>
              <p className="max-w-[34ch] text-[clamp(15px,1.1vw,20px)] text-site-muted">
                {x("sentText")}
              </p>
              <button
                onClick={() => setStatus("idle")}
                className="mt-2 cursor-pointer rounded-full border border-site-text/20 px-6 py-3 font-semibold transition hover:bg-site-text/10"
              >
                {x("again")}
              </button>
            </motion.div>
          ) : (
            <form
              onSubmit={submit}
              noValidate
              className="grid gap-[clamp(14px,1.3vw,26px)] sm:grid-cols-2"
            >
              {[
                ["name", "text", "name"],
                ["company", "text", "organization"],
                ["email", "email", "email"],
                ["phone", "tel", "tel"],
              ].map(([k, type, ac]) => (
                <Field
                  key={k}
                  id={`c-${k}`}
                  label={x(k)}
                  optional={k === "phone" && x("optional")}
                  error={msg(k)}
                >
                  <input
                    {...ctl(k)}
                    type={type}
                    autoComplete={ac}
                    placeholder={x(
                      k === "name"
                        ? "phName"
                        : k === "company"
                          ? "phCompany"
                          : k === "email"
                            ? "phEmail"
                            : "phPhone"
                    )}
                  />
                </Field>
              ))}

              <Field id="c-subject" label={x("subject")} optional={x("optional")} wide>
                <select
                  {...ctl("subject")}
                  className={`${ctl("subject").className} cursor-pointer`}
                >
                  <option value="">{x("phSubject")}</option>
                  {SUBJECTS.map((s) => (
                    <option key={s[0]} value={s[0]} className="bg-site-card">
                      {s[i]}
                    </option>
                  ))}
                </select>
              </Field>

              <Field id="c-message" label={x("message")} error={msg("message")} wide>
                <textarea
                  {...ctl("message", false)}
                  rows={6}
                  maxLength={2000}
                  placeholder={x("phMessage")}
                  className={`${ctl("message", false).className} min-h-[clamp(150px,12vw,240px)] resize-y py-4`}
                />
                <span className="mt-1 block text-end text-xs text-site-muted">
                  {v.message.length}/2000
                </span>
              </Field>

              {/* honeypot: hidden from people, bots fill it */}
              <input
                name="website"
                value={v.website}
                onChange={(e) => set("website", e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-2499.75 size-0 opacity-0"
              />

              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-start gap-3 text-[clamp(13px,.95vw,18px)] text-site-muted">
                  <input
                    id="c-consent"
                    type="checkbox"
                    checked={v.consent}
                    onChange={(e) => set("consent", e.target.checked)}
                    aria-invalid={!!err.consent}
                    className="mt-1 size-[1.15em] shrink-0 cursor-pointer accent-site-accent"
                  />
                  <span>{x("consent")}</span>
                </label>
                {err.consent && (
                  <p role="alert" className="mt-1.5 text-sm text-red-500">
                    {msg("consent")}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:col-span-2">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className={`${H} inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-[clamp(10px,.9vw,16px)] bg-site-button text-[clamp(16px,1.2vw,22px)] font-bold text-white transition hover:bg-site-button-hover active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-70 sm:w-fit sm:px-[clamp(32px,3vw,64px)]`}
                >
                  {status === "sending" ? (
                    <>
                      <span className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />{" "}
                      {x("sending")}
                    </>
                  ) : (
                    <>
                      {x("send")} <FiSend className="rtl:-scale-x-100" />
                    </>
                  )}
                </button>
                {status === "error" && (
                  <p role="alert" className="text-sm text-red-500">
                    {x("failed")}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── map: Google embed, data from the footer ───────────────────────── */

const plain = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function MapSection({ footer }) {
  const { x, f, lang } = useX();
  const [active, setActive] = useState(false); // click to use the map, so page scroll never gets stuck

  const address = f(footer.address);
  const phone = f(footer.phone);
  const email = f(footer.inquiriesEmail);
  const query = encodeURIComponent(plain(address) || "Oxin Ariana Group");
  const rows = [
    [FiPhone, phone, `tel:${phone.replace(/[^\d+]/g, "")}`],
    [FiMail, email, `mailto:${email}`],
  ].filter((r) => r[1]);

  return (
    <section style={{ paddingInline: PX }} className="pb-[clamp(56px,7vw,150px)]">
      <div className="grid gap-[clamp(24px,3vw,64px)] lg:grid-cols-[minmax(0,.75fr)_minmax(0,1.25fr)] lg:items-center">
        <div className="flex flex-col gap-[clamp(16px,1.6vw,32px)]">
          <p className="text-[clamp(12px,.9vw,18px)] font-bold uppercase tracking-[.3em] text-site-accent">
            {x("mapEyebrow")}
          </p>
          <h2 className="text-[clamp(30px,3.3vw,64px)] font-bold leading-[1.1]">{x("mapTitle")}</h2>

          <address className="flex gap-[clamp(14px,1.3vw,26px)] rounded-[clamp(16px,1.4vw,28px)] border border-site-text/10 bg-site-card p-[clamp(18px,2vw,40px)] not-italic">
            <span className="grid size-[clamp(42px,3.4vw,64px)] shrink-0 place-items-center rounded-full bg-site-button text-white">
              <FiMapPin className="size-[45%]" />
            </span>
            <div className="min-w-0 space-y-[clamp(8px,.8vw,16px)]">
              <h3 className="text-[clamp(18px,1.6vw,32px)] font-bold">{f(footer.regionTitle)}</h3>
              <RichContent
                value={address}
                className="text-[clamp(14px,1.1vw,21px)] text-site-muted"
              />
              {rows.map(([Icon, label, href]) => (
                <a
                  key={href}
                  href={href}
                  className="flex items-center gap-2 break-all text-[clamp(14px,1.1vw,21px)] font-semibold transition hover:text-site-accent"
                >
                  <Icon className="shrink-0 text-site-accent" /> {label}
                </a>
              ))}
            </div>
          </address>
        </div>

        <div
          onMouseLeave={() => setActive(false)}
          className="relative h-[clamp(340px,42vw,700px)] overflow-hidden rounded-[clamp(18px,1.6vw,32px)] border border-site-text/10 bg-site-card shadow-2xl"
        >
          <iframe
            title={x("mapTitle")}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${query}&z=15&hl=${lang}&output=embed`}
            className={`absolute inset-0 size-full border-0 dark:[filter:invert(92%)_hue-rotate(180deg)_contrast(.9)] ${active ? "" : "pointer-events-none"}`}
          />
          {!active && (
            <button
              type="button"
              aria-label={x("mapHint")}
              onClick={() => setActive(true)}
              className="absolute inset-0 grid cursor-pointer place-items-end justify-center pb-4 focus-visible:outline-2 focus-visible:outline-site-accent"
            >
              <span className="rounded-full bg-black/70 px-4 py-2 text-[clamp(12px,.9vw,16px)] text-white backdrop-blur">
                {x("mapHint")}
              </span>
            </button>
          )}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${query}`}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute start-3 top-3 z-10 inline-flex items-center gap-2 rounded bg-white px-[clamp(12px,1.1vw,22px)] py-[clamp(8px,.7vw,14px)] text-[clamp(13px,1vw,19px)] font-semibold text-[#1a73e8] shadow-lg transition hover:shadow-xl"
          >
            {x("openMaps")} <FiExternalLink />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── page ───────────────────────── */

export default function ContactPage({ hero, footer }) {
  const { dir } = useSite();
  return (
    <div dir={dir} className="min-h-screen bg-site-bg text-site-text">
      <Navbar />
      <main>
        <Hero src={hero || FALLBACK_HERO} />
        <FormSection />
        <MapSection footer={footer} />
      </main>
    </div>
  );
}
