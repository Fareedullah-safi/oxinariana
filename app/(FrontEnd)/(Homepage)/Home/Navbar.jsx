"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiArrowLeft,
  FiArrowUpRight,
  FiChevronDown,
  FiGlobe,
  FiCheck,
  FiMoon,
  FiSun,
} from "react-icons/fi";
import {
  FaLinkedinIn,
  FaXTwitter,
  FaInstagram,
  FaYoutube,
  FaFacebookF,
  FaWhatsapp,
} from "react-icons/fa6";
import { useSite, SOCIAL_ICONS, isActive, pad } from "@/app/components/site/SiteProvider";
import { MenuOverlay, SearchOverlay } from "@/app/components/site/Overlays";

/* ───────────── settings ───────────── */

const GLASS = "bg-linear-to-b from-black/45 to-transparent";

const LEFT = "clamp(30px,3.16vw,74px)";
const ARROW = "clamp(18px,1.4vw,30px)";

const vertical = { writingMode: "vertical-rl", textOrientation: "mixed" };
const upward = { ...vertical, transform: "rotate(180deg)" };

const BACK = { en: "Back", ps: "شاته", fa: "بازگشت" };

/* local icons: used when the database has no icon for a platform, or no socials at all */
const LOCAL_ICONS = {
  linkedin: FaLinkedinIn,
  x: FaXTwitter,
  twitter: FaXTwitter,
  instagram: FaInstagram,
  youtube: FaYoutube,
  facebook: FaFacebookF,
  whatsapp: FaWhatsapp,
};

const LOCAL_SOCIALS = ["linkedin", "x", "instagram", "youtube", "facebook"].map((p) => ({
  id: `local-${p}`,
  platform: p,
  url: `https://${p === "x" ? "x.com" : p + ".com"}`,
}));

const ORDER = ["linkedin", "x", "twitter", "instagram", "youtube", "facebook", "whatsapp"];
const rank = (k) => (ORDER.indexOf(k) === -1 ? 99 : ORDER.indexOf(k));

const SIZE = {
  top: {
    "--h": "clamp(44px,3.95vw,84px)",
    "--pad": "clamp(8px,.8vw,18px)",
    "--logo": "clamp(60px,6.8vw,142px)",
    "--name": "clamp(12px,1.25vw,28px)",
    "--tag": "clamp(9px,.8vw,18px)",
    "--fs": "clamp(14px,1.15vw,26px)",
    "--bh": "clamp(36px,2.65vw,58px)",
    "--bp": "clamp(14px,1.25vw,28px)",
  },
  small: {
    "--h": "clamp(40px,3.5vw,76px)",
    "--pad": "clamp(4px,.34vw,9px)",
    "--logo": "clamp(48px,4.4vw,96px)",
    "--name": "clamp(12px,1vw,22px)",
    "--tag": "clamp(9px,.68vw,15px)",
    "--fs": "clamp(14px,.95vw,22px)",
    "--bh": "clamp(34px,2.3vw,50px)",
    "--bp": "clamp(14px,1.05vw,24px)",
  },
};

/* ───────────── component ───────────── */

