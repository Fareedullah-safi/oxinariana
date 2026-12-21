"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
// React Icons
import { FaLinkedinIn, FaXTwitter, FaInstagram, FaYoutube, FaFacebookF } from "react-icons/fa6";
import { FiSearch, FiMoon, FiSun, FiX, FiPlus } from "react-icons/fi";

export default function HomePage() {
  // 100% verified embed-enabled 4K Drone Winding Mountain Highway video
  const YOUTUBE_VIDEO_ID = "LXb3EKWsInQ";

  // UI States (Starts in DARK by default)
  const [theme, setTheme] = useState("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [businessSubMenuOpen, setBusinessSubMenuOpen] = useState(true);
  const [activeNav, setActiveNav] = useState("01");
  const [cursorHovered, setCursorHovered] = useState(false);

  // =========================================================
  // ⚡ HARDWARE-ACCELERATED DUAL CURSOR (BALL + TRAILING RING)
  // =========================================================
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const ballX = useSpring(rawX, { damping: 40, stiffness: 800, mass: 0.05 });
  const ballY = useSpring(rawY, { damping: 40, stiffness: 800, mass: 0.05 });

  const ringX = useSpring(rawX, { damping: 22, stiffness: 220, mass: 0.35 });
  const ringY = useSpring(rawY, { damping: 22, stiffness: 220, mass: 0.35 });

  useEffect(() => {
    const handleMove = (e) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [rawX, rawY]);

  // Set default theme on mount
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const navLinks = [
    { id: "01", title: "Home", href: "#" },
    { id: "02", title: "Our Businesses", href: "#" },
    { id: "03", title: "Blog", href: "#" },
    { id: "04", title: "About", href: "#" },
    { id: "05", title: "Contact", href: "#" },
  ];

  const businessCategories = [
    "Construction",
    "Agriculture",
    "Medical",
    "Education",
    "Real Estate",
    "KB Investments",
  ];

  return (
    <main
      data-theme={theme}
      className="relative w-screen h-screen overflow-hidden bg-[#111214] text-white font-sans select-none"
    >
      {/* ========================================================= */}
      {/* 🌟 DUAL GOLD BALL + FLOATING TRAILING RING CURSOR */}
      {/* ========================================================= */}
      <div className="fixed inset-0 pointer-events-none z-[99999] hidden md:block">
        {/* Floating Inertia Ring */}
        <motion.div
          style={{ x: ringX, y: ringY }}
          className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none will-change-transform"
        >
          <motion.div
            animate={{
              scale: cursorHovered ? 1.7 : 1,
              borderColor: cursorHovered ? "#e4c58f" : "rgba(228, 197, 143, 0.45)",
              backgroundColor: cursorHovered ? "rgba(228, 197, 143, 0.15)" : "transparent",
            }}
            transition={{ duration: 0.15 }}
            className="w-8 h-8 rounded-full border border-[#e4c58f]"
          />
        </motion.div>

        {/* Center Solid Gold Dot */}
        <motion.div
          style={{ x: ballX, y: ballY }}
          className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none will-change-transform"
        >
          <div className="w-2 h-2 rounded-full bg-[#e4c58f] shadow-[0_0_8px_rgba(228,197,143,0.8)]" />
        </motion.div>
      </div>

      {/* ========================================================= */}
      {/* 1. SEAMLESS YOUTUBE DRONE VIDEO BACKGROUND */}
      {/* ========================================================= */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <iframe
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[115vw] h-[64.6vw] min-h-[115vh] min-w-[204vh] scale-125 object-cover pointer-events-none"
          src={`https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&mute=1&controls=0&loop=1&playlist=${YOUTUBE_VIDEO_ID}&playsinline=1&rel=0&showinfo=0&iv_load_policy=3&modestbranding=1&disablekb=1&fs=0`}
          title="Construction Drone Video"
          allow="autoplay; encrypted-media"
          frameBorder="0"
        />
        {/* Transparent Shield: Blocks any click from pausing the video */}
        <div className="absolute inset-0 bg-transparent pointer-events-auto" />
        {/* Vignette Overlay for Crisp Navbar Contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/10 to-black/80 pointer-events-none" />
      </div>

      {/* ========================================================= */}
      {/* 2. TOP NAVBAR (DARK LUXURY OVERLAY) */}
      {/* ========================================================= */}
      <header className="relative z-30 w-full px-6 lg:px-12 py-3.5 flex items-center justify-between bg-black/40 backdrop-blur-md border-b border-white/5 shadow-md">
        {/* Left: Circular Hamburger & Logo */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setMenuOpen(true)}
            onMouseEnter={() => setCursorHovered(true)}
            onMouseLeave={() => setCursorHovered(false)}
            aria-label="Open Menu"
            className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex flex-col items-center justify-center gap-1.5 transition-all border border-white/10"
          >
            <span className="w-5 h-[2px] bg-white rounded-full"></span>
            <span className="w-5 h-[2px] bg-white rounded-full"></span>
          </button>

          {/* Fala Group Gold Ribbon Logo */}
          <a
            href="#"
            onMouseEnter={() => setCursorHovered(true)}
            onMouseLeave={() => setCursorHovered(false)}
            className="flex items-center"
          >
            <svg
              className="w-11 h-11 text-[#e4c58f]"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M50 10 L85 45 L50 80 L15 45 Z"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinejoin="round"
                className="opacity-70"
              />
              <path
                d="M50 25 L75 50 L50 75 L25 50 Z"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M38 50 C38 40, 62 40, 62 50 C62 60, 38 60, 38 70"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </a>
        </div>

        {/* Center / Right: Numbered Links */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9">
          {navLinks.map((link) => {
            const isActive = activeNav === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setActiveNav(link.id)}
                onMouseEnter={() => setCursorHovered(true)}
                onMouseLeave={() => setCursorHovered(false)}
                className="group flex flex-col items-start transition-all"
              >
                <span
                  className={`text-[10px] font-semibold tracking-wider transition-colors ${
                    isActive ? "text-[#e4c58f]" : "text-gray-400 group-hover:text-gray-200"
                  }`}
                >
                  {link.id}
                </span>
                <span
                  className={`text-sm lg:text-[14px] font-medium transition-colors ${
                    isActive
                      ? "text-[#e4c58f] font-semibold"
                      : "text-gray-200 group-hover:text-white"
                  }`}
                >
                  {link.title}
                </span>
              </a>
            );
          })}

          {/* Golden CTA Pill Button */}
          <a
            href="#contact"
            onMouseEnter={() => setCursorHovered(true)}
            onMouseLeave={() => setCursorHovered(false)}
            className="ml-3 px-6 py-2 rounded-full bg-[#886638] hover:bg-[#735127] text-white font-semibold text-xs lg:text-sm tracking-wide transition-all duration-300 shadow-md hover:scale-105 active:scale-95"
          >
            Let&apos;s talk
          </a>
        </nav>
      </header>

      {/* ========================================================= */}
      {/* 3. VERTICAL THEME TOGGLE (EXACT DARK CHARCOAL BADGE) */}
      {/* ========================================================= */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 z-30">
        <div
          onClick={toggleTheme}
          onMouseEnter={() => setCursorHovered(true)}
          onMouseLeave={() => setCursorHovered(false)}
          className="bg-[#181818]/90 backdrop-blur-md border-r border-y border-white/10 rounded-r-2xl py-4 px-2.5 flex flex-col items-center gap-3 shadow-2xl transition-all"
        >
          <div className="flex items-center gap-1.5 -rotate-90 text-[11px] font-medium tracking-wider text-gray-300 py-3 whitespace-nowrap">
            <span className={theme === "light" ? "text-[#e4c58f] font-bold" : "text-gray-400"}>
              Light
            </span>
            <span className="text-gray-500">/</span>
            <span className={theme === "dark" ? "text-[#e4c58f] font-bold" : "text-gray-400"}>
              Dark
            </span>
            {theme === "dark" ? (
              <FiMoon className="w-3.5 h-3.5 text-[#e4c58f] ml-1 inline fill-current" />
            ) : (
              <FiSun className="w-3.5 h-3.5 text-amber-400 ml-1 inline" />
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. RIGHT FLOATING SOCIALS STRIP */}
      {/* ========================================================= */}
      <div className="absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-5 text-gray-300">
        <a
          href="#"
          onMouseEnter={() => setCursorHovered(true)}
          onMouseLeave={() => setCursorHovered(false)}
          className="hover:text-[#e4c58f] transition-colors"
        >
          <FaLinkedinIn className="w-4 h-4" />
        </a>
        <a
          href="#"
          onMouseEnter={() => setCursorHovered(true)}
          onMouseLeave={() => setCursorHovered(false)}
          className="hover:text-[#e4c58f] transition-colors"
        >
          <FaXTwitter className="w-4 h-4" />
        </a>
        <a
          href="#"
          onMouseEnter={() => setCursorHovered(true)}
          onMouseLeave={() => setCursorHovered(false)}
          className="hover:text-[#e4c58f] transition-colors"
        >
          <FaInstagram className="w-4 h-4" />
        </a>
        <a
          href="#"
          onMouseEnter={() => setCursorHovered(true)}
          onMouseLeave={() => setCursorHovered(false)}
          className="hover:text-[#e4c58f] transition-colors"
        >
          <FaYoutube className="w-4 h-4" />
        </a>
        <a
          href="#"
          onMouseEnter={() => setCursorHovered(true)}
          onMouseLeave={() => setCursorHovered(false)}
          className="hover:text-[#e4c58f] transition-colors"
        >
          <FaFacebookF className="w-4 h-4" />
        </a>

        <div className="w-[1px] h-10 bg-white/20 my-1" />

        <div className="rotate-90 origin-center text-[11px] tracking-widest uppercase font-medium text-gray-300 whitespace-nowrap mt-4">
          Follow Us —
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. BOTTOM-LEFT FLOATING SEARCH BUTTON */}
      {/* ========================================================= */}
      <div className="absolute left-6 bottom-6 z-30">
        <button
          onClick={() => setSearchOpen(true)}
          onMouseEnter={() => setCursorHovered(true)}
          onMouseLeave={() => setCursorHovered(false)}
          aria-label="Open Search"
          className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white/80 hover:text-white hover:bg-black/80 transition-all border border-white/10"
        >
          <FiSearch className="w-4 h-4" />
        </button>
      </div>

      {/* ========================================================= */}
      {/* 6. FULLSCREEN HAMBURGER MEGA MENU */}
      {/* ========================================================= */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#111214]/95 backdrop-blur-3xl flex flex-col justify-between p-8 md:p-14 overflow-y-auto text-white"
          >
            {/* Top Close Button */}
            <div className="w-full flex justify-start">
              <button
                onClick={() => setMenuOpen(false)}
                onMouseEnter={() => setCursorHovered(true)}
                onMouseLeave={() => setCursorHovered(false)}
                className="text-white hover:text-[#e4c58f] transition-colors p-1"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            {/* Menu Grid */}
            <div className="my-auto max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-12 pt-4">
              <div className="flex flex-col gap-4">
                <div
                  onMouseEnter={() => setCursorHovered(true)}
                  onMouseLeave={() => setCursorHovered(false)}
                  className="group flex items-center gap-3 text-[18px] md:text-[20px] font-semibold hover:text-[#e4c58f] transition-colors"
                >
                  <span className="text-[12px] font-normal text-neutral-500 w-5">01</span>
                  <span className="transition-transform group-hover:translate-x-1 duration-200">
                    Home
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div
                    onClick={() => setBusinessSubMenuOpen(!businessSubMenuOpen)}
                    onMouseEnter={() => setCursorHovered(true)}
                    onMouseLeave={() => setCursorHovered(false)}
                    className="group flex items-center gap-3 text-[18px] md:text-[20px] font-semibold text-[#e4c58f] transition-colors"
                  >
                    <span className="text-[12px] font-normal text-neutral-500 w-5">02</span>
                    <span className="transition-transform group-hover:translate-x-1 duration-200">
                      Our Businesses
                    </span>
                  </div>

                  <button
                    onClick={() => setBusinessSubMenuOpen(!businessSubMenuOpen)}
                    onMouseEnter={() => setCursorHovered(true)}
                    onMouseLeave={() => setCursorHovered(false)}
                    className="text-neutral-400 hover:text-white transition-colors"
                  >
                    {businessSubMenuOpen ? (
                      <FiX className="w-4 h-4" />
                    ) : (
                      <FiPlus className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div
                  onMouseEnter={() => setCursorHovered(true)}
                  onMouseLeave={() => setCursorHovered(false)}
                  className="group flex items-center gap-3 text-[18px] md:text-[20px] font-semibold hover:text-[#e4c58f] transition-colors"
                >
                  <span className="text-[12px] font-normal text-neutral-500 w-5">03</span>
                  <span className="transition-transform group-hover:translate-x-1 duration-200">
                    Blog
                  </span>
                </div>

                <div
                  onMouseEnter={() => setCursorHovered(true)}
                  onMouseLeave={() => setCursorHovered(false)}
                  className="group flex items-center gap-3 text-[18px] md:text-[20px] font-semibold hover:text-[#e4c58f] transition-colors"
                >
                  <span className="text-[12px] font-normal text-neutral-500 w-5">04</span>
                  <span className="transition-transform group-hover:translate-x-1 duration-200">
                    About
                  </span>
                </div>

                <div
                  onMouseEnter={() => setCursorHovered(true)}
                  onMouseLeave={() => setCursorHovered(false)}
                  className="group flex items-center gap-3 text-[18px] md:text-[20px] font-semibold hover:text-[#e4c58f] transition-colors"
                >
                  <span className="text-[12px] font-normal text-neutral-500 w-5">05</span>
                  <span className="transition-transform group-hover:translate-x-1 duration-200">
                    Contact
                  </span>
                </div>
              </div>

              {/* Right: Subcategories */}
              <AnimatePresence>
                {businessSubMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-2.5 justify-center md:pl-6"
                  >
                    {businessCategories.map((item, idx) => (
                      <a
                        key={idx}
                        href="#"
                        onMouseEnter={() => setCursorHovered(true)}
                        onMouseLeave={() => setCursorHovered(false)}
                        className="text-[15px] md:text-[17px] font-semibold text-white hover:text-[#e4c58f] transition-all duration-200 hover:translate-x-2"
                      >
                        {item}
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Contact Details */}
            <div className="w-full border-t border-white/10 pt-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-end text-[13px] text-neutral-400">
              <div>
                <h4 className="text-white font-semibold mb-1.5 text-sm">Get In Touch</h4>
                <p className="leading-relaxed">
                  P.O. Box 62349 Al Qusais Plaza Bldg.
                  <br />
                  Damascus St., Al Qusais, Dubai, U.A.E
                </p>
              </div>

              <div>
                <h4 className="text-white font-semibold mb-1.5 text-sm">Work Inquiries</h4>
                <p>secretary1@falagroup.com</p>
                <p className="mt-0.5">Ph: +971 4 263 5553</p>
              </div>

              <div className="flex items-center gap-4 md:justify-end text-neutral-300">
                <a href="#" className="hover:text-[#e4c58f] transition-colors">
                  <FaFacebookF className="w-3.5 h-3.5" />
                </a>
                <a href="#" className="hover:text-[#e4c58f] transition-colors">
                  <FaYoutube className="w-3.5 h-3.5" />
                </a>
                <a href="#" className="hover:text-[#e4c58f] transition-colors">
                  <FaInstagram className="w-3.5 h-3.5" />
                </a>
                <a href="#" className="hover:text-[#e4c58f] transition-colors">
                  <FaXTwitter className="w-3.5 h-3.5" />
                </a>
                <a href="#" className="hover:text-[#e4c58f] transition-colors">
                  <FaLinkedinIn className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 7. FULLSCREEN SEARCH MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#111214]/95 backdrop-blur-3xl flex flex-col p-8 md:p-14"
          >
            {/* Top Close Button */}
            <div className="w-full flex justify-start">
              <button
                onClick={() => setSearchOpen(false)}
                onMouseEnter={() => setCursorHovered(true)}
                onMouseLeave={() => setCursorHovered(false)}
                className="text-white hover:text-[#e4c58f] transition-colors p-1"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            {/* Centered Search Bar */}
            <div className="m-auto w-full max-w-[480px] px-4">
              <motion.div
                initial={{ scale: 0.97, y: 8 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.97, y: 8 }}
                className="relative flex items-center"
              >
                <input
                  type="text"
                  autoFocus
                  placeholder="Search..."
                  onMouseEnter={() => setCursorHovered(true)}
                  onMouseLeave={() => setCursorHovered(false)}
                  className="w-full h-12 bg-[#202226] border border-white/5 rounded-xl px-5 pr-12 text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-[#e4c58f] transition-all shadow-xl"
                />
                <button
                  aria-label="Search Submit"
                  className="absolute right-4 text-neutral-400 hover:text-white transition-colors"
                >
                  <FiSearch className="w-4 h-4" />
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
