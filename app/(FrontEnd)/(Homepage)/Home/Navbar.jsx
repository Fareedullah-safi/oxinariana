"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiMenu, FiChevronDown, FiArrowUpRight, FiGlobe, FiCheck } from "react-icons/fi";
import { useSite, SOCIAL_ICONS, isActive, pad } from "../../../components/site/SiteProvider";
import { MenuOverlay, SearchOverlay } from "../../../components/site/Overlays";

const round =
  "flex items-center justify-center rounded-full border border-[var(--color-site-surface)] bg-[var(--color-site-card)]/80 text-[var(--color-site-text)] transition-colors cursor-pointer";
const vertical = { writingMode: "vertical-rl", textOrientation: "mixed" };

export default function Navbar() {
  const { site, lang, setLang, theme, toggleTheme, t, ui } = useSite();
  const pathname = usePathname();

  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [drop, setDrop] = useState(-1); // index of the menu item whose dropdown is open
  const langRef = useRef(null);
  const timer = useRef(null);

  const { brand = {}, nav = [], cta, languages = [], socials = [] } = site;
  const current = languages.find((l) => l.code === lang) || languages[0];
  const railSocials = [...socials].reverse();

  /* outside click + Escape */
  useEffect(() => {
    const down = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
    };
    const key = (e) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setSearch(false);
      setDrop(-1);
      setLangOpen(false);
    };
    document.addEventListener("mousedown", down);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      window.removeEventListener("keydown", key);
    };
  }, []);

  /* lock page scroll while an overlay is open */
  useEffect(() => {
    if (!menu && !search) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menu, search]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const openDrop = (i) => {
    clearTimeout(timer.current);
    setDrop(i);
  };
  const closeDrop = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDrop(-1), 180);
  };

  return (
    <>
      {/* ───────── top bar ───────── */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between border-b border-[var(--color-site-surface)]/60 bg-[var(--color-site-bg)]/80 px-3 py-3.5 shadow-sm backdrop-blur-xl transition-colors duration-300 sm:px-5 sm:py-4 lg:px-8 dark:border-[var(--color-site-surface)]/30 dark:bg-[var(--color-site-bg)]/85">
        {/* left: hamburger + brand */}
        <div className="flex items-center gap-3 sm:gap-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setMenu(true)}
            aria-label={ui("menu")}
            className={`${round} h-10 w-10 shadow-xs hover:border-[var(--color-site-accent)]/50 hover:text-[var(--color-site-accent)] sm:h-11 sm:w-11`}
          >
            <FiMenu className="h-5 w-5" />
          </motion.button>

          <Link href="/" className="group flex items-center gap-2.5">
            {brand.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={brand.logo}
                alt={t(brand.name)}
                className="h-9 w-9 rounded-full object-contain sm:h-10 sm:w-10"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--color-site-accent)] bg-black/10 font-brand text-sm font-bold tracking-widest text-[var(--color-site-accent)] shadow-xs transition-transform duration-300 group-hover:rotate-6 sm:h-10 sm:w-10 sm:text-base dark:bg-black/40">
                {brand.emblem}
              </div>
            )}
            <div className="flex flex-col">
              <span className="max-w-[9rem] font-brand text-xs font-bold uppercase leading-tight tracking-[0.2em] text-[var(--color-site-text)] sm:max-w-none sm:text-sm">
                {t(brand.name)}
              </span>
              {t(brand.tagline) && (
                <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-[var(--color-site-accent)] opacity-90">
                  {t(brand.tagline)}
                </span>
              )}
            </div>
          </Link>
        </div>

        {/* center: numbered links (any item with sub-links gets a dropdown) */}
        <nav className="hidden items-center gap-8 lg:flex xl:gap-11">
          {nav.map((item, i) => {
            const subs = item.links || [];
            const active = isActive(item.href, pathname) || drop === i;
            const cls = `flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider transition-colors ${
              active
                ? "font-semibold text-[var(--color-site-accent)]"
                : "text-[var(--color-site-text)]/85 hover:text-[var(--color-site-accent)]"
            }`;
            const label = (
              <>
                <span className="font-mono text-[10px] opacity-60">{pad(i + 1)}</span>
                <span>{t(item.label)}</span>
              </>
            );

            if (!subs.length) {
              return (
                <motion.div key={item.id || i} whileHover={{ y: -1 }}>
                  <Link href={item.href} className={cls}>
                    {label}
                  </Link>
                </motion.div>
              );
            }

            return (
              <div
                key={item.id || i}
                className="relative py-2"
                onMouseEnter={() => openDrop(i)}
                onMouseLeave={closeDrop}
              >
                <Link href={item.href} className={cls}>
                  {label}
                  <FiChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      drop === i ? "rotate-180 text-[var(--color-site-accent)]" : "opacity-60"
                    }`}
                  />
                </Link>

                <AnimatePresence>
                  {drop === i && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="pointer-events-auto absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2.5"
                    >
                      <div className="flex w-[230px] flex-col gap-1 rounded-2xl border border-[var(--color-site-surface)] bg-[var(--color-site-card)]/95 p-2 shadow-2xl backdrop-blur-2xl transition-colors duration-300">
                        {subs.map((s, k) => (
                          <Link
                            key={s.id || k}
                            href={s.href}
                            onClick={() => setDrop(-1)}
                            className={`group/item flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs tracking-wide transition-all hover:translate-x-1 ${
                              isActive(s.href, pathname)
                                ? "bg-[var(--color-site-accent)]/15 font-semibold text-[var(--color-site-accent)]"
                                : "text-[var(--color-site-text)] hover:bg-[var(--color-site-surface)]/60 hover:text-[var(--color-site-accent)]"
                            }`}
                          >
                            <span>{t(s.label)}</span>
                            <FiArrowUpRight className="h-3.5 w-3.5 opacity-40 transition-opacity group-hover/item:opacity-100" />
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* right: language + mobile search + button */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          {languages.length > 1 && (
            <div className="relative" ref={langRef}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setLangOpen(!langOpen)}
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                className={`${round} gap-1.5 px-2.5 py-1.5 font-mono text-xs font-semibold tracking-wider hover:border-[var(--color-site-accent)]/50 sm:px-3`}
              >
                <FiGlobe className="h-3.5 w-3.5 text-[var(--color-site-accent)]" />
                <span>{current?.short}</span>
                <FiChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    langOpen ? "rotate-180 text-[var(--color-site-accent)]" : "opacity-60"
                  }`}
                />
              </motion.button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute end-0 top-full z-50 mt-2 flex w-44 flex-col gap-1 rounded-2xl border border-[var(--color-site-surface)] bg-[var(--color-site-card)]/95 p-1.5 shadow-2xl backdrop-blur-2xl"
                  >
                    {languages.map((l) => {
                      const on = l.code === lang;
                      return (
                        <button
                          key={l.code}
                          onClick={() => {
                            setLang(l.code);
                            setLangOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-start text-xs tracking-wide transition-colors ${
                            on
                              ? "bg-[var(--color-site-accent)]/15 font-semibold text-[var(--color-site-accent)]"
                              : "text-[var(--color-site-text)] hover:bg-[var(--color-site-surface)]/60"
                          }`}
                        >
                          <span className="font-medium">{l.label}</span>
                          {on && <FiCheck className="h-4 w-4 text-[var(--color-site-accent)]" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setSearch(true)}
            aria-label={ui("search")}
            className={`${round} h-9 w-9 shadow-xs hover:text-[var(--color-site-accent)] sm:h-10 sm:w-10 lg:hidden`}
          >
            <FiSearch className="h-4 w-4" />
          </motion.button>

          {t(cta?.label) && (
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.94 }}>
              <Link
                href={cta?.href || "/contact"}
                className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-[var(--color-site-button)] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-md shadow-[var(--color-site-button)]/20 transition-all hover:bg-[var(--color-site-button-hover)] sm:px-6 sm:py-2.5 sm:text-xs"
              >
                {t(cta.label)}
              </Link>
            </motion.div>
          )}
        </div>
      </header>

      {/* ───────── bottom-left search (desktop) ───────── */}
      <div className="fixed bottom-10 left-6 z-30 hidden sm:left-10 lg:block">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setSearch(true)}
          aria-label={ui("search")}
          className={`${round} h-12 w-12 shadow-2xl backdrop-blur-md hover:border-[var(--color-site-accent)]/50 hover:text-[var(--color-site-accent)]`}
        >
          <FiSearch className="h-5 w-5" />
        </motion.button>
      </div>

      {/* ───────── left vertical Light / Dark ───────── */}
      <div className="fixed bottom-28 left-5 z-30 hidden flex-col items-center sm:left-8 lg:flex">
        <div className="flex flex-col items-center rounded-full border border-[var(--color-site-surface)] bg-[var(--color-site-card)]/85 p-1.5 shadow-xl backdrop-blur-md transition-colors duration-300">
          <button
            onClick={toggleTheme}
            title={`${ui("light")} / ${ui("dark")}`}
            className="flex cursor-pointer flex-col items-center gap-2 px-1 py-2"
          >
            <span
              style={vertical}
              className={`font-mono text-[10px] uppercase tracking-widest transition-colors duration-200 ${
                theme === "light"
                  ? "font-bold text-[var(--color-site-accent)]"
                  : "text-[var(--color-site-muted)]"
              }`}
            >
              {ui("light")}
            </span>
            <div className="flex h-8 w-4 flex-col justify-between rounded-full border border-[var(--color-site-surface)] bg-[var(--color-site-bg)] p-0.5">
              <motion.div
                animate={{ y: theme === "dark" ? 14 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="h-2.5 w-2.5 rounded-full bg-[var(--color-site-accent)]"
              />
            </div>
            <span
              style={vertical}
              className={`font-mono text-[10px] uppercase tracking-widest transition-colors duration-200 ${
                theme === "dark"
                  ? "font-bold text-[var(--color-site-accent)]"
                  : "text-[var(--color-site-muted)]"
              }`}
            >
              {ui("dark")}
            </span>
          </button>
        </div>
      </div>

      {/* ───────── right vertical Follow Us ───────── */}
      {railSocials.length > 0 && (
        <div className="fixed bottom-12 right-5 z-30 hidden flex-col items-center gap-4 sm:right-8 sm:flex">
          <div className="flex flex-col items-center gap-3">
            {railSocials.map((s) => {
              const Icon = SOCIAL_ICONS[s.platform];
              if (!Icon) return null;
              return (
                <motion.a
                  key={s.id}
                  whileHover={{ scale: 1.2, x: -2 }}
                  whileTap={{ scale: 0.9 }}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.platform}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-xs text-[var(--color-site-muted)] transition-colors hover:text-[var(--color-site-accent)]"
                >
                  <Icon className="h-3.5 w-3.5" />
                </motion.a>
              );
            })}
          </div>
          <div className="h-10 w-px bg-[var(--color-site-surface)]" />
          <span
            style={vertical}
            className="select-none font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-site-muted)]"
          >
            {ui("followUs")}
          </span>
        </div>
      )}

      {/* ───────── mobile theme button ───────── */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleTheme}
        aria-label={`${ui("light")} / ${ui("dark")}`}
        className="fixed bottom-6 right-6 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-site-surface)] bg-[var(--color-site-card)] text-[var(--color-site-accent)] shadow-2xl lg:hidden"
      >
        <span className="font-mono text-xs font-bold uppercase">
          {theme === "dark" ? "LT" : "DK"}
        </span>
      </motion.button>

      <MenuOverlay open={menu} onClose={() => setMenu(false)} />
      <SearchOverlay
        open={search}
        onClose={() => setSearch(false)}
        placeholder={t(site.searchPlaceholder) || "Search..."}
      />
    </>
  );
}