export default function Navbar() {
  const { site, lang, setLang, theme, toggleTheme, t, ui } = useSite();
  const pathname = usePathname();
  const router = useRouter();

  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [drop, setDrop] = useState(-1);
  const [small, setSmall] = useState(false);
  const [past, setPast] = useState(false);
  const [hidden, setHidden] = useState(false);
  const langRef = useRef(null);
  const timer = useRef(null);

  const { brand = {}, nav = [], cta, languages = [], socials = [] } = site;
  const current = languages.find((l) => l.code === lang) || languages[0];

  const railSocials = (socials.length ? socials : LOCAL_SOCIALS)
    .map((s) => ({ ...s, key: String(s.platform || "").toLowerCase() }))
    .filter((s) => SOCIAL_ICONS[s.platform] || LOCAL_ICONS[s.key])
    .sort((a, b) => rank(a.key) - rank(b.key));

  /* scroll: size, rail colour, hide on down / show on up */
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;

    const run = () => {
      const y = window.scrollY;
      setSmall(y > 40);
      setPast(y > window.innerHeight * 0.8);
      if (Math.abs(y - last) > 8) {
        setHidden(y > last && y > 80);
        last = y;
      }
      ticking = false;
    };
    const on = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(run);
    };

    run();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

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

  const goBack = () => (window.history.length > 1 ? router.back() : router.push("/"));
  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const hide = hidden && !menu && !search && !langOpen && drop < 0;
  const size = small ? SIZE.small : SIZE.top;

  const round = `flex cursor-pointer items-center justify-center rounded-full border transition-all duration-500 ${
    small
      ? "border-site-surface bg-site-card/80 text-site-text"
      : "border-white/20 bg-white/15 text-white backdrop-blur-md"
  }`;

  const rail = past ? "text-site-text" : "text-white";
  const railGlass = past
    ? "bg-site-card/90 text-site-text border border-site-surface"
    : "bg-white/10 text-white";

  return (
    <>
      {/* ───── Top bar ───── */}
      <motion.header
        initial={false}
        animate={{ y: hide ? "-100%" : 0, opacity: hide ? 0 : 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ ...size, paddingBlock: "var(--pad)" }}
        className={`fixed inset-x-0 top-0 z-40 flex items-center justify-between px-[clamp(12px,1.4vw,32px)] transition-[background-color,box-shadow,padding,color] duration-500 ease-out ${
          small ? "bg-site-bg/95 text-site-text shadow-lg backdrop-blur-xl" : `text-white ${GLASS}`
        }`}
      >
        <div className="flex items-center" style={{ gap: "clamp(10px,1.8vw,40px)" }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setMenu(true)}
            aria-label={ui("menu")}
            style={{ width: "var(--h)", height: "var(--h)" }}
            className={`${round} shrink-0 hover:border-site-accent/60`}
          >
            <span className="flex flex-col items-start" style={{ gap: "clamp(4px,.4vw,8px)" }}>
              <span
                className="block h-[2px] rounded bg-current"
                style={{ width: "clamp(18px,1.5vw,32px)" }}
              />
              <span
                className="block h-[2px] rounded bg-current"
                style={{ width: "clamp(13px,1.1vw,24px)" }}
              />
            </span>
          </motion.button>

          {/* brand: logo + name + tagline */}
          <Link href="/" className="flex items-center" style={{ gap: "clamp(8px,.85vw,20px)" }}>
            {brand.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={brand.logo}
                alt={t(brand.name)}
                style={{ width: "var(--logo)", height: "var(--logo)" }}
                className="shrink-0 object-contain transition-all duration-500"
              />
            ) : (
              <span
                style={{ width: "var(--logo)", height: "var(--logo)" }}
                className="flex shrink-0 items-center justify-center font-brand text-lg font-bold tracking-widest text-site-accent transition-all duration-500"
              >
                {brand.emblem || "OA"}
              </span>
            )}

            <span className="flex min-w-0 flex-col" style={{ gap: ".35em" }}>
              <span
                className="max-w-[8rem] font-brand font-bold uppercase leading-[1.15] tracking-[0.18em] transition-[font-size] duration-500 sm:max-w-none"
                style={{ fontSize: "var(--name)" }}
              >
                {t(brand.name)}
              </span>
              {t(brand.tagline) && (
                <span
                  className="font-brand font-semibold uppercase leading-none tracking-[0.42em] text-site-accent transition-[font-size] duration-500"
                  style={{ fontSize: "var(--tag)" }}
                >
                  {t(brand.tagline)}
                </span>
              )}
            </span>
          </Link>
        </div>

        <div className="flex items-center" style={{ gap: "clamp(10px,1.05vw,26px)" }}>
          <nav className="hidden items-center lg:flex" style={{ gap: "clamp(18px,2vw,48px)" }}>
            {nav.map((item, i) => {
              const subs = item.links || [];
              const active = isActive(item.href, pathname);
              const cls = `flex flex-col items-end font-medium leading-none transition-colors duration-500 ${
                active || drop === i
                  ? "text-site-accent"
                  : `${small ? "text-site-text" : "text-white"} hover:text-site-accent`
              }`;
              const label = (
                <>
                  <span className="mb-[.35em] font-semibold" style={{ fontSize: ".55em" }}>
                    {pad(i + 1)}
                  </span>
                  <span>{t(item.label)}</span>
                </>
              );
              const fs = { fontSize: "var(--fs)" };

              if (!subs.length) {
                return (
                  <Link key={item.id || i} href={item.href} className={cls} style={fs}>
                    {label}
                  </Link>
                );
              }

              return (
                <div
                  key={item.id || i}
                  className="relative py-2"
                  onMouseEnter={() => openDrop(i)}
                  onMouseLeave={closeDrop}
                >
                  <Link href={item.href} className={cls} style={fs}>
                    {label}
                  </Link>

                  <AnimatePresence>
                    {drop === i && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2.5"
                      >
                        <div className="flex w-[230px] flex-col gap-1 rounded-2xl border border-site-surface bg-site-card/95 p-2 text-site-text shadow-2xl backdrop-blur-2xl">
                          {subs.map((s, k) => (
                            <Link
                              key={s.id || k}
                              href={s.href}
                              onClick={() => setDrop(-1)}
                              className={`group/item flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs tracking-wide transition-all hover:translate-x-1 ${
                                isActive(s.href, pathname)
                                  ? "bg-site-accent/15 font-semibold text-site-accent"
                                  : "hover:bg-site-surface/60 hover:text-site-accent"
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

          {languages.length > 1 && (
            <div className="relative" ref={langRef}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setLangOpen(!langOpen)}
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                className={`${round} gap-1.5 px-2.5 py-1.5 font-mono text-xs font-semibold tracking-wider hover:border-site-accent/60 sm:px-3`}
              >
                <FiGlobe className="h-3.5 w-3.5 text-site-accent" />
                <span>{current?.short}</span>
                <FiChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    langOpen ? "rotate-180 text-site-accent" : "opacity-60"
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
                    className="absolute end-0 top-full z-50 mt-2 flex w-44 flex-col gap-1 rounded-2xl border border-site-surface bg-site-card/95 p-1.5 text-site-text shadow-2xl backdrop-blur-2xl"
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
                              ? "bg-site-accent/15 font-semibold text-site-accent"
                              : "hover:bg-site-surface/60"
                          }`}
                        >
                          <span className="font-medium">{l.label}</span>
                          {on && <FiCheck className="h-4 w-4 text-site-accent" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* search: mobile only */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setSearch(true)}
            aria-label={ui("search")}
            className={`${round} h-9 w-9 sm:h-10 sm:w-10 lg:hidden`}
          >
            <FiSearch className="h-4 w-4" />
          </motion.button>

          {t(cta?.label) && (
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.94 }}>
              <Link
                href={cta?.href || "/contact"}
                className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[6px] bg-site-button font-semibold text-white transition-all duration-500 hover:bg-site-button-hover"
                style={{ height: "var(--bh)", paddingInline: "var(--bp)", fontSize: "var(--fs)" }}
              >
                {t(cta.label)}
              </Link>
            </motion.div>
          )}
        </div>
      </motion.header>

      {/* ───── Left rail: back arrow (every page except home) ───── */}
      {pathname !== "/" && (
        <div
          className="fixed z-30 hidden lg:block"
          style={{
            left: `calc(${LEFT} - ${ARROW} / 2)`,
            top: "18.7%",
            transform: "translateY(-50%)",
          }}
        >
          <button
            onClick={goBack}
            aria-label={t(BACK)}
            className={`group relative flex cursor-pointer items-center transition-colors duration-500 hover:text-site-accent ${rail}`}
          >
            <FiArrowLeft
              className="transition-transform duration-300 group-hover:-translate-x-1"
              style={{ width: ARROW, height: ARROW }}
            />
            <span
              className="absolute left-full ms-2 whitespace-nowrap font-medium opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ fontSize: "clamp(13px,1vw,22px)" }}
            >
              {t(BACK)}
            </span>
          </button>
        </div>
      )}

      {/* ───── Left rail: Dark / Light ───── */}
      <div
        className="fixed z-30 hidden lg:block"
        style={{ left: LEFT, top: "29.5%", transform: "translateX(-50%)" }}
      >
        <div
          className={`flex flex-col items-center rounded-full p-[2px] backdrop-blur-md transition-colors duration-500 ${
            past ? "bg-site-surface/40" : "bg-white/20"
          }`}
        >
          {["dark", "light"].map((m) => {
            const on = theme === m;
            const Icon = m === "dark" ? FiMoon : FiSun;
            return (
              <button
                key={m}
                onClick={() => !on && toggleTheme()}
                aria-pressed={on}
                aria-label={ui(m)}
                style={{ width: "clamp(34px,2.2vw,46px)" }}
                className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-full py-2.5 transition-all duration-300 ${
                  on
                    ? "bg-neutral-700/90 text-white shadow-lg"
                    : `${past ? "text-site-text/55" : "text-white/70"} hover:text-site-accent`
                }`}
              >
                {on && (
                  <Icon
                    style={{ width: "clamp(14px,1.05vw,24px)", height: "clamp(14px,1.05vw,24px)" }}
                  />
                )}
                <span
                  className="font-semibold"
                  style={{ ...upward, fontSize: "clamp(13px,1vw,22px)" }}
                >
                  {ui(m)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ───── Left rail: Scroll to top ───── */}
      <div
        className={`fixed z-30 hidden flex-col items-center [@media(min-height:640px)]:lg:flex ${rail} transition-opacity duration-500 ${
          small ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        style={{
          left: LEFT,
          top: "48.1%",
          transform: "translateX(-50%)",
          gap: "clamp(12px,1.05vw,24px)",
        }}
      >
        <button
          onClick={toTop}
          aria-label={ui("scrollToTop")}
          className="cursor-pointer font-semibold transition-colors hover:text-site-accent"
          style={{ ...upward, fontSize: "clamp(13px,1.05vw,24px)" }}
        >
          {ui("scrollToTop")}
        </button>
        <span className="block w-px bg-current" style={{ height: "clamp(40px,3.8vw,84px)" }} />
      </div>

      {/* ───── Left rail: round search (desktop) ───── */}
      <div
        className="fixed z-30 hidden lg:block"
        style={{ left: LEFT, bottom: "clamp(24px,2.2vw,50px)", transform: "translateX(-50%)" }}
      >
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setSearch(true)}
          aria-label={ui("search")}
          style={{ width: "clamp(44px,3.5vw,76px)", height: "clamp(44px,3.5vw,76px)" }}
          className={`flex cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-colors duration-500 hover:text-site-accent ${railGlass}`}
        >
          <FiSearch style={{ width: "clamp(18px,1.3vw,28px)", height: "clamp(18px,1.3vw,28px)" }} />
        </motion.button>
      </div>

      {/* ───── Right rail: socials + Follow Us ───── */}
      {railSocials.length > 0 && (
        <div
          className={`fixed z-30 hidden flex-col items-center transition-colors duration-500 sm:flex ${rail}`}
          style={{
            right: "clamp(24px,3.1vw,74px)",
            top: "50%",
            transform: "translate(50%,-50%)",
            gap: "clamp(14px,1.3vw,30px)",
          }}
        >
          {railSocials.map((s) => {
            const Icon = SOCIAL_ICONS[s.platform] || LOCAL_ICONS[s.key];
            return (
              <motion.a
                key={s.id || s.key}
                whileHover={{ scale: 1.2, x: -2 }}
                whileTap={{ scale: 0.9 }}
                href={s.url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.platform}
                className="transition-colors hover:text-site-accent"
              >
                <Icon
                  style={{ width: "clamp(16px,1.05vw,24px)", height: "clamp(16px,1.05vw,24px)" }}
                />
              </motion.a>
            );
          })}

          <span
            className="block w-px bg-current opacity-70"
            style={{ height: "clamp(14px,1vw,24px)" }}
          />
          <span
            className="select-none font-medium opacity-90"
            style={{ ...upward, fontSize: "clamp(13px,1.05vw,24px)" }}
          >
            {ui("followUs")}
          </span>
        </div>
      )}

      {/* ───── Mobile theme button ───── */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleTheme}
        aria-label={`${ui("light")} / ${ui("dark")}`}
        className="fixed bottom-6 right-6 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-site-surface bg-site-card text-site-accent shadow-2xl lg:hidden"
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
