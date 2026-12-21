"use client";

import axios from "axios";
import {
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
  UserPlus,
  UserRound,
} from "lucide-react";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import Spinner from "../../Components/Admin/Spinner";

/* ==========================================================================
   PERMISSION HELPERS
   ========================================================================== */
async function verifyUploadPermission() {
  try {
    const res = await fetch("/api/admin/cloudinary/verify", {
      cache: "no-store",
    });
    const data = await res.json();

    if (res.ok && data && data.success === true) {
      return true;
    }

    return false;
  } catch (err) {
    return false;
  }
}

// Check if user is super admin
async function verifySuperAdmin() {
  try {
    const res = await fetch("/api/admin/check-super-admin", {
      cache: "no-store",
    });
    const data = await res.json();

    console.log(data);

    if (res.ok && data && data.success === true) {
      return true;
    }

    return false;
  } catch (err) {
    return false;
  }
}

/* ==========================================================================
   CLOUDINARY WIDGET THEME
   ========================================================================== */
function cloudinaryStyles(theme) {
  const palettes = {
    dark: {
      window: "#0b1117",
      windowBorder: "#1E8A8A",
      tabIcon: "#35B5B5",
      menuIcons: "#9CA3AF",
      textDark: "#FFFFFF",
      textLight: "#FFFFFF",
      link: "#35B5B5",
      action: "#1E8A8A",
      inactiveTabIcon: "#6B7280",
      error: "#EF4444",
      inProgress: "#35B5B5",
      complete: "#10B981",
      sourceBg: "#111a23",
    },
    light: {
      window: "#FFFFFF",
      windowBorder: "#1E8A8A",
      tabIcon: "#1E8A8A",
      menuIcons: "#4B5563",
      textDark: "#000000",
      textLight: "#FFFFFF",
      link: "#1E8A8A",
      action: "#1E8A8A",
      inactiveTabIcon: "#9CA3AF",
      error: "#EF4444",
      inProgress: "#1E8A8A",
      complete: "#10B981",
      sourceBg: "#F9FAFB",
    },
  };

  return { palette: palettes[theme] || palettes.light };
}

/* ==========================================================================
   CONSTANTS & STYLES
   ========================================================================== */
const initialAdmin = { name: "", email: "", password: "", role: "" };
const initialPassword = { currentPassword: "", newPassword: "" };

const roles = [
  { value: "super-admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

const TABS = [
  { id: "profile", label: "My Profile", shortLabel: "Profile", icon: User },
  { id: "add", label: "Add Admin", shortLabel: "Add", icon: UserPlus },
  {
    id: "password",
    label: "Change Password",
    shortLabel: "Password",
    icon: LockKeyhole,
  },
];

const CLASSES = {
  input:
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] py-3.5 pl-11 pr-12 text-sm text-[var(--foreground)] outline-none transition-all duration-300 placeholder:text-[var(--muted)] hover:border-[var(--accent)]/50 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--accent)]/10",
  standard:
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition-all duration-300 placeholder:text-[var(--muted)] hover:border-[var(--accent)]/50 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--accent)]/10",
  label: "mb-2 block text-sm font-semibold text-[var(--foreground)]",
  icon: "absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)] transition-colors duration-200",
  card: "overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition-all duration-300 hover:border-[var(--accent)]/30 hover:shadow-lg hover:shadow-[var(--accent)]/5",
  btn: "inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[var(--accent)]/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--accent)]/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/20 disabled:cursor-not-allowed disabled:opacity-60",
  btnSec:
    "inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:bg-[var(--accent-soft)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60",
};

/* ==========================================================================
   SUB-COMPONENTS
   ========================================================================== */
