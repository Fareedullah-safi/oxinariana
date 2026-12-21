"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import {
  FiSearch,
  FiX,
  FiMenu,
  FiPlus,
  FiMinus,
  FiChevronDown,
  FiArrowUpRight,
  FiGlobe,
  FiCheck,
} from "react-icons/fi";
import { FaLinkedinIn, FaXTwitter, FaInstagram, FaYoutube, FaFacebookF } from "react-icons/fa6";

const LOCAL_VIDEO_SRC = "/videos/home-hero.mp4";

const navLinks = [
  { id: "01", title: "Home", href: "#home" },
  { id: "02", title: "Our Businesses", href: "#businesses", hasSubmenu: true },
  { id: "03", title: "Blog", href: "#blog" },
  { id: "04", title: "About", href: "#about" },
  { id: "05", title: "Contact", href: "#contact" },
];

const businessCategories = [
  "Construction",
  "Agriculture",
  "Medical",
  "Education",
  "Real Estate",
  "KB Investments",
];

const languages = [
  { code: "en", label: "English", native: "English", short: "EN" },
  { code: "ps", label: "Pashto", native: "پښتو", short: "PS" },
  { code: "fa", label: "Dari", native: "دری", short: "FA" },
];

const socialLinks = [
  { name: "LinkedIn", icon: FaLinkedinIn, href: "https://linkedin.com" },
  { name: "X", icon: FaXTwitter, href: "https://x.com" },
  { name: "Instagram", icon: FaInstagram, href: "https://instagram.com" },
  { name: "YouTube", icon: FaYoutube, href: "https://youtube.com" },
  { name: "Facebook", icon: FaFacebookF, href: "https://facebook.com" },
];

// Footer order inside hamburger menu: Facebook, YouTube, Instagram, X, LinkedIn
const menuSocials = [...socialLinks].reverse();

