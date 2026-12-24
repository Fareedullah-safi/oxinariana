"use client";

import { stripHtml } from "@/Lib/admin/sanitizeText";
import { SECTIONS } from "@/Lib/admin/sections";
import axios from "axios";
import {
  ArrowUpRight,
  BarChart3,
  BookOpenText,
  Briefcase,
  Building2,
  ChevronDown,
  Clapperboard,
  FileText,
  Globe,
  Hash,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Newspaper,
  PanelBottom,
  PanelTop,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Type,
  UserRound,
  Users,
  Video,
  X,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/* Text can be a string or { en, ps, fa, ... } */
function brandText(value) {
  if (typeof value === "string") return stripHtml(value);
  const values = value && typeof value === "object" ? value : {};
  return stripHtml(values.en) || Object.values(values).map(stripHtml).find(Boolean) || "";
}

/* ==========================================
   ADMIN NAVIGATION
   "Website" and "Pages" are built from SECTIONS (Lib/admin/sections.js).
   To add a page: add one entry to SECTIONS. Optionally give it an icon below.
========================================== */
const ICONS = {
  home: Video,
  businesses: Building2,
  accomplishment: Clapperboard,
  clients: Briefcase,
  stats: Hash,
  blog: Newspaper,
  navbar: PanelTop,
  footer: PanelBottom,
  // languages: Globe,
  // ui: Type,
};

// Groups keep the order in which they first appear in SECTIONS
const SITE_GROUPS = (() => {
  const groups = new Map();
  for (const [key, section] of Object.entries(SECTIONS)) {
    const title = section.group || "Website";
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title).push({
      title: section.name || key,
      href: `/admin/content/${key}`,
      icon: ICONS[key] || FileText,
    });
  }
  return [...groups].map(([title, items]) => ({ title, items }));
})();

