"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sun,
  Moon,
  ArrowLeft,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1];

const PALETTE = {
  dark: {
    "--l-bg": "#0e0e10",
    "--l-card": "#17171a",
    "--l-input": "#1d1d21",
    "--l-border": "#2a2a2f",
    "--l-text": "#f4f4f5",
    "--l-label": "#e4e4e7",
    "--l-muted": "#9a9aa2",
    "--l-icon": "#85858e",
  },
  light: {
    "--l-bg": "#f6f4ef",
    "--l-card": "#ffffff",
    "--l-input": "#ffffff",
    "--l-border": "#e7e2d8",
    "--l-text": "#1a1a1a",
    "--l-label": "#2e2c28",
    "--l-muted": "#6b665c",
    "--l-icon": "#9a948a",
  },
};

const TOP_BTN =
  "inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--l-border)] bg-[var(--l-card)] px-3 py-2 text-sm font-medium text-[var(--l-label)] transition hover:border-[#B8935A]/60 hover:text-[#B8935A] sm:px-4";

const INPUT =
  "w-full rounded-xl border border-[var(--l-border)] bg-[var(--l-input)] py-3.5 pl-11 text-sm text-[var(--l-text)] outline-none transition placeholder:text-[var(--l-icon)] focus:border-[#B8935A] focus:ring-4 focus:ring-[#B8935A]/15";

const ICON =
  "pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[var(--l-icon)] transition-colors group-focus-within:text-[#B8935A]";

