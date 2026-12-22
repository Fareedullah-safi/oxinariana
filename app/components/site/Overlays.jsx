"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiPlus, FiMinus, FiArrowUpRight, FiSearch } from "react-icons/fi";
import RichContent from "@/app/components/RichContent";
import { useSite, SOCIAL_ICONS, isActive, pad } from "./SiteProvider";

const closeBtn =
  "flex h-9 w-9 cursor-pointer items-center justify-center text-white transition-colors hover:text-[var(--color-site-accent)]";

/* ═════════════ hamburger menu ═════════════ */
function MenuPanel({ onClose }) {
  const { site, t, ui } = useSite();
  const pathname = usePathname();
  const nav = site.nav || [];
  const { contact = {}, footer = {}, socials = [] } = site;

  const [open, setOpen] = useState(-1); // which item is expanded
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const hold = () => clearTimeout(timer.current);
  const show = (i) => {
    hold();
    setOpen(i);
  };
  const hideSoon = () => {
    hold();
    timer.current = setTimeout(() => setOpen(-1), 160);
  };
  // hover works for a mouse only, so taps on phones still use + / –
  const mouse = (fn) => (e) => e.pointerType === "mouse" && fn();

  const subs = nav[open]?.links || [];
  const phoneHref = contact.phone ? `tel:${contact.phone.replace(/[^\d+]/g, "")}` : "";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={ui("menu")}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0e0f11] px-5 py-6 text-white sm:px-10 sm:py-8 lg:px-14"
    >
      <div className="flex items-center">
        <motion.button
          whileHover={{ scale: 1.12, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClose}
          aria-label={ui("close")}
          className={closeBtn}
        >
          <FiX className="h-6 w-6" />
        </motion.button>
      </div>

      <div className="flex flex-1 flex-col gap-8 py-8 sm:py-10 lg:flex-row lg:items-center lg:gap-24">
        {/* links */}
        <nav className="flex w-full max-w-sm flex-col gap-4 sm:gap-5">
          {nav.map((item, i) => {
            const list = item.links || [];
            const has = list.length > 0;
            const expanded = open === i;
            const on = isActive(item.href, pathname) || expanded;
            return (
              <div
                key={item.id || i}
                className="flex flex-col"
                onPointerEnter={mouse(() => (has ? show(i) : hideSoon()))}
              >
                <div className="flex items-center justify-between">
                  <motion.div whileHover={{ x: 5 }} transition={{ duration: 0.15 }}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-baseline gap-2.5 text-xl font-bold tracking-tight transition-colors sm:text-2xl ${
                        on
                          ? "text-[var(--color-site-accent)]"
                          : "text-white hover:text-[var(--color-site-accent)]"
                      }`}
                    >
                      <span className="text-sm font-semibold tabular-nums text-white/35">
                        {pad(i + 1)}
                      </span>
                      <span>{t(item.label)}</span>
                    </Link>
                  </motion.div>

                  {has && (
                    <motion.button
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.88 }}
                      onClick={() => setOpen(expanded ? -1 : i)}
                      aria-expanded={expanded}
                      aria-label={t(item.label)}
                      className="cursor-pointer p-1.5 text-white/70 transition-colors hover:text-[var(--color-site-accent)]"
                    >
                      {expanded ? (
                        <FiMinus className="h-5 w-5 text-[var(--color-site-accent)]" />
                      ) : (
                        <FiPlus className="h-5 w-5" />
                      )}
                    </motion.button>
                  )}
                </div>

                {/* phone / tablet accordion */}
                <AnimatePresence initial={false}>
                  {has && expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="overflow-hidden lg:hidden"
                    >
                      <div className="flex flex-col gap-2.5 pb-1 ps-9 pt-3">
                        {list.map((s, k) => (
                          <Link
                            key={s.id || k}
                            href={s.href}
                            onClick={onClose}
                            className={`text-start text-sm transition-colors ${
                              isActive(s.href, pathname)
                                ? "font-semibold text-[var(--color-site-accent)]"
                                : "text-white/60 hover:text-white"
                            }`}
                          >
                            {t(s.label)}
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

        {/* desktop panel: sub-links of the hovered item */}
        <div className="hidden min-h-[210px] flex-1 lg:block">
          <AnimatePresence>
            {subs.length > 0 && (
              <motion.div
                key={open}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                onPointerEnter={mouse(hold)}
                onPointerLeave={mouse(hideSoon)}
                className="max-w-xl will-change-transform"
              >
                <span className="mb-4 block font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-site-accent)]">
                  {pad(open + 1)} / {t(nav[open].label)}
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {subs.map((s, k) => (
                    <motion.div
                      key={s.id || k}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: k * 0.03, duration: 0.18 }}
                      whileHover={{ y: -2 }}
                    >
                      <Link
                        href={s.href}
                        onClick={onClose}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-start text-sm font-medium transition-colors ${
                          isActive(s.href, pathname)
                            ? "border-[var(--color-site-accent)] text-[var(--color-site-accent)]"
                            : "border-white/10 bg-white/[0.03] text-white hover:border-[var(--color-site-accent)]/60 hover:text-[var(--color-site-accent)]"
                        }`}
                      >
                        <span>{t(s.label)}</span>
                        <FiArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* contact + socials — read from the Footer tab */}
      <div className="flex flex-col gap-6 border-t border-white/5 pt-6 lg:flex-row lg:items-end lg:gap-24">
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-14">
          {t(contact.address) && (
            <div>
              <p className="mb-1.5 text-sm font-bold text-white">{ui("getInTouch")}</p>
              <RichContent
                value={t(contact.address)}
                className="text-xs leading-relaxed text-white/55 sm:text-[13px] [&_strong]:font-semibold [&_strong]:text-white/80"
              />
            </div>
          )}
          {(contact.email || contact.phone) && (
            <div>
              <p className="mb-1.5 text-sm font-bold text-white">{t(footer.inquiriesTitle)}</p>
              <p className="text-xs leading-relaxed text-white/55 sm:text-[13px]">
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="transition-colors hover:text-[var(--color-site-accent)]"
                  >
                    {contact.email}
                  </a>
                )}
                {contact.email && contact.phone && <br />}
                {contact.phone && (
                  <a
                    href={phoneHref}
                    dir="ltr"
                    className="inline-block transition-colors hover:text-[var(--color-site-accent)]"
                  >
                    {contact.phone}
                  </a>
                )}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-5 text-white/75 lg:pb-1">
          {socials.map((s) => {
            const Icon = SOCIAL_ICONS[s.platform];
            if (!Icon) return null;
            return (
              <motion.a
                key={s.id}
                whileHover={{ y: -2, scale: 1.12 }}
                whileTap={{ scale: 0.9 }}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.platform}
                className="transition-colors hover:text-[var(--color-site-accent)]"
              >
                <Icon className="h-3.5 w-3.5" />
              </motion.a>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export function MenuOverlay({ open, onClose }) {
  return <AnimatePresence>{open && <MenuPanel key="menu" onClose={onClose} />}</AnimatePresence>;
}

/* ═════════════ search ═════════════ */
function SearchPanel({ onClose, placeholder }) {
  const { ui } = useSite();
  const [q, setQ] = useState("");

  const submit = (e) => {
    e.preventDefault();
    // TODO: connect to the search page / API
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={ui("search")}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0e0f11]/95 px-5 py-6 backdrop-blur-md sm:px-10 sm:py-8 lg:px-14"
    >
      <motion.button
        whileHover={{ scale: 1.12, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
        onClick={onClose}
        aria-label={ui("close")}
        className={closeBtn}
      >
        <FiX className="h-6 w-6" />
      </motion.button>

      <motion.form
        onSubmit={submit}
        role="search"
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -10, opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="mx-auto mt-10 w-full max-w-sm sm:mt-14 sm:max-w-md"
      >
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-4 py-2.5 transition-colors focus-within:border-[var(--color-site-accent)]/60">
          <input
            type="text"
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            aria-label={ui("search")}
            className="w-full bg-transparent font-sans text-sm text-white outline-none placeholder-white/45"
          />
          <motion.button
            type="submit"
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.88 }}
            aria-label={ui("search")}
            className="flex-shrink-0 cursor-pointer text-white/70 transition-colors hover:text-[var(--color-site-accent)]"
          >
            <FiSearch className="h-4 w-4" />
          </motion.button>
        </div>
      </motion.form>
    </motion.div>
  );
}

export function SearchOverlay({ open, onClose, placeholder }) {
  return (
    <AnimatePresence>
      {open && <SearchPanel key="search" onClose={onClose} placeholder={placeholder} />}
    </AnimatePresence>
  );
}
