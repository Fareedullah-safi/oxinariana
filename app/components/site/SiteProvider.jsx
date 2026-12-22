"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  FaFacebookF,
  FaYoutube,
  FaInstagram,
  FaXTwitter,
  FaLinkedinIn,
  FaTiktok,
  FaWhatsapp,
  FaTelegram,
} from "react-icons/fa6";
import { tr, UI } from "@/Lib/admin/sections";
import Cursor from "./Cursor";

/* shared helpers */
export const SOCIAL_ICONS = {
  facebook: FaFacebookF,
  youtube: FaYoutube,
  instagram: FaInstagram,
  x: FaXTwitter,
  linkedin: FaLinkedinIn,
  tiktok: FaTiktok,
  whatsapp: FaWhatsapp,
  telegram: FaTelegram,
};

export const pad = (n) => String(n).padStart(2, "0");

export const isActive = (href, path) =>
  !!href &&
  href.startsWith("/") &&
  (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

/* context */
const Ctx = createContext(null);

export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error("Wrap the page in <SiteProvider site={...}>");
  return v;
}

export default function SiteProvider({ site, children }) {
  const [theme, setTheme] = useState("dark");
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    const th = localStorage.getItem("oxin_theme") || "dark";
    setTheme(th);
    document.documentElement.setAttribute("data-theme", th);

    const saved = localStorage.getItem("oxin_lang");
    if (saved && site.languages?.some((l) => l.code === saved)) setLangState(saved);
  }, [site.languages]);

  const dir = site.languages?.find((l) => l.code === lang)?.dir || "ltr";
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("oxin_theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const setLang = (code) => {
    setLangState(code);
    localStorage.setItem("oxin_lang", code);
  };

  // t("rich or plain text from the admin") and ui("followUs")
  const t = (v) => tr(v, lang);
  const ui = (key) => tr(site.ui?.[key], lang) || UI[key]?.en || "";

  return (
    <Ctx.Provider value={{ site, lang, setLang, dir, theme, toggleTheme, t, ui }}>
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--color-site-bg)] text-[var(--color-site-text)] transition-colors duration-300">
        <Cursor />
        {children}
      </div>
    </Ctx.Provider>
  );
}