function PwdInput({
  id,
  label,
  name,
  val,
  holder,
  onChange,
  showPassword,
  togglePassword,
}) {
  return (
    <div>
      <label htmlFor={id} className={CLASSES.label}>
        {label}
      </label>

      <div className="group relative">
        <LockKeyhole
          size={18}
          className={`${CLASSES.icon} group-focus-within:text-[var(--accent)]`}
        />

        <input
          id={id}
          name={name}
          type={showPassword[id] ? "text" : "password"}
          value={val}
          onChange={onChange}
          placeholder={holder}
          minLength={8}
          required
          className={CLASSES.input}
        />

        <button
          type="button"
          onClick={() => togglePassword(id)}
          className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
        >
          {showPassword[id] ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   MAIN PAGE COMPONENT
   ========================================================================== */
export default function AdminUsersPage() {
  const widgetRef = useRef(null);
  const roleDropdownRef = useRef(null);

  // States
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [widgetReady, setWidgetReady] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [showPassword, setShowPassword] = useState({});
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  // Theme + permission-check state
  const [theme, setTheme] = useState("light");
  const [checking, setChecking] = useState(false);

  // Super admin state
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [checkingSuperAdmin, setCheckingSuperAdmin] = useState(true);

  // Forms
  const [addAdmin, setAddAdmin] = useState(initialAdmin);
  const [changePassword, setChangePassword] = useState(initialPassword);
  const [profileData, setProfileData] = useState({
    name: "",
    image: "",
    publicId: "",
    uid: "",
  });

  // Loading states
  const [loadState, setLoadState] = useState({
    creating: false,
    password: false,
    profile: false,
    upload: false,
  });

  const toggleLoad = (key, val) =>
    setLoadState((previous) => ({ ...previous, [key]: val }));

  /* --------------------------- THEME WATCHER ------------------------- */
  useEffect(() => {
    const update = () => {
      if (document.documentElement.classList.contains("dark")) {
        setTheme("dark");
      } else {
        setTheme("light");
      }
    };

    update();

    const observer = new MutationObserver(update);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  /* --------------------- REBUILD WIDGET ON THEME FLIP ---------------- */
  useEffect(() => {
    if (widgetRef.current) {
      if (widgetRef.current.destroy) {
        widgetRef.current.destroy();
      }

      widgetRef.current = null;
    }
  }, [theme]);

  /* ----------------------- CHECK SUPER ADMIN ------------------------- */
  useEffect(() => {
    const checkSuperAdmin = async () => {
      setCheckingSuperAdmin(true);

      const isSuper = await verifySuperAdmin();

      setIsSuperAdmin(isSuper);
      setCheckingSuperAdmin(false);
    };

    checkSuperAdmin();
  }, []);

  /* ------------ FRESH SUPER-ADMIN CHECK BEFORE CREATING ADMIN -------- */
  const requireSuperAdmin = async (actionLabel) => {
    const allowed = await verifySuperAdmin();

    if (!allowed) {
      toast.error(`Only Super Admin can ${actionLabel}.`);
      setIsSuperAdmin(false);
      return false;
    }

    return true;
  };

  /* --------------------------- LOAD ADMIN ---------------------------- */
  useEffect(() => {
    let isMounted = true;

    const loadAdmin = async () => {
      setIsPageLoading(true);

      try {
        const sessionRes = await axios.get("/api/admin/adminusers/session", {
          withCredentials: true,
        });

        const admin = sessionRes.data?.admin;

        if (!sessionRes.data?.success || !admin?.uid) return;
        if (!isMounted) return;

        setProfileData((previous) => ({
          ...previous,
          uid: admin.uid,
        }));

        try {
          const res = await axios.get("/api/admin/adminusers/profile", {
            params: { UID: admin.uid },
            withCredentials: true,
          });

          if (!isMounted) return;

          if (res.data?.success) {
            const profile =
              res.data.profile || res.data.data || res.data.admin || null;

            if (profile) {
              setProfileData({
                uid: admin.uid,
                name: profile.name || admin.name || "",
                image: profile.imageUrl || profile.image || "",
                publicId: profile.publicId || "",
              });
            }
          }
        } catch (err) {
          if (err.response?.status === 404 && isMounted) {
            setProfileData({
              uid: admin.uid,
              name: admin.name || "",
              image: admin.imageUrl || "",
              publicId: admin.publicId || "",
            });
          }
        }
      } catch (err) {
        toast.error("Unable to load admin session.");
      } finally {
        if (isMounted) {
          setIsPageLoading(false);
        }
      }
    };

    loadAdmin();

    return () => {
      isMounted = false;
    };
  }, []);

  /* ------------------------ CLOSE ROLE MENU ------------------------- */
  useEffect(() => {
    const clickOut = (event) => {
      if (
        roleDropdownRef.current &&
        !roleDropdownRef.current.contains(event.target)
      ) {
        setRoleDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", clickOut);

    return () => document.removeEventListener("mousedown", clickOut);
  }, []);

  /* -------------------------------- HANDLERS ------------------------- */
  const handleAddChange = useCallback(
    (event) =>
      setAddAdmin((previous) => ({
        ...previous,
        [event.target.name]: event.target.value,
      })),
    [],
  );

  const handlePasswordChange = useCallback(
    (event) =>
      setChangePassword((previous) => ({
        ...previous,
        [event.target.name]: event.target.value,
      })),
    [],
  );

  const togglePassword = useCallback(
    (id) =>
      setShowPassword((previous) => ({
        ...previous,
        [id]: !previous[id],
      })),
    [],
  );

  const openCloudinary = useCallback(async () => {
    const [cloudName, preset] = [
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
    ];

    if (!widgetReady || !window.cloudinary) {
      return toast.error("Widget loading.");
    }

    if (!cloudName || !preset || !profileData.uid) {
      return toast.error("Configure Cloudinary variables or login.");
    }

    // Check permission before opening the widget.
    setChecking(true);

    const allowed = await verifyUploadPermission();

    setChecking(false);

    if (!allowed) {
      toast.error("You don't have permission to upload images.");
      return;
    }

    if (widgetRef.current) {
      return widgetRef.current.open();
    }

    widgetRef.current = window.cloudinary.createUploadWidget(
      {
        cloudName,
        uploadPreset: preset,
        sources: ["local", "url"],
        maxFiles: 1,
        maxFileSize: 5000000,
        clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
        styles: cloudinaryStyles(theme),
      },
      (err, res) => {
        if (err) {
          return toast.error("Upload failed.");
        }

        if (res?.event === "queues-start") {
          toggleLoad("upload", true);
        }

        if (res?.event === "success") {
          setProfileData((previous) => ({
            ...previous,
            image: res.info.secure_url,
            publicId: res.info.public_id,
          }));

          toast.success("Image uploaded.");
        }

        if (["queues-end", "close"].includes(res?.event)) {
          toggleLoad("upload", false);
        }
      },
    );

    widgetRef.current.open();
  }, [profileData.uid, widgetReady, theme]);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    if (!profileData.name.trim()) {
      return toast.error("Enter profile name.");
    }

    if (profileData.image && !profileData.publicId) {
      return toast.error("Upload image properly.");
    }

    toggleLoad("profile", true);

    try {
      const res = await axios.post(
        "/api/admin/adminusers/profile",
        {
          UID: profileData.uid,
          name: profileData.name.trim(),
          imageUrl: profileData.image,
          publicId: profileData.publicId,
        },
        { withCredentials: true },
      );

      if (res.data.success) {
        toast.success(res.data.msg || "Profile saved!");
      } else {
        toast.error(res.data.msg || "Failed to save profile.");
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to save.");
    } finally {
      toggleLoad("profile", false);
    }
  };

  const handleAddSubmit = async (event) => {
    event.preventDefault();

    // Check super-admin permission before creating an account.
    const allowed = await requireSuperAdmin("create admin accounts");

    if (!allowed) return;

    if (
      !addAdmin.name.trim() ||
      !addAdmin.email.trim() ||
      !addAdmin.password ||
      !addAdmin.role
    ) {
      return toast.error("Fill all fields.");
    }

    if (addAdmin.password.length < 8) {
      return toast.error("Password too short.");
    }

    toggleLoad("creating", true);

    try {
      const res = await axios.post(
        "/api/admin/adminusers/addAdmin",
        {
          name: addAdmin.name.trim(),
          email: addAdmin.email.trim(),
          password: addAdmin.password,
          role: addAdmin.role,
        },
        { withCredentials: true },
      );

      if (res.data.success) {
        toast.success("Admin created.");
        setAddAdmin(initialAdmin);
        setShowPassword({});
      } else {
        toast.error(res.data.msg || "Unable to create.");
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Unable to create.");
    } finally {
      toggleLoad("creating", false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    if (!changePassword.currentPassword || !changePassword.newPassword) {
      return toast.error("Fill both fields.");
    }

    if (changePassword.newPassword.length < 8) {
      return toast.error("Password too short.");
    }

    toggleLoad("password", true);

    try {
      const res = await axios.post(
        "/api/admin/adminusers/change-password",
        {
          currentPassword: changePassword.currentPassword,
          newPassword: changePassword.newPassword,
        },
        { withCredentials: true },
      );

      if (res.data.success) {
        toast.success("Password changed.");
        setChangePassword(initialPassword);
        setShowPassword({});
      } else {
        toast.error(res.data.msg || "Failed to change.");
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to change.");
    } finally {
      toggleLoad("password", false);
    }
  };

  if (isPageLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center bg-[var(--background)]">
        <Spinner />
      </div>
    );
  }

  /* -------------------------------- RENDER ---------------------------- */
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[var(--background)] px-2 py-2 text-[var(--foreground)] transition-colors duration-300">
      <Script
        src="https://upload-widget.cloudinary.com/latest/global/all.js"
        onReady={() => setWidgetReady(true)}
        onError={() => toast.error("Unable to load Cloudinary.")}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-[-8rem] -z-10 h-96 w-96 rounded-full bg-[var(--accent)]/8 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[35rem] left-[-10rem] -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-3xl"
      />

      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] shadow-sm">
              <ShieldCheck size={17} />
            </div>

            <span>Administration</span>
            <span className="opacity-50">/</span>

            <span className="font-medium text-[var(--foreground)]">
              User Security
            </span>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Sparkles size={18} className="text-[var(--accent)]" />

                <span className="text-xs font-bold tracking-[0.18em] text-[var(--accent)] uppercase">
                  Workspace Settings
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Admin Management
              </h1>

              <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
                Manage your profile, administrator accounts, and password
                security.
              </p>
            </div>
          </div>
        </header>

        {/* Tabs */}
        <div
          role="tablist"
          className="mb-6 [scrollbar-width:none] overflow-x-auto border-b border-[var(--border)] pb-2 [&::-webkit-scrollbar]:hidden"
        >
          <div className="flex min-w-full gap-2 sm:gap-3">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 sm:flex-1 sm:px-5 sm:py-3 ${
                  activeTab === tab.id
                    ? "bg-[var(--accent)] text-white shadow-[var(--accent)]/20 shadow-md"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--foreground)]"
                }`}
              >
                <tab.icon className="h-4 w-4 shrink-0" />

                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>

                {tab.id === "add" && !checkingSuperAdmin && !isSuperAdmin && (
                  <ShieldAlert size={13} className="text-amber-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Grid */}
        <div
          className={`grid items-start gap-6 transition-all duration-300 ${
            activeTab === "profile" || activeTab === "add"
              ? "lg:grid-cols-[minmax(0,1fr)_300px]"
              : "lg:grid-cols-1"
          }`}
        >
          <section className={CLASSES.card}>
            <div className="h-1 bg-gradient-to-r from-[var(--accent)] via-[#35B5B5] to-[var(--accent)]" />

            <div className="p-5 sm:p-8">
              {/* TAB 1: PROFILE */}
              {activeTab === "profile" && (
                <div className="animate-in fade-in duration-300">
                  <div className="mb-7 flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <UserRound size={23} />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold">Profile Settings</h2>
                    </div>
                  </div>

                  <form onSubmit={handleProfileSubmit} className="space-y-7">
                    {/* PROFILE PICTURE */}
                    <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--surface-soft)] via-[var(--surface)] to-[var(--surface-soft)] p-6 sm:p-7">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-[var(--accent)]/10 blur-3xl"
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-[var(--accent)]/5 blur-3xl"
                      />

                      <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-7">
                        <div className="group relative shrink-0">
                          <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[var(--accent)] via-[#35B5B5] to-[var(--accent)] opacity-80 blur-[2px]" />

                          <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--surface)] bg-[var(--accent-soft)] shadow-xl sm:h-36 sm:w-36">
                            {profileData.image ? (
                              <img
                                src={profileData.image}
                                alt="Profile"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--accent-soft)] to-[var(--surface-soft)]">
                                <UserRound
                                  size={56}
                                  className="text-[var(--accent)]/70"
                                  strokeWidth={1.5}
                                />
                              </div>
                            )}
                          </div>

                          <div className="absolute right-1 bottom-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--accent)] text-white shadow-md">
                            <Camera size={16} />
                          </div>
                        </div>

                        <div className="w-full flex-1 text-center sm:text-left">
                          <h3 className="text-base font-bold text-[var(--foreground)]">
                            Profile Picture
                          </h3>

                          <p className="mt-1.5 text-xs text-[var(--muted)]">
                            JPG, PNG or WEBP • Maximum 5 MB • Square images look
                            best
                          </p>

                          {!profileData.image && (
                            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-dashed border-[var(--accent)]/40 bg-[var(--accent-soft)]/50 px-3 py-1 text-xs font-medium text-[var(--accent)]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                              No picture uploaded yet
                            </div>
                          )}

                          <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
                            <button
                              type="button"
                              onClick={openCloudinary}
                              disabled={
                                !widgetReady || loadState.upload || checking
                              }
                              className={CLASSES.btn}
                            >
                              {loadState.upload || checking ? (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                              ) : (
                                <Upload size={17} />
                              )}

                              {checking
                                ? "Checking..."
                                : loadState.upload
                                  ? "Uploading..."
                                  : profileData.image
                                    ? "Change Picture"
                                    : "Upload Picture"}
                            </button>

                            {profileData.image && (
                              <button
                                type="button"
                                onClick={() =>
                                  setProfileData((previous) => ({
                                    ...previous,
                                    image: "",
                                    publicId: "",
                                  }))
                                }
                                className={`${CLASSES.btnSec} hover:border-red-400 hover:bg-red-50 hover:text-red-600`}
                              >
                                <Trash2 size={16} />
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className={CLASSES.label}>Profile Name</label>

                      <div className="group relative">
                        <UserRound
                          size={18}
                          className={`${CLASSES.icon} group-focus-within:text-[var(--accent)]`}
                        />

                        <input
                          type="text"
                          value={profileData.name}
                          onChange={(event) =>
                            setProfileData((previous) => ({
                              ...previous,
                              name: event.target.value,
                            }))
                          }
                          placeholder="Enter name"
                          required
                          className={CLASSES.input}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:justify-end">
                      <button
                        type="submit"
                        disabled={loadState.profile || loadState.upload}
                        className={CLASSES.btn}
                      >
                        <Save size={17} />
                        {loadState.profile ? "Saving..." : "Save Profile"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 2: ADD ADMIN */}
              {activeTab === "add" && (
                <div className="animate-in fade-in duration-300">
                  <div className="mb-7 flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <UserPlus size={23} />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold">
                        Create Administrator
                      </h2>
                    </div>
                  </div>

                  {checkingSuperAdmin ? (
                    <div className="flex min-h-64 items-center justify-center">
                      <Spinner />
                    </div>
                  ) : !isSuperAdmin ? (
                    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/30 bg-red-500/5 px-6 py-16 text-center">
                      <ShieldAlert
                        size={48}
                        className="text-red-500 opacity-70"
                      />

                      <h3 className="text-lg font-bold text-red-500">
                        Access Denied
                      </h3>

                      <p className="max-w-md text-sm text-[var(--muted)]">
                        Only <b className="text-red-500">Super Admin</b> can
                        create new administrator accounts. Please contact your
                        Super Admin if you need to add a new user.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleAddSubmit} className="space-y-5">
                      <div>
                        <label className={CLASSES.label}>Full Name</label>

                        <div className="group relative">
                          <UserRound
                            size={18}
                            className={`${CLASSES.icon} group-focus-within:text-[var(--accent)]`}
                          />

                          <input
                            name="name"
                            value={addAdmin.name}
                            onChange={handleAddChange}
                            placeholder="Enter name"
                            required
                            className={CLASSES.input}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={CLASSES.label}>Email Address</label>

                        <div className="group relative">
                          <Mail
                            size={18}
                            className={`${CLASSES.icon} group-focus-within:text-[var(--accent)]`}
                          />

                          <input
                            name="email"
                            type="email"
                            value={addAdmin.email}
                            onChange={handleAddChange}
                            placeholder="admin@example.com"
                            required
                            className={CLASSES.input}
                          />
                        </div>
                      </div>

                      <PwdInput
                        id="admin-password"
                        label="Password"
                        name="password"
                        val={addAdmin.password}
                        holder="Create password"
                        onChange={handleAddChange}
                        showPassword={showPassword}
                        togglePassword={togglePassword}
                      />

                      <div className="relative" ref={roleDropdownRef}>
                        <label className={CLASSES.label}>Admin Role</label>

                        <button
                          type="button"
                          onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                          className={`${CLASSES.input} flex w-full items-center justify-between text-left`}
                        >
                          <span>
                            {roles.find((role) => role.value === addAdmin.role)
                              ?.label || "Select role"}
                          </span>

                          <ChevronDown
                            size={18}
                            className={roleDropdownOpen ? "rotate-180" : ""}
                          />
                        </button>

                        {roleDropdownOpen && (
                          <div className="absolute right-0 bottom-full left-0 z-50 mb-2 w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-xl">
                            {roles.map((role) => (
                              <button
                                key={role.value}
                                type="button"
                                onClick={() => {
                                  setAddAdmin((previous) => ({
                                    ...previous,
                                    role: role.value,
                                  }));
                                  setRoleDropdownOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm hover:bg-[var(--accent-soft)] ${
                                  addAdmin.role === role.value
                                    ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                                    : ""
                                }`}
                              >
                                <span>{role.label}</span>

                                {addAdmin.role === role.value && (
                                  <Check
                                    size={17}
                                    className="text-[var(--accent)]"
                                  />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:justify-end">
                        <button
                          type="submit"
                          disabled={loadState.creating}
                          className={CLASSES.btn}
                        >
                          <UserPlus size={17} />
                          {loadState.creating ? "Creating..." : "Create Admin"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 3: PASSWORD */}
              {activeTab === "password" && (
                <div className="animate-in fade-in duration-300">
                  <div className="mb-7 flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <LockKeyhole size={23} />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold">Change Password</h2>
                    </div>
                  </div>

                  <form onSubmit={handlePasswordSubmit} className="space-y-5">
                    <PwdInput
                      id="curr-pwd"
                      label="Current Password"
                      name="currentPassword"
                      val={changePassword.currentPassword}
                      holder="Current password"
                      onChange={handlePasswordChange}
                      showPassword={showPassword}
                      togglePassword={togglePassword}
                    />

                    <PwdInput
                      id="new-pwd"
                      label="New Password"
                      name="newPassword"
                      val={changePassword.newPassword}
                      holder="New password"
                      onChange={handlePasswordChange}
                      showPassword={showPassword}
                      togglePassword={togglePassword}
                    />

                    <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:justify-end">
                      <button
                        type="submit"
                        disabled={loadState.password}
                        className={CLASSES.btn}
                      >
                        <LockKeyhole size={17} />
                        {loadState.password ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </section>

          {/* Right Sidebar */}
          {(activeTab === "profile" || activeTab === "add") && (
            <aside className="animate-in slide-in-from-right-4 space-y-5 duration-300">
              <div className={CLASSES.card}>
                <div className="h-1 bg-gradient-to-r from-[var(--accent)]/20 via-[var(--accent)] to-[var(--accent)]/20" />

                <div className="p-5 sm:p-6">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <ShieldCheck size={23} />
                  </div>

                  <span className="text-xs font-bold tracking-wider text-[var(--accent)] uppercase">
                    Workspace Guide
                  </span>

                  <h3 className="mt-2 text-lg font-bold">
                    {activeTab === "profile"
                      ? "Profile Management"
                      : "Account Management"}
                  </h3>

                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {activeTab === "profile"
                      ? "Personalize your administrator profile with a name and picture."
                      : "Create new accounts to allow team members access."}
                  </p>

                  <div className="my-5 border-t border-[var(--border)]" />

                  <ul className="space-y-4">
                    {(activeTab === "profile"
                      ? [
                          "Preview your picture before saving",
                          "Upload through Cloudinary",
                          "Maximum 5 MB limit",
                        ]
                      : [
                          "Use strong, unique passwords",
                          "Restrict administrator access",
                          "Never share login credentials",
                        ]
                    ).map((item) => (
                      <li key={item} className="group flex items-start gap-2.5">
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-[var(--accent)]"
                        />

                        <span className="text-sm text-[var(--muted)]">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}