const NAVIGATION = [
  {
    title: "Overview",
    items: [
      { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { title: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  ...SITE_GROUPS,
  {
    title: "Administration",
    items: [
      { title: "Contact Messages", href: "/admin/messages", icon: Mail },
      // { title: "Newsletter", href: "/admin/newsletter", icon: Users },
      {
        title: "Admin Management",
        href: "/admin/adminusersmanagment",
        icon: ShieldCheck,
      },
      {
        title: "My Profile & Settings",
        href: "/admin/adminusers",
        icon: Settings,
      },
      {
        title: "Backup Manager",
        href: "/admin/backup-data-manager",
        icon: BookOpenText,
      },
    ],
  },
];

/* ==========================================
   BRAND
========================================== */
function Brand({ brand, onLogoError }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span className="font-serif-luxury flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--accent)] text-sm font-semibold text-[var(--accent)]">
        {brand.logo ? (
          <img
            src={brand.logo}
            alt=""
            className="h-full w-full object-cover"
            onError={onLogoError}
          />
        ) : (
          brand.emblem
        )}
      </span>
      <span className="min-w-0">
        <span className="font-brand block truncate text-[13px] font-semibold tracking-[0.14em]">
          {brand.name}
        </span>
        <span className="block truncate text-[10px] font-medium text-[var(--muted)]">
          Admin Panel
        </span>
      </span>
    </span>
  );
}

/* ==========================================
   AVATAR
========================================== */
function Avatar({ name, image, size = "md" }) {
  const [failed, setFailed] = useState(false);

  const initials =
    (name || "Administrator")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "A";

  const dimensions = size === "sm" ? "h-9 w-9 text-xs" : "h-11 w-11 text-sm";

  return (
    <span
      className={`inline-flex ${dimensions} shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--accent-soft)] font-bold text-[var(--accent)] ring-1 ring-[var(--accent)]/25`}
    >
      {image && !failed ? (
        <img
          src={image}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        initials
      )}
    </span>
  );
}

/* ==========================================
   SIDEBAR LINK
========================================== */
function NavLink({ item, active, onNavigate }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
        active
          ? "bg-[var(--button)] text-white shadow-[0_8px_18px_rgba(136,102,56,0.25)]"
          : "text-[var(--foreground)]/80 hover:translate-x-0.5 hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
      }`}
    >
      <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{item.title}</span>
      {active && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white" />}
    </Link>
  );
}

/* ==========================================
   MAIN ADMIN SHELL
========================================== */
export default function AdminShell({ children }) {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");

  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const [admin, setAdmin] = useState({
    uid: "",
    name: "Administrator",
    email: "",
    image: "",
    role: "",
  });

  const [brand, setBrand] = useState({
    name: "Admin",
    emblem: "A",
    logo: "",
  });

  const isActive = (href) =>
    pathname === href || (href !== "/admin" && pathname?.startsWith(`${href}/`));

  /* Theme: same switch and storage key as the public site (data-theme + oxin_theme) */
  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("oxin_theme", next);
    } catch {}
  };

  /* Branding from the single site document */
  useEffect(() => {
    let pending;
    async function loadBrand() {
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      try {
        const response = await fetch("/api/site", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Site HTTP ${response.status}`);
        const site = await response.json();
        if (!site?.brand || controller.signal.aborted) return;
        setBrand({
          name: brandText(site.brand.name) || "Admin",
          emblem: brandText(site.brand.emblem) || "A",
          logo: typeof site.brand.logo === "string" ? site.brand.logo.trim() : "",
        });
      } catch (error) {
        if (!controller.signal.aborted) console.error("Could not load branding", error);
      }
    }
    void loadBrand();
    window.addEventListener("focus", loadBrand);
    window.addEventListener("site:saved", loadBrand); // dispatched by the editor after a save
    return () => {
      pending?.abort();
      window.removeEventListener("focus", loadBrand);
      window.removeEventListener("site:saved", loadBrand);
    };
  }, [pathname]);

  /* Admin session */
  useEffect(() => {
    let cancelled = false;

    async function loadAdmin() {
      try {
        const session = await axios.get("/api/admin/adminusers/session", {
          withCredentials: true,
        });
        const account = session.data?.admin;

        if (!session.data?.success || !account) {
          throw new Error("Your admin session could not be verified.");
        }
        if (cancelled) return;

        const uid = account.uid || account.UID || "";

        setAdmin((previous) => ({
          ...previous,
          uid,
          email: account.email || "",
          name: account.name || previous.name,
          role: account.role || "",
        }));

        if (uid) {
          try {
            const result = await axios.get("/api/admin/adminusers/profile", {
              params: { UID: uid },
              withCredentials: true,
            });
            if (cancelled) return;
            const profile = result.data?.profile || result.data?.data;
            if (result.data?.success && profile) {
              setAdmin((previous) => ({
                ...previous,
                name: profile.name || previous.name,
                image: profile.imageUrl || "",
              }));
            }
          } catch {
            /* profile is optional */
          }
        }
      } catch (error) {
        if (!cancelled) {
          setSessionError(
            error.response?.data?.message || error.message || "Unable to load your session."
          );
        }
      } finally {
        if (!cancelled) setSessionLoading(false);
      }
    }

    loadAdmin();
    return () => {
      cancelled = true;
    };
  }, []);

  /* Close menus on navigation */
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  /* ESC / outside click */
  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
      }
    };
    const onOutside = (event) => {
      if (!event.target.closest("[data-admin-profile]")) setProfileOpen(false);
    };
    document.addEventListener("keydown", onEscape);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      document.removeEventListener("keydown", onEscape);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, []);

  /* Lock page scroll when the mobile sidebar is open */
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setLogoutError("");
    try {
      await axios.post("/api/admin/adminusers/logout", {}, { withCredentials: true });
      window.location.replace("/adminLogin");
    } catch (error) {
      setLogoutError(error.response?.data?.message || "Sign out failed. Try again.");
      setSigningOut(false);
    }
  }

  /* Session loading */
  if (sessionLoading) {
    return (
      <div className="admin-root flex min-h-dvh items-center justify-center bg-[var(--background)]">
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-5 font-semibold text-[var(--foreground)] shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-[var(--accent)]/25 border-t-[var(--accent)]" />
          Loading admin…
        </div>
      </div>
    );
  }

  /* Session error */
  if (sessionError) {
    return (
      <div className="admin-root flex min-h-dvh items-center justify-center bg-[var(--background)] px-6">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto text-[var(--accent)]" size={36} />
          <h1 className="mt-4 text-xl font-bold text-[var(--foreground)]">
            Admin verification required
          </h1>
          <p role="alert" className="mt-3 text-sm text-[var(--muted)]">
            {sessionError}
          </p>
          <Link
            href="/adminLogin"
            className="mt-5 inline-flex rounded-xl bg-[var(--button)] px-5 py-3 font-semibold text-white transition-colors hover:bg-[var(--button-hover)]"
          >
            Go to Admin Login
          </Link>
        </div>
      </div>
    );
  }

  /* Sidebar search */
  const q = query.trim().toLowerCase();
  const filteredGroups = NAVIGATION.map((group) => ({
    ...group,
    items: group.items.filter((item) => `${item.title} ${group.title}`.toLowerCase().includes(q)),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="admin-root min-h-dvh bg-[var(--background)] text-[var(--foreground)]" dir="ltr">
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close admin menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-400 bg-black/60 backdrop-blur-[3px] lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Admin sidebar"
        className={`!fixed top-0 bottom-0 left-0 z-[500] flex h-dvh w-[280px] flex-col overflow-hidden border-r border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] shadow-[12px_0_35px_rgba(0,0,0,0.06)] transition-[background-color,color,transform] duration-300 ease-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[84px] shrink-0 items-center justify-between border-b border-[var(--border)] px-5">
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            aria-label={`${brand.name} admin`}
            className="flex min-w-0 flex-1 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            <Brand brand={brand} onLogoError={() => setBrand((b) => ({ ...b, logo: "" }))} />
          </Link>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 hover:bg-[var(--accent-soft)] lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-5 pb-6 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]">
          {/* Mobile search */}
          <div className="px-2 pb-4 md:hidden">
            <label htmlFor="admin-sidebar-search" className="sr-only">
              Find admin page
            </label>
            <input
              id="admin-sidebar-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search sections..."
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </div>

          {filteredGroups.length ? (
            filteredGroups.map((group) => (
              <div key={group.title} className="mb-6">
                <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.16em] break-words text-[var(--muted)] uppercase">
                  {group.title}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.href}
                      item={item}
                      active={isActive(item.href)}
                      onNavigate={() => setMobileOpen(false)}
                    />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="px-3 text-sm text-[var(--muted)]">No matching admin pages.</p>
          )}
        </div>

        {/* Admin profile */}
        <Link
          href="/admin/adminusers"
          className="flex shrink-0 items-center gap-3 border-t border-[var(--border)] bg-[var(--surface-soft)] px-5 py-4 transition-colors hover:bg-[var(--accent-soft)]"
        >
          <Avatar name={admin.name} image={admin.image} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{admin.name}</span>
            <span className="mt-1 block truncate text-xs text-[var(--muted)]">
              {admin.email || "Administrator"}
            </span>
          </span>
          <ArrowUpRight size={17} className="shrink-0 text-[var(--accent)]" />
        </Link>
      </aside>

      {/* Main */}
      <div className="min-w-0 lg:pl-[280px]">
        <header className="sticky top-0 z-300 flex h-[76px] items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 shadow-[0_2px_16px_rgba(0,0,0,0.03)] backdrop-blur-xl sm:px-6 xl:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[var(--border)] p-2.5 hover:bg-[var(--surface-soft)] lg:hidden"
            >
              <Menu size={20} />
            </button>

            {/* Desktop search */}
            <div className="hidden h-[42px] w-[min(330px,29vw)] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 focus-within:border-[var(--accent)] md:flex">
              <Search size={17} className="shrink-0 text-[var(--muted)]" />
              <label htmlFor="admin-search" className="sr-only">
                Search admin pages
              </label>
              <input
                id="admin-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find a section..."
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Mobile title */}
            <div className="min-w-0 md:hidden">
              <span className="font-brand block truncate text-[13px] font-bold tracking-[0.12em]">
                {brand.name}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2.5 text-xs font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:inline-flex"
            >
              <ArrowUpRight size={16} />
              View Website
            </Link>

            {/* Theme toggle (icon swaps with CSS, no hydration flicker) */}
            <button
              type="button"
              aria-label="Toggle light and dark theme"
              title="Toggle theme"
              onClick={toggleTheme}
              className="flex h-[41px] w-[41px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] transition-colors hover:text-[var(--accent)]"
            >
              <Sun size={19} className="hidden dark:block" />
              <Moon size={19} className="dark:hidden" />
            </button>

            {/* Profile */}
            <div data-admin-profile className="relative">
              <button
                type="button"
                aria-label="Admin profile menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((value) => !value)}
                className="flex h-[43px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 pr-2.5 hover:bg-[var(--surface-soft)]"
              >
                <Avatar name={admin.name} image={admin.image} size="sm" />
                <span className="hidden max-w-[105px] truncate text-sm font-semibold sm:block">
                  {admin.name}
                </span>
                <ChevronDown
                  size={15}
                  className={`hidden text-[var(--muted)] transition-transform sm:block ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute top-[51px] right-0 z-500 w-[275px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[0_18px_50px_rgba(0,0,0,0.18)]">
                  <div className="border-b border-[var(--border)] px-3 py-3">
                    <p className="truncate text-sm font-bold">{admin.name}</p>
                    <p className="mt-1 truncate text-xs text-[var(--muted)]">{admin.email}</p>
                    {admin.role && (
                      <span className="mt-2 inline-flex rounded-lg bg-[var(--accent-soft)] px-2 py-1 text-[10px] font-bold tracking-wider text-[var(--accent)] uppercase">
                        {admin.role.replaceAll("-", " ")}
                      </span>
                    )}
                  </div>

                  <Link
                    href="/admin/adminusers"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-[var(--surface-soft)]"
                  >
                    <UserRound size={17} />
                    My Profile
                  </Link>

                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                  >
                    <LogOut size={17} />
                    {signingOut ? "Signing out..." : "Sign Out"}
                  </button>

                  {logoutError && (
                    <p role="alert" className="px-3 py-2 text-xs text-red-500">
                      {logoutError}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main
          id="admin-content"
          className="min-h-[calc(100dvh-76px)] px-4 py-6 sm:px-6 xl:px-8 xl:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
