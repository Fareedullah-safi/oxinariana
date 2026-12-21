// app/admin/message/page.jsx
"use client";

import Spinner from "@/app/Components/Admin/Spinner";
import {
  AlertCircle,
  Clock,
  ExternalLink,
  Inbox,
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

// Safe date formatter
function formatDate(dateValue) {
  if (!dateValue) return "Recently";
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Fetch messages from /api/messages (with fallback to /api/admin/kliniko-appointments)
  const fetchMessages = async (signal) => {
    setLoading(true);
    setError("");

    try {
      let res = await fetch("/api/messages", {
        cache: "no-store",
        signal,
      });

      if (res.status === 404) {
        res = await fetch("/api/admin/kliniko-appointments", {
          cache: "no-store",
          signal,
        });
      }

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Failed to load inquiries.");
      }

      const items = Array.isArray(result)
        ? result
        : result.messages || result.data || [];

      setMessages(items);
    } catch (err) {
      if (!signal?.aborted) {
        console.error("Messages fetch error:", err);
        setError(err.message || "Failed to load messages.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(controller.signal);
    return () => controller.abort();
  }, []);

  // Delete message handler
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this message?",
    );
    if (!confirmDelete) return;

    setDeletingId(id);

    try {
      let res = await fetch(`/api/messages?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      if (res.status === 404) {
        res = await fetch(
          `/api/admin/kliniko-appointments?id=${encodeURIComponent(id)}`,
          { method: "DELETE" },
        );
      }

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Failed to delete message.");
      }

      setMessages((prev) => prev.filter((msg) => msg._id !== id));
      toast.success("Message deleted successfully.");
    } catch (err) {
      toast.error(err.message || "Failed to delete message.");
    } finally {
      setDeletingId(null);
    }
  };

  // Search filter
  const filteredMessages = messages.filter((msg) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;

    const patientName =
      `${msg.name || ""} ${msg.firstName || ""} ${msg.lastName || ""}`.toLowerCase();
    const email = (msg.email || "").toLowerCase();
    const service = (msg.service || msg.department || "").toLowerCase();
    const message = (msg.message || "").toLowerCase();
    const phone = (msg.phone || "").toLowerCase();

    return (
      patientName.includes(q) ||
      email.includes(q) ||
      service.includes(q) ||
      message.includes(q) ||
      phone.includes(q)
    );
  });

  return (
    <div className="w-full space-y-4 text-[var(--foreground,#0c1e40)] dark:text-slate-100">
      {/* --- Top Header Banner --- */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] p-4 shadow-xs sm:flex-row sm:items-center sm:p-5 dark:border-slate-800/80 dark:bg-[#0c162d]">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0c1e40] text-teal-400 shadow-sm dark:bg-slate-800/90 dark:text-teal-300">
            <Inbox className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Client Inquiries
              </h1>
              <span className="hidden items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-[#0d9990] sm:inline-flex dark:bg-teal-950/60 dark:text-teal-300">
                <Sparkles className="h-3 w-3" /> Live Inbox
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              View and manage incoming contact requests & patient inquiries
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchMessages()}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-50 sm:self-auto dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-[#0d9990] dark:text-teal-400 ${loading ? "animate-spin" : ""}`}
          />
          <span>Refresh Inbox</span>
        </button>
      </div>

      {/* --- Search Bar & Total Counter Row --- */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search by patient name, email, service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] py-2.5 pr-4 pl-10 text-xs text-slate-900 placeholder-slate-400 shadow-2xs focus:border-[#4b57ee] focus:ring-2 focus:ring-[#0c1e40]/10 focus:outline-none sm:text-sm dark:border-slate-800/80 dark:bg-[#0c162d] dark:text-white dark:placeholder-slate-500 dark:focus:ring-teal-500/20"
          />
        </div>

        <span className="self-start rounded-lg border border-[#d9ebe9] bg-[#eef7f6] px-3 py-1 text-xs font-bold text-[#0d9990] sm:self-auto dark:border-teal-900/40 dark:bg-teal-950/40 dark:text-teal-300">
          Total Messages: {messages.length}
        </span>
      </div>

      {/* --- Error State --- */}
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
      ) : filteredMessages.length === 0 ? (
        /* --- Empty State --- */
        <div className="space-y-2.5 rounded-2xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] p-12 text-center shadow-xs dark:border-slate-800/80 dark:bg-[#0c162d]">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            No messages found
          </h3>
          <p className="mx-auto max-w-sm text-xs text-slate-400 dark:text-slate-500">
            {search
              ? "No inquiries match your search criteria."
              : "Your inbox is currently empty. Incoming inquiries will appear here."}
          </p>
        </div>
      ) : (
        /* --- Messages Grid --- */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredMessages.map((msg) => {
            const patientName =
              msg.name ||
              `${msg.firstName || ""} ${msg.lastName || ""}`.trim() ||
              msg.email?.split("@")[0] ||
              "Patient Inquiry";

            const serviceName =
              msg.service || msg.department || "General Consultation";

            const dateString = formatDate(msg.createdAt || msg.date);
            const isDeleting = deletingId === msg._id;

            return (
              <div
                key={msg._id}
                className="flex flex-col justify-between space-y-4 rounded-2xl border border-[var(--border,#e2e8f0)] bg-[var(--surface,#ffffff)] p-4 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:shadow-sm sm:p-5 dark:border-slate-800/80 dark:bg-[#0c162d] dark:hover:border-slate-700"
              >
                <div className="space-y-3">
                  {/* Service badge & Date */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9ebe9] bg-[#eef7f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#0d9990] dark:border-teal-900/50 dark:bg-teal-950/50 dark:text-teal-300">
                      <Stethoscope className="h-3 w-3" />
                      <span>{serviceName}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      <Clock className="h-3 w-3" />
                      <span>{dateString}</span>
                    </span>
                  </div>

                  {/* Patient Name */}
                  <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                    <User className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <span>{patientName}</span>
                  </h3>

                  {/* Contact Links */}
                  <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs">
                    {msg.email && (
                      <a
                        href={`mailto:${msg.email}`}
                        className="inline-flex items-center gap-1 font-medium text-[#0d9990] transition-colors hover:text-[#0b7e77] dark:text-teal-400 dark:hover:text-teal-300"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>{msg.email}</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    )}

                    {msg.phone && (
                      <a
                        href={`tel:${msg.phone}`}
                        className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-[#0c1e40] dark:text-slate-400 dark:hover:text-white"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>{msg.phone}</span>
                      </a>
                    )}
                  </div>

                  {/* Message Body */}
                  {msg.message && (
                    <div className="rounded-xl border border-slate-100 bg-[#f8fbfa] p-3 text-xs text-slate-700 sm:text-sm dark:border-slate-800/80 dark:bg-[#070e1f] dark:text-slate-300">
                      <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                        <MessageSquare className="h-3 w-3 text-[#0d9990] dark:text-teal-400" />
                        <span>Message:</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom Bar: Delete Action */}
                <div className="flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => handleDelete(msg._id)}
                    disabled={isDeleting}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isDeleting ? "Deleting..." : "Delete Message"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