export default function AdminLogin() {
  const router = useRouter();
  const calm = useReducedMotion();

  const [showPassword, setShowPassword] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(false);

  /* use the theme saved by the website */
  useEffect(() => {
    try {
      setIsDark(localStorage.getItem("oxin_theme") !== "light");
    } catch {}
  }, []);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    try {
      localStorage.setItem("oxin_theme", next ? "dark" : "light");
    } catch {}
    document.documentElement.dataset.theme = next ? "dark" : "light";
  }

  async function handleLogin(e) {
    e.preventDefault();

    if (isLoading || cooldown) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      toast.error("Missing information", {
        description: "Please enter your email and password.",
      });
      return;
    }

    setCooldown(true);
    setTimeout(() => setCooldown(false), 3000);

    setIsLoading(true);

    try {
      const res = await axios.post("/api/admin/adminusers/login", {
        email: normalizedEmail,
        password,
      });

      if (!res.data?.success) {
        toast.error("Login failed", {
          description: res.data?.message || "Invalid email or password.",
        });
        return;
      }

      toast.success("Login successful", {
        description: "Welcome back to your admin dashboard.",
      });

      router.replace("/admin");
    } catch (err) {
      const status = err.response?.status;
      const serverMessage = err.response?.data?.message;

      if (status === 401) {
        toast.error("Invalid credentials", {
          description: "Your email or password is incorrect.",
        });
      } else if (status === 400) {
        toast.error("Invalid input", {
          description: serverMessage || "Please check your email and password.",
        });
      } else if (status === 429) {
        toast.error("Too many attempts", {
          description: "Please wait a moment before trying again.",
        });
      } else if (err.response) {
        toast.error("Login failed", {
          description: serverMessage || "The server could not process your request.",
        });
      } else {
        toast.error("Connection error", {
          description: "Unable to connect to the server. Check your connection and try again.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  /* animation: card first, then every child one after another */
  const group = {
    hidden: {},
    show: { transition: { staggerChildren: calm ? 0 : 0.08, delayChildren: 0.15 } },
  };
  const item = {
    hidden: calm ? { opacity: 1 } : { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
  };
  const busy = isLoading || cooldown;

  return (
    <main
      style={PALETTE[isDark ? "dark" : "light"]}
      className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[var(--l-bg)] px-4 pt-24 pb-10 transition-colors duration-300"
    >
      {/* background: faint grid + two slow gold glows */}
      <div className="pointer-events-none absolute inset-0 text-[var(--l-text)] opacity-[0.04] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:48px_48px]" />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-[12%] left-[12%] h-72 w-72 rounded-full bg-[#B8935A]/20 blur-[100px]"
        animate={calm ? undefined : { x: [0, 40, 0], y: [0, -30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute right-[10%] bottom-[10%] h-80 w-80 rounded-full bg-[#B8935A]/10 blur-[120px]"
        animate={calm ? undefined : { x: [0, -40, 0], y: [0, 30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* top buttons */}
      <motion.div
        initial={calm ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="absolute top-4 right-4 z-10 flex items-center gap-2 sm:top-5 sm:right-5 sm:gap-3"
      >
        <Link href="/" className={TOP_BTN} aria-label="Back to Home">
          <ArrowLeft size={16} />
          <span className="hidden sm:inline">Back to Home</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className={TOP_BTN}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? "sun" : "moon"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="inline-flex"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </motion.span>
          </AnimatePresence>
          <span className="hidden sm:inline">{isDark ? "Light mode" : "Dark mode"}</span>
        </button>
      </motion.div>

      <motion.section
        variants={group}
        initial="hidden"
        animate="show"
        className="relative z-[1] w-full max-w-md"
      >
        <motion.div
          initial={calm ? false : { opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="overflow-hidden rounded-3xl border border-[var(--l-border)] bg-[var(--l-card)] shadow-2xl shadow-black/20 transition-colors duration-300"
        >
          <motion.div
            className="h-1.5 w-full origin-left bg-gradient-to-r from-[#B8935A] to-[#d9bd8a]"
            initial={calm ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
          />

          <div className="px-6 py-9 sm:px-10 sm:py-11">
            <motion.div variants={item} className="mb-8 flex flex-col items-center text-center">
              <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B8935A]/10 ring-1 ring-[#B8935A]/25">
                {!calm && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-2xl ring-2 ring-[#B8935A]/40"
                    animate={{ scale: [1, 1.35], opacity: [0.6, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <ShieldCheck size={34} strokeWidth={1.7} className="text-[#B8935A]" />
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-[var(--l-text)]">
                Admin Login
              </h1>
              <p className="mt-2 text-sm leading-6 text-[var(--l-muted)]">
                Welcome back! Sign in to manage your dashboard.
              </p>
            </motion.div>

            <form onSubmit={handleLogin} className="space-y-5">
              <motion.div variants={item}>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[var(--l-label)]"
                >
                  Email address
                </label>
                <div className="group relative">
                  <Mail size={19} className={ICON} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={`${INPUT} pr-4`}
                  />
                </div>
              </motion.div>

              <motion.div variants={item}>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[var(--l-label)]"
                >
                  Password
                </label>
                <div className="group relative">
                  <LockKeyhole size={19} className={ICON} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={`${INPUT} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-[var(--l-icon)] transition hover:text-[#B8935A]"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </motion.div>

              <motion.div variants={item}>
                <motion.button
                  type="submit"
                  disabled={busy}
                  whileHover={busy || calm ? undefined : { y: -2 }}
                  whileTap={busy || calm ? undefined : { scale: 0.98 }}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-[#111] shadow-lg shadow-[#B8935A]/20 transition-colors duration-200 focus:ring-4 focus:ring-[#B8935A]/25 focus:outline-none disabled:cursor-pointer disabled:opacity-100 ${
                    busy ? "bg-[#9c7b49]" : "bg-[#B8935A] hover:bg-[#a98450]"
                  }`}
                >
                  {isLoading && <Loader2 size={16} className="animate-spin" />}
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={isLoading ? "a" : cooldown ? "b" : "c"}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                    >
                      {isLoading
                        ? "Verifying admin..."
                        : cooldown
                          ? "Please wait..."
                          : "Sign in to dashboard"}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </motion.div>
            </form>

            <motion.div
              variants={item}
              className="mt-7 border-t border-[var(--l-border)] pt-5 text-center"
            >
              <p className="text-xs text-[var(--l-icon)]">Protected admin access</p>
            </motion.div>
          </div>
        </motion.div>

        <motion.p variants={item} className="mt-5 text-center text-xs text-[var(--l-icon)]">
          © {new Date().getFullYear()} All rights reserved.
        </motion.p>
      </motion.section>
    </main>
  );
}
