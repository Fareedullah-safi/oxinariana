// app/admin/appointments/page.jsx
"use client";

import Spinner from "@/app/Components/Admin/Spinner";
import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Sparkles,
  Stethoscope,
  Trash2,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const API = "/api/admin/kliniko-appointments";

// Safe date formatter
function formatDate(dateValue) {
  if (!dateValue) return "Recently";
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AppointmentsAdmin() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState("");

  // Load appointments
  async function load(signal) {
    setLoading(true);
    setError("");

    try {
      let response = await fetch(API, {
        cache: "no-store",
        signal,
      });

      // Fallback endpoint if API naming differs
      if (response.status === 404) {
        response = await fetch("/api/appointments", {
          cache: "no-store",
          signal,
        });
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not load requests.");
      }

      const dataItems = Array.isArray(result)
        ? result
        : result.data || result.appointments || [];

      setRows(dataItems);
    } catch (err) {
      if (!signal?.aborted) {
        setError(err.message || "Failed to load appointment requests.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, []);

  // Delete appointment
  async function remove(id) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this appointment request?",
    );
    if (!confirmed) return;

    setDeleting(id);

    try {
      let response = await fetch(API + "?id=" + encodeURIComponent(id), {
        method: "DELETE",
      });

      if (response.status === 404) {
        response = await fetch(
          `/api/appointments?id=${encodeURIComponent(id)}`,
          {
            method: "DELETE",
          },
        );
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed.");
      }

      setRows((current) => current.filter((row) => row._id !== id));
      toast.success("Appointment request deleted successfully.");
    } catch (err) {
      toast.error(err.message || "Delete failed.");
    } finally {
      setDeleting("");
    }
  }

  // Filter rows across all patient fields
  const filteredRows = rows.filter((row) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;

    const patientName =
      `${row.name || ""} ${row.firstName || ""} ${row.lastName || ""}`.toLowerCase();
    const email = (row.email || "").toLowerCase();
    const phone = (row.phone || "").toLowerCase();
    const department = (row.department || row.service || "").toLowerCase();
    const doctor = (row.doctorName || "").toLowerCase();
    const message = (row.message || "").toLowerCase();

    return (
      patientName.includes(q) ||
      email.includes(q) ||
      phone.includes(q) ||
      department.includes(q) ||
      doctor.includes(q) ||
      message.includes(q)
    );
  });

  return (
    <div className="w-full space-y-4 text-[var(--foreground,#0c1e40)] dark:text-slate-100">
      {/* --- Top Header Card --- */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] p-4 shadow-xs sm:flex-row sm:items-center sm:p-5 dark:border-slate-800/80 dark:bg-[#0c162d]">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0c1e40] text-teal-400 shadow-sm dark:bg-slate-800/90 dark:text-teal-300">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Appointment Requests
              </h1>
              <span className="hidden items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-[#0d9990] sm:inline-flex dark:bg-teal-950/60 dark:text-teal-300">
                <Sparkles className="h-3 w-3" /> Live Booking
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              View and manage incoming patient appointment requests
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => load()}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-50 sm:self-auto dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-[#0d9990] dark:text-teal-400 ${loading ? "animate-spin" : ""}`}
          />
          <span>Refresh List</span>
        </button>
      </div>

      {/* --- Search Bar & Total Counter Row --- */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search by patient, doctor, department, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] py-2.5 pr-4 pl-10 text-xs text-slate-900 placeholder-slate-400 shadow-2xs focus:border-[#4b57ee] focus:ring-2 focus:ring-[#0c1e40]/10 focus:outline-none sm:text-sm dark:border-slate-800/80 dark:bg-[#0c162d] dark:text-white dark:placeholder-slate-500 dark:focus:ring-teal-500/20"
          />
        </div>

        <span className="self-start rounded-lg border border-[#d9ebe9] bg-[#eef7f6] px-3 py-1 text-xs font-bold text-[#0d9990] sm:self-auto dark:border-teal-900/40 dark:bg-teal-950/40 dark:text-teal-300">
          Total Requests: {rows.length}
        </span>
      </div>

      {/* --- Error Banner --- */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 sm:text-sm dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-400">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
          <p>{error}</p>
        </div>
      )}

      {/* --- Loading State --- */}
      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] p-12 shadow-xs dark:border-slate-800/80 dark:bg-[#0c162d]">
          <Spinner />
        </div>
      ) : filteredRows.length === 0 ? (
        /* --- Empty State --- */
        <div className="space-y-2.5 rounded-2xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] p-12 text-center shadow-xs dark:border-slate-800/80 dark:bg-[#0c162d]">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            No requests found
          </h3>
          <p className="mx-auto max-w-sm text-xs text-slate-400 dark:text-slate-500">
            {search
              ? "No appointment records match your search criteria."
              : "No appointment requests have been submitted yet."}
          </p>
        </div>
      ) : (
        /* --- Appointment Cards Grid --- */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredRows.map((row) => {
            const patientName =
              row.name ||
              `${row.firstName || ""} ${row.lastName || ""}`.trim() ||
              row.email?.split("@")[0] ||
              "Patient Request";

            const department =
              row.department || row.service || "General Consultation";
            const dateDisplay = formatDate(row.date || row.createdAt);
            const isDeleting = deleting === row._id;

            return (
              <article
                key={row._id}
                className="flex flex-col justify-between space-y-4 rounded-2xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] p-4 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:shadow-sm sm:p-5 dark:border-slate-800/80 dark:bg-[#0c162d] dark:hover:border-slate-700"
              >
                <div className="space-y-3">
                  {/* Department & Date */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9ebe9] bg-[#eef7f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#0d9990] dark:border-teal-900/50 dark:bg-teal-950/50 dark:text-teal-300">
                      <Stethoscope className="h-3 w-3" />
                      <span>{department}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      <Clock className="h-3 w-3" />
                      <span>{dateDisplay}</span>
                    </span>
                  </div>

                  {/* Patient Name */}
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                    <User className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <span>{patientName}</span>
                  </h2>

                  {/* Contact Links & Doctor */}
                  <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                    {row.email && (
                      <a
                        href={`mailto:${row.email}`}
                        className="inline-flex items-center gap-1.5 font-medium text-[#0d9990] hover:underline dark:text-teal-400"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{row.email}</span>
                      </a>
                    )}

                    {row.phone && (
                      <a
                        href={`tel:${row.phone}`}
                        className="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-[#0c1e40] dark:text-slate-400 dark:hover:text-white"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span>{row.phone}</span>
                      </a>
                    )}

                    {row.doctorName && (
                      <div className="inline-flex items-center gap-1.5 pt-0.5 text-slate-600 sm:col-span-2 dark:text-slate-300">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                        <span>
                          Doctor:{" "}
                          <strong className="text-slate-900 dark:text-white">
                            {row.doctorName}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Patient Message Note */}
                  {row.message && (
                    <div className="rounded-xl border border-slate-100 bg-[#f8fbfa] p-3 text-xs text-slate-700 sm:text-sm dark:border-slate-800/80 dark:bg-[#070e1f] dark:text-slate-300">
                      <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                        <MessageSquare className="h-3 w-3 text-[#0d9990] dark:text-teal-400" />
                        <span>Patient Note:</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {row.message}
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom Row: Delete Action */}
                <div className="flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800/80">
                  <button
                    type="button"
                    disabled={Boolean(deleting)}
                    onClick={() => remove(row._id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isDeleting ? "Deleting…" : "Delete Request"}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
