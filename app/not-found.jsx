"use client";

import { ArrowLeft, Home, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const TRANSLATIONS = {
  en: {
    badge: "Page Not Found",
    title: "Lost in the digital void?",
    description:
      "The page you're looking for doesn't exist, was moved, or the URL was typed incorrectly. Let's get you back on track.",
    homeBtn: "Back to Home",
    backBtn: "Go Back",
    helpText: "Need help? Visit our",
    contactLink: "Contact page",
  },
  ps: {
    badge: "پاڼه ونه موندل شوه",
    title: "په ډیجیټل تشه کې ورک شوي یاست؟",
    description:
      "هغه پاڼه چې تاسو یې لټوئ شتون نلري، لیږدول شوې، یا پته ناسمه لیکل شوې ده. راځئ تاسو بیرته سمې لارې ته راولو.",
    homeBtn: "بیرته کور ته",
    backBtn: "شاته لاړ شه",
    helpText: "مرستې ته اړتیا لرئ؟ زموږ",
    contactLink: "د اړیکې پاڼه وګورئ",
  },
  fa: {
    badge: "صفحه یافت نشد",
    title: "در فضای دیجیتال گم شده‌اید؟",
    description:
      "صفحه‌ای که به دنبال آن هستید وجود ندارد، منتقل شده یا آدرس به اشتباه وارد شده است. بیایید شما را به مسیر درست بازگردانیم.",
    homeBtn: "بازگشت به خانه",
    backBtn: "بازگشت",
    helpText: "نیاز به کمک دارید؟ از",
    contactLink: "صفحه تماس دیدن کنید",
  },
};

const GOLD = "#B8935A";
const RTL = ["ps", "fa"];

export default function NotFound() {
  const [lang, setLang] = useState(null); // null until the saved language is read

  useEffect(() => {
    let saved = "en";
    try {
      saved = localStorage.getItem("oxin_lang") || "en";
    } catch {}
    setLang(TRANSLATIONS[saved] ? saved : "en");
  }, []);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const rtl = RTL.includes(lang);

  return (
    <main
      dir={rtl ? "rtl" : "ltr"}
      className="relative flex min-h-svh w-full items-center justify-center overflow-hidden px-4 text-site-text"
    >
      {/* grid (follows the text colour, so it works in Light and Dark) */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:48px_48px]" />

      {/* soft gold glow */}
      <div className="pointer-events-none absolute top-1/4 left-1/4 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B8935A]/20 blur-[100px]" />
      <div className="pointer-events-none absolute right-1/4 bottom-1/4 h-80 w-80 translate-x-1/3 translate-y-1/3 rounded-full bg-[#B8935A]/10 blur-[120px]" />

      <div
        className={`relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center transition-all duration-700 ${
          lang ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >
        {/* badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#B8935A]/30 bg-[#B8935A]/10 px-4 py-1.5 backdrop-blur-md">
          <Sparkles size={14} color={GOLD} />
          <span className="text-xs font-bold tracking-[0.2em] text-[#B8935A] uppercase">
            {t.badge}
          </span>
        </div>

        {/* 404 */}
        <h1
          dir="ltr"
          className="bg-gradient-to-b from-[#B8935A] to-[#B8935A]/10 bg-clip-text text-[7.5rem] leading-none font-black tracking-tighter text-transparent select-none sm:text-[10rem] md:text-[12rem]"
        >
          404
        </h1>

        <h2 className="mt-2 max-w-lg text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
          {t.title}
        </h2>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-site-text/60 sm:text-base">
          {t.description}
        </p>

        {/* buttons */}
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/"
            className="group inline-flex h-12 min-w-[170px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B8935A] px-6 text-sm font-semibold text-[#111] shadow-[0_10px_40px_rgba(184,147,90,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#a98450]"
          >
            <Home size={16} className="transition-transform duration-300 group-hover:scale-110" />
            {t.homeBtn}
          </Link>

          <button
            type="button"
            onClick={() =>
              window.history.length > 1 ? window.history.back() : (window.location.href = "/")
            }
            className="group inline-flex h-12 min-w-[150px] cursor-pointer items-center justify-center gap-2 rounded-full border border-site-text/20 bg-site-text/5 px-6 text-sm font-semibold backdrop-blur-md transition-all duration-300 hover:border-[#B8935A]/60 hover:bg-[#B8935A]/10"
          >
            <ArrowLeft
              size={16}
              className={`transition-transform duration-300 ${
                rtl ? "rotate-180 group-hover:translate-x-0.5" : "group-hover:-translate-x-0.5"
              }`}
            />
            {t.backBtn}
          </button>
        </div>

        {/* help line */}
        <div className="mt-12 flex items-center gap-2 text-xs text-site-text/50 sm:text-sm">
          <Search size={14} className="opacity-60" />
          <span>
            {t.helpText}{" "}
            <Link
              href="/contact"
              className="font-medium text-[#B8935A] underline-offset-4 hover:underline"
            >
              {t.contactLink}
            </Link>
          </span>
        </div>

        <div className="mt-10 h-px w-24 bg-gradient-to-r from-transparent via-[#B8935A]/50 to-transparent" />
      </div>

      {/* corner accents */}
      <div className="pointer-events-none absolute top-6 left-6 h-16 w-16 rounded-tl-2xl border-t border-l border-[#B8935A]/25" />
      <div className="pointer-events-none absolute top-6 right-6 h-16 w-16 rounded-tr-2xl border-t border-r border-[#B8935A]/25" />
      <div className="pointer-events-none absolute bottom-6 left-6 h-16 w-16 rounded-bl-2xl border-b border-l border-[#B8935A]/25" />
      <div className="pointer-events-none absolute right-6 bottom-6 h-16 w-16 rounded-br-2xl border-r border-b border-[#B8935A]/25" />
    </main>
  );
}