export default function HomePage() {
  const [theme, setTheme] = useState("dark");

  // Overlay States
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeNav, setActiveNav] = useState("01");
  const [selectedBusiness, setSelectedBusiness] = useState("Agriculture");

  // Hamburger: Our Businesses (hover on desktop, +/- toggle everywhere)
  const [menuBusinessesOpen, setMenuBusinessesOpen] = useState(false);
  const menuHoverTimeoutRef = useRef(null);

  // Language Dropdown
  const [currentLang, setCurrentLang] = useState("en");
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);

  // Desktop navbar dropdown (debounced grace area)
  const [desktopBusinessHover, setDesktopBusinessHover] = useState(false);
  const hoverTimeoutRef = useRef(null);

  // GPU Cursor
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const [cursorHovered, setCursorHovered] = useState(false);

  const ballX = useSpring(rawX, { damping: 45, stiffness: 1000, mass: 0.05 });
  const ballY = useSpring(rawY, { damping: 45, stiffness: 1000, mass: 0.05 });
  const ringX = useSpring(rawX, { damping: 24, stiffness: 240, mass: 0.35 });
  const ringY = useSpring(rawY, { damping: 24, stiffness: 240, mass: 0.35 });

  useEffect(() => {
    const savedTheme = localStorage.getItem("oxin_theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    const savedLang = localStorage.getItem("oxin_lang") || "en";
    setCurrentLang(savedLang);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("oxin_theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const handleSelectLang = (code) => {
    setCurrentLang(code);
    localStorage.setItem("oxin_lang", code);
    setLangOpen(false);
  };

  // Close lang dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ESC closes overlays
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsMenuOpen(false);
        setDesktopBusinessHover(false);
        setLangOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Lock page scroll while an overlay is open
  useEffect(() => {
    const locked = isMenuOpen || isSearchOpen;
    const prev = document.body.style.overflow;
    if (locked) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMenuOpen, isSearchOpen]);

  // Reset menu submenu when menu opens / search text when search closes
  useEffect(() => {
    if (isMenuOpen) setMenuBusinessesOpen(false);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isSearchOpen) setSearchQuery("");
  }, [isSearchOpen]);

  // Cursor follower (no React re-render)
  useEffect(() => {
    const handleMouseMove = (e) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [rawX, rawY]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      if (menuHoverTimeoutRef.current) clearTimeout(menuHoverTimeoutRef.current);
    };
  }, []);

  // Navbar dropdown hover logic
  const handleMouseEnterBusiness = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setDesktopBusinessHover(true);
  };

  const handleMouseLeaveBusiness = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setDesktopBusinessHover(false);
    }, 180);
  };

  // Hamburger hover logic (mouse only, so taps on touch devices still use +/-)
  const openMenuBusinesses = useCallback(() => {
    if (menuHoverTimeoutRef.current) clearTimeout(menuHoverTimeoutRef.current);
    setMenuBusinessesOpen(true);
  }, []);

  const closeMenuBusinessesSoon = useCallback(() => {
    if (menuHoverTimeoutRef.current) clearTimeout(menuHoverTimeoutRef.current);
    menuHoverTimeoutRef.current = setTimeout(() => {
      setMenuBusinessesOpen(false);
    }, 160);
  }, []);

  const cancelMenuClose = useCallback(() => {
    if (menuHoverTimeoutRef.current) clearTimeout(menuHoverTimeoutRef.current);
  }, []);

  const handleSelectBusiness = (cat) => {
    setSelectedBusiness(cat);
    setActiveNav("02");
    setIsMenuOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    // TODO: connect to your search route / API
  };

  const activeLangObj = languages.find((l) => l.code === currentLang) || languages[0];

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--color-site-bg)] text-[var(--color-site-text)] select-none transition-colors duration-300">
      {/* ========================================================= */}
      {/* 1. LUXURY CUSTOM CURSOR (DESKTOP ONLY)                    */}
      {/* ========================================================= */}
      <div className="pointer-events-none fixed inset-0 z-[9999] hidden lg:block overflow-hidden">
        <motion.div
          style={{ x: ballX, y: ballY, translateX: "-50%", translateY: "-50%" }}
          className="w-1.5 h-1.5 rounded-full bg-[var(--color-site-accent)] will-change-transform shadow-[0_0_8px_var(--color-site-accent)]"
        />
        <motion.div
          style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
          animate={{
            scale: cursorHovered ? 1.6 : 1,
            opacity: cursorHovered ? 0.9 : 0.45,
            borderColor: cursorHovered ? "var(--color-site-accent)" : "rgba(180, 150, 100, 0.45)",
          }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="w-8 h-8 rounded-full border border-[var(--color-site-accent)] will-change-transform"
        />
      </div>

      {/* ========================================================= */}
      {/* 2. BACKGROUND VIDEO                                       */}
      {/* ========================================================= */}
      <div className="fixed inset-0 z-0 w-full h-full overflow-hidden pointer-events-none select-none">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="w-full h-full object-cover scale-105 will-change-transform filter brightness-[0.92] dark:brightness-[0.82] contrast-[1.03]"
        >
          <source src={LOCAL_VIDEO_SRC} type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/35 dark:from-[#111214]/85 dark:via-black/20 dark:to-[#111214]/75 pointer-events-none transition-all duration-300" />
      </div>

      {/* ========================================================= */}
      {/* 3. TOP NAVBAR (REDUCED SIDE PADDING ONLY)                 */}
      {/* ========================================================= */}
      <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-5 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between bg-[var(--color-site-bg)]/80 dark:bg-[var(--color-site-bg)]/85 backdrop-blur-xl border-b border-[var(--color-site-surface)]/60 dark:border-[var(--color-site-surface)]/30 transition-colors duration-300 shadow-sm">
        {/* Left: Hamburger & Brand Emblem */}
        <div className="flex items-center gap-3 sm:gap-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setIsMenuOpen(true)}
            onMouseEnter={() => setCursorHovered(true)}
            onMouseLeave={() => setCursorHovered(false)}
            aria-label="Open Menu"
            className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[var(--color-site-surface)] bg-[var(--color-site-card)]/80 text-[var(--color-site-text)] hover:text-[var(--color-site-accent)] hover:border-[var(--color-site-accent)]/50 transition-colors cursor-pointer shadow-xs"
          >
            <FiMenu className="w-5 h-5" />
          </motion.button>

          <Link
            href="/"
            onMouseEnter={() => setCursorHovered(true)}
            onMouseLeave={() => setCursorHovered(false)}
            className="flex items-center gap-2.5 text-decoration-none group"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[var(--color-site-accent)] flex items-center justify-center bg-black/10 dark:bg-black/40 text-[var(--color-site-accent)] font-brand font-bold text-sm sm:text-base tracking-widest shadow-xs transition-transform duration-300 group-hover:rotate-6">
              FS
            </div>
            <div className="flex flex-col">
              <span className="font-brand tracking-[0.2em] text-xs sm:text-sm font-bold uppercase text-[var(--color-site-text)] leading-tight">
                Oxin Ariana
              </span>
              <span className="text-[9px] tracking-[0.3em] uppercase text-[var(--color-site-accent)] opacity-90 font-mono">
                Group
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8 xl:gap-11">
          {navLinks.map((link) => {
            if (link.hasSubmenu) {
              return (
                <div
                  key={link.id}
                  className="relative py-2"
                  onMouseEnter={handleMouseEnterBusiness}
                  onMouseLeave={handleMouseLeaveBusiness}
                >
                  <motion.button
                    whileHover={{ y: -1 }}
                    onClick={() => setActiveNav(link.id)}
                    onMouseEnter={() => setCursorHovered(true)}
                    onMouseLeave={() => setCursorHovered(false)}
                    className={`flex items-center gap-1.5 text-xs tracking-wider uppercase font-medium transition-colors cursor-pointer ${
                      activeNav === link.id || desktopBusinessHover
                        ? "text-[var(--color-site-accent)] font-semibold"
                        : "text-[var(--color-site-text)]/85 hover:text-[var(--color-site-accent)]"
                    }`}
                  >
                    <span className="text-[10px] opacity-60 font-mono">{link.id}</span>
                    <span>{link.title}</span>
                    <FiChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        desktopBusinessHover
                          ? "rotate-180 text-[var(--color-site-accent)]"
                          : "opacity-60"
                      }`}
                    />
                  </motion.button>

                  <AnimatePresence>
                    {desktopBusinessHover && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        onMouseEnter={handleMouseEnterBusiness}
                        onMouseLeave={handleMouseLeaveBusiness}
                        className="absolute top-full left-1/2 -translate-x-1/2 pt-2.5 z-50 pointer-events-auto"
                      >
                        <div className="w-[230px] rounded-2xl bg-[var(--color-site-card)]/95 backdrop-blur-2xl border border-[var(--color-site-surface)] shadow-2xl p-2 flex flex-col gap-1 transition-colors duration-300">
                          {businessCategories.map((item) => {
                            const isSelected = selectedBusiness === item;
                            return (
                              <motion.button
                                key={item}
                                whileHover={{ x: 4 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => {
                                  setSelectedBusiness(item);
                                  setActiveNav("02");
                                  setDesktopBusinessHover(false);
                                }}
                                onMouseEnter={() => setCursorHovered(true)}
                                onMouseLeave={() => setCursorHovered(false)}
                                className={`group/item w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs tracking-wide transition-all cursor-pointer ${
                                  isSelected
                                    ? "bg-[var(--color-site-accent)]/15 text-[var(--color-site-accent)] font-semibold shadow-xs"
                                    : "text-[var(--color-site-text)] hover:text-[var(--color-site-accent)] hover:bg-[var(--color-site-surface)]/60"
                                }`}
                              >
                                <span>{item}</span>
                                <FiArrowUpRight
                                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                                    isSelected
                                      ? "text-[var(--color-site-accent)] opacity-100"
                                      : "opacity-40 group-hover/item:opacity-100 group-hover/item:translate-x-0.5"
                                  }`}
                                />
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <motion.div key={link.id} whileHover={{ y: -1 }}>
                <Link
                  href={link.href}
                  onClick={() => setActiveNav(link.id)}
                  onMouseEnter={() => setCursorHovered(true)}
                  onMouseLeave={() => setCursorHovered(false)}
                  className={`flex items-center gap-1.5 text-xs tracking-wider uppercase font-medium transition-colors ${
                    activeNav === link.id
                      ? "text-[var(--color-site-accent)] font-semibold"
                      : "text-[var(--color-site-text)]/85 hover:text-[var(--color-site-accent)]"
                  }`}
                >
                  <span className="text-[10px] opacity-60 font-mono">{link.id}</span>
                  <span>{link.title}</span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Right Section: Language + Mobile Search + Let's talk */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="relative" ref={langRef}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setLangOpen(!langOpen)}
              onMouseEnter={() => setCursorHovered(true)}
              onMouseLeave={() => setCursorHovered(false)}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-[var(--color-site-surface)] bg-[var(--color-site-card)]/80 text-[var(--color-site-text)] text-xs font-mono font-semibold tracking-wider hover:border-[var(--color-site-accent)]/50 transition-colors cursor-pointer"
            >
              <FiGlobe className="w-3.5 h-3.5 text-[var(--color-site-accent)]" />
              <span>{activeLangObj.short}</span>
              <FiChevronDown
                className={`w-3 h-3 transition-transform duration-200 ${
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
                  className="absolute top-full right-0 mt-2 w-44 rounded-2xl bg-[var(--color-site-card)]/95 backdrop-blur-2xl border border-[var(--color-site-surface)] shadow-2xl p-1.5 z-50 flex flex-col gap-1"
                >
                  {languages.map((lang) => {
                    const isSelected = currentLang === lang.code;
                    return (
                      <motion.button
                        key={lang.code}
                        whileHover={{ x: 3 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSelectLang(lang.code)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left tracking-wide transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[var(--color-site-accent)]/15 text-[var(--color-site-accent)] font-semibold"
                            : "text-[var(--color-site-text)] hover:bg-[var(--color-site-surface)]/60"
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{lang.label}</span>
                          <span className="text-[10px] opacity-60 font-mono">{lang.native}</span>
                        </div>
                        {isSelected && (
                          <FiCheck className="w-4 h-4 text-[var(--color-site-accent)]" />
                        )}
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search"
            className="lg:hidden flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[var(--color-site-surface)] bg-[var(--color-site-card)]/80 text-[var(--color-site-text)] hover:text-[var(--color-site-accent)] transition-colors cursor-pointer shadow-xs"
          >
            <FiSearch className="w-4 h-4" />
          </motion.button>

          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.94 }}>
            <Link
              href="#contact"
              onMouseEnter={() => setCursorHovered(true)}
              onMouseLeave={() => setCursorHovered(false)}
              className="inline-flex items-center justify-center px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-[var(--color-site-button)] hover:bg-[var(--color-site-button-hover)] text-white shadow-md shadow-[var(--color-site-button)]/20 transition-all cursor-pointer whitespace-nowrap"
            >
              Let's talk
            </Link>
          </motion.div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 4. BOTTOM-LEFT FLOATING SEARCH BUTTON (DESKTOP)           */}
      {/* ========================================================= */}
      <div className="fixed left-6 sm:left-10 bottom-10 z-30 hidden lg:block">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setIsSearchOpen(true)}
          onMouseEnter={() => setCursorHovered(true)}
          onMouseLeave={() => setCursorHovered(false)}
          aria-label="Open Search"
          className="flex items-center justify-center w-12 h-12 rounded-full border border-[var(--color-site-surface)] bg-[var(--color-site-card)]/80 backdrop-blur-md text-[var(--color-site-text)] hover:text-[var(--color-site-accent)] hover:border-[var(--color-site-accent)]/50 shadow-2xl transition-colors cursor-pointer"
        >
          <FiSearch className="w-5 h-5" />
        </motion.button>
      </div>

      {/* ========================================================= */}
      {/* 5. LEFT VERTICAL LIGHT / DARK TOGGLE                      */}
      {/* ========================================================= */}
      <div className="fixed left-5 sm:left-8 bottom-28 z-30 hidden lg:flex flex-col items-center">
        <div className="flex flex-col items-center bg-[var(--color-site-card)]/85 backdrop-blur-md border border-[var(--color-site-surface)] rounded-full p-1.5 shadow-xl transition-colors duration-300">
          <button
            onClick={toggleTheme}
            onMouseEnter={() => setCursorHovered(true)}
            onMouseLeave={() => setCursorHovered(false)}
            title="Toggle Light / Dark mode"
            className="flex flex-col items-center gap-2 cursor-pointer py-2 px-1"
          >
            <span
              className={`text-[10px] font-mono tracking-widest uppercase transition-colors duration-200 ${
                theme === "light"
                  ? "text-[var(--color-site-accent)] font-bold"
                  : "text-[var(--color-site-muted)]"
              }`}
              style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
            >
              Light
            </span>
            <div className="w-4 h-8 rounded-full border border-[var(--color-site-surface)] flex flex-col justify-between p-0.5 bg-[var(--color-site-bg)]">
              <motion.div
                animate={{ y: theme === "dark" ? 14 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="w-2.5 h-2.5 rounded-full bg-[var(--color-site-accent)]"
              />
            </div>
            <span
              className={`text-[10px] font-mono tracking-widest uppercase transition-colors duration-200 ${
                theme === "dark"
                  ? "text-[var(--color-site-accent)] font-bold"
                  : "text-[var(--color-site-muted)]"
              }`}
              style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
            >
              Dark
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 6. RIGHT VERTICAL SOCIALS ("FOLLOW US")                   */}
      {/* ========================================================= */}
      <div className="fixed right-5 sm:right-8 bottom-12 z-30 hidden sm:flex flex-col items-center gap-4">
        <div className="flex flex-col items-center gap-3">
          {socialLinks.map((item) => {
            const Icon = item.icon;
            return (
              <motion.a
                key={item.name}
                whileHover={{ scale: 1.2, x: -2 }}
                whileTap={{ scale: 0.9 }}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                aria-label={item.name}
                onMouseEnter={() => setCursorHovered(true)}
                onMouseLeave={() => setCursorHovered(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-site-muted)] hover:text-[var(--color-site-accent)] transition-colors text-xs"
              >
                <Icon className="w-3.5 h-3.5" />
              </motion.a>
            );
          })}
        </div>

        <div className="w-px h-10 bg-[var(--color-site-surface)]" />

        <span
          className="text-[10px] font-mono tracking-[0.25em] uppercase text-[var(--color-site-muted)] select-none"
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          Follow Us
        </span>
      </div>

      {/* ========================================================= */}
      {/* 7. MOBILE FAB THEME TOGGLE                                */}
      {/* ========================================================= */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleTheme}
        className="lg:hidden fixed bottom-6 right-6 z-30 w-11 h-11 rounded-full bg-[var(--color-site-card)] border border-[var(--color-site-surface)] flex items-center justify-center text-[var(--color-site-accent)] shadow-2xl"
        aria-label="Switch Theme"
      >
        <span className="text-xs font-mono font-bold uppercase">
          {theme === "dark" ? "LT" : "DK"}
        </span>
      </motion.button>

      {/* ========================================================= */}
      {/* 8. HAMBURGER MENU (COMPACT, HOVER SHOWS ALL BUSINESSES)   */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#0e0f11] text-white overflow-y-auto px-5 sm:px-10 lg:px-14 py-6 sm:py-8"
          >
            {/* Close (top-left) */}
            <div className="flex items-center">
              <motion.button
                whileHover={{ scale: 1.12, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMenuOpen(false)}
                onMouseEnter={() => setCursorHovered(true)}
                onMouseLeave={() => setCursorHovered(false)}
                aria-label="Close menu"
                className="flex items-center justify-center w-9 h-9 text-white hover:text-[var(--color-site-accent)] transition-colors cursor-pointer"
              >
                <FiX className="w-6 h-6" />
              </motion.button>
            </div>

            {/* Body */}
            <div className="flex-1 flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-24 py-8 sm:py-10">
              {/* Left: links */}
              <nav className="w-full max-w-sm flex flex-col gap-4 sm:gap-5" aria-label="Primary">
                {navLinks.map((link) => {
                  const isBusinesses = link.hasSubmenu;
                  const isActive = activeNav === link.id;

                  return (
                    <div
                      key={link.id}
                      className="flex flex-col"
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return;
                        if (isBusinesses) openMenuBusinesses();
                        else closeMenuBusinessesSoon();
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <motion.div whileHover={{ x: 5 }} transition={{ duration: 0.15 }}>
                          <Link
                            href={link.href}
                            onClick={(e) => {
                              setActiveNav(link.id);
                              if (isBusinesses) {
                                e.preventDefault();
                                setMenuBusinessesOpen((v) => !v);
                              } else {
                                setIsMenuOpen(false);
                              }
                            }}
                            onMouseEnter={() => setCursorHovered(true)}
                            onMouseLeave={() => setCursorHovered(false)}
                            className={`flex items-baseline gap-2.5 font-sans font-bold tracking-tight transition-colors text-xl sm:text-2xl ${
                              isActive || (isBusinesses && menuBusinessesOpen)
                                ? "text-[var(--color-site-accent)]"
                                : "text-white hover:text-[var(--color-site-accent)]"
                            }`}
                          >
                            <span className="text-sm font-semibold text-white/35 tabular-nums">
                              {link.id}
                            </span>
                            <span>{link.title}</span>
                          </Link>
                        </motion.div>

                        {isBusinesses && (
                          <motion.button
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.88 }}
                            onClick={() => setMenuBusinessesOpen((v) => !v)}
                            onMouseEnter={() => setCursorHovered(true)}
                            onMouseLeave={() => setCursorHovered(false)}
                            aria-label={
                              menuBusinessesOpen
                                ? "Collapse Our Businesses"
                                : "Expand Our Businesses"
                            }
                            aria-expanded={menuBusinessesOpen}
                            className="p-1.5 text-white/70 hover:text-[var(--color-site-accent)] transition-colors cursor-pointer"
                          >
                            {menuBusinessesOpen ? (
                              <FiMinus className="w-5 h-5 text-[var(--color-site-accent)]" />
                            ) : (
                              <FiPlus className="w-5 h-5" />
                            )}
                          </motion.button>
                        )}
                      </div>

                      {/* Mobile / tablet accordion */}
                      <AnimatePresence initial={false}>
                        {isBusinesses && menuBusinessesOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className="lg:hidden overflow-hidden"
                          >
                            <div className="pl-9 pt-3 pb-1 flex flex-col gap-2.5">
                              {businessCategories.map((cat) => (
                                <motion.button
                                  key={cat}
                                  whileTap={{ scale: 0.97 }}
                                  onClick={() => handleSelectBusiness(cat)}
                                  className={`text-left text-sm transition-colors ${
                                    selectedBusiness === cat
                                      ? "text-[var(--color-site-accent)] font-semibold"
                                      : "text-white/60 hover:text-white"
                                  }`}
                                >
                                  {cat}
                                </motion.button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>

              {/* Right: desktop panel revealed on hover */}
              <div className="hidden lg:block flex-1 min-h-[210px]">
                <AnimatePresence>
                  {menuBusinessesOpen && (
                    <motion.div
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      onPointerEnter={(e) => e.pointerType === "mouse" && cancelMenuClose()}
                      onPointerLeave={(e) => e.pointerType === "mouse" && closeMenuBusinessesSoon()}
                      className="max-w-xl will-change-transform"
                    >
                      <span className="block mb-4 text-[11px] font-mono uppercase tracking-[0.25em] text-[var(--color-site-accent)]">
                        02 / Our Businesses
                      </span>

                      <div className="grid grid-cols-2 gap-3">
                        {businessCategories.map((cat, i) => {
                          const isSelected = selectedBusiness === cat;
                          return (
                            <motion.button
                              key={cat}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.03, duration: 0.18 }}
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleSelectBusiness(cat)}
                              onMouseEnter={() => setCursorHovered(true)}
                              onMouseLeave={() => setCursorHovered(false)}
                              className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer ${
                                isSelected
                                  ? "border-[var(--color-site-accent)] text-[var(--color-site-accent)]"
                                  : "border-white/10 bg-white/[0.03] text-white hover:border-[var(--color-site-accent)]/60 hover:text-[var(--color-site-accent)]"
                              }`}
                            >
                              <span>{cat}</span>
                              <FiArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Footer: Get In Touch / Work Inquiries / socials */}
            <div className="flex flex-col lg:flex-row lg:items-end gap-6 lg:gap-24 pt-6 border-t border-white/5">
              <div className="flex flex-col sm:flex-row gap-6 sm:gap-14">
                <div>
                  <p className="mb-1.5 text-sm font-bold text-white">Get In Touch</p>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-white/55">
                    P.O. Box 62349 Al Qusais Plaza Bldg.
                    <br />
                    Damascus St., Al Qusais, Dubai, U.A.E
                  </p>
                </div>
                <div>
                  <p className="mb-1.5 text-sm font-bold text-white">Work Inquiries</p>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-white/55">
                    <a
                      href="mailto:secretary1@falagroup.com"
                      className="hover:text-[var(--color-site-accent)] transition-colors"
                    >
                      secretary1@falagroup.com
                    </a>
                    <br />
                    <a
                      href="tel:+97142635553"
                      className="hover:text-[var(--color-site-accent)] transition-colors"
                    >
                      Ph: +971 4 263 5553
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5 text-white/75 lg:pb-1">
                {menuSocials.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.a
                      key={item.name}
                      whileHover={{ y: -2, scale: 1.12 }}
                      whileTap={{ scale: 0.9 }}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={item.name}
                      onMouseEnter={() => setCursorHovered(true)}
                      onMouseLeave={() => setCursorHovered(false)}
                      className="hover:text-[var(--color-site-accent)] transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </motion.a>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 9. SEARCH OVERLAY (COMPACT)                               */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#0e0f11]/95 backdrop-blur-md px-5 sm:px-10 lg:px-14 py-6 sm:py-8 overflow-y-auto"
          >
            {/* Close (top-left) */}
            <motion.button
              whileHover={{ scale: 1.12, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsSearchOpen(false)}
              onMouseEnter={() => setCursorHovered(true)}
              onMouseLeave={() => setCursorHovered(false)}
              aria-label="Close search"
              className="flex items-center justify-center w-9 h-9 text-white hover:text-[var(--color-site-accent)] transition-colors cursor-pointer"
            >
              <FiX className="w-6 h-6" />
            </motion.button>

            {/* Compact centered box */}
            <motion.form
              onSubmit={handleSearchSubmit}
              role="search"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="mx-auto mt-10 sm:mt-14 w-full max-w-sm sm:max-w-md"
            >
              <div className="flex items-center gap-2 rounded-lg bg-white/[0.06] border border-white/10 px-4 py-2.5 focus-within:border-[var(--color-site-accent)]/60 transition-colors">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search"
                  className="w-full bg-transparent text-sm text-white placeholder-white/45 outline-none font-sans select-text"
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.88 }}
                  aria-label="Submit search"
                  onMouseEnter={() => setCursorHovered(true)}
                  onMouseLeave={() => setCursorHovered(false)}
                  className="flex-shrink-0 text-white/70 hover:text-[var(--color-site-accent)] transition-colors cursor-pointer"
                >
                  <FiSearch className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
