"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCheck,
  Globe,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  Phone,
  RefreshCw,
  Reply,
  Search,
  Trash2,
} from "lucide-react";

const FILTERS = [
  ["all", "All"],
  ["unread", "Unread"],
  ["read", "Read"],
];
const LANGS = { en: "English", ps: "پښتو", fa: "دری" };

const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 604800) return `${Math.floor(s / 86400)}d`;
  return new Date(d).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
const full = (d) =>
  new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

async function call(method, body, qs = "") {
  const r = await fetch(`/api/contact${qs}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Request failed");
}

export default function MessagesPage() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, unread: 0, count: 0 });
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setQuery(q.trim()), 350);
    return () => clearTimeout(id);
  }, [q]);

  const load = useCallback(
    async (p = 1) => {
      setLoading(true);
      setError("");
      try {
        const r = await fetch(
          `/api/contact?${new URLSearchParams({ filter, q: query, page: p })}`,
          {
            cache: "no-store",
          }
        );
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Could not load messages");
        setItems((prev) => (p === 1 ? d.items : [...prev, ...d.items]));
        setStats({ total: d.total, unread: d.unread, count: d.count });
        setPages(d.pages);
        setPage(p);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    },
    [filter, query]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const current = items.find((m) => m.id === active) || null;

  const setRead = async (m, read) => {
    if (m.read === read) return;
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, read } : x)));
    setStats((s) => ({ ...s, unread: Math.max(0, s.unread + (read ? -1 : 1)) }));
    try {
      await call("PATCH", { id: m.id, read });
    } catch (e) {
      setError(e.message);
      load(1);
    }
  };

  const open = (m) => {
    setActive(m.id);
    setConfirm(null);
    setRead(m, true);
  };

  const remove = async (m) => {
    if (confirm !== m.id) return setConfirm(m.id);
    setBusy(true);
    try {
      await call("DELETE", null, `?id=${m.id}`);
      setItems((l) => l.filter((x) => x.id !== m.id));
      setStats((s) => ({
        total: s.total - 1,
        count: s.count - 1,
        unread: m.read ? s.unread : Math.max(0, s.unread - 1),
      }));
      setActive(null);
      setConfirm(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const markAll = async () => {
    setBusy(true);
    try {
      await call("PATCH", { all: true });
      setItems((l) => l.map((x) => ({ ...x, read: true })));
      setStats((s) => ({ ...s, unread: 0 }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const btn =
    "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-site-surface bg-site-card px-4 text-sm font-medium text-site-text transition-colors hover:border-site-accent/60 hover:text-site-accent disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="space-y-5">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-site-text">Messages</h1>
          <p className="mt-1 text-sm text-site-muted">
            {stats.count} total ·{" "}
            <span className={stats.unread ? "font-semibold text-site-accent" : ""}>
              {stats.unread} unread
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => load(1)} disabled={loading} className={btn}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button onClick={markAll} disabled={busy || !stats.unread} className={btn}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        </div>
      </div>

      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-site-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, company, message…"
            className="h-10 w-full rounded-xl border border-site-surface bg-site-card ps-10 pe-3 text-sm text-site-text outline-none transition-colors placeholder:text-site-muted focus:border-site-accent"
          />
        </div>
        <div className="flex rounded-xl border border-site-surface bg-site-card p-1">
          {FILTERS.map(([k, label]) => (
            <button
              key={k}
              onClick={() => {
                setFilter(k);
                setActive(null);
              }}
              className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                filter === k ? "bg-site-accent text-white" : "text-site-muted hover:text-site-text"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.4fr)]">
        {/* list */}
        <div
          className={`overflow-hidden rounded-2xl border border-site-surface bg-site-card ${
            current ? "hidden lg:block" : ""
          }`}
        >
          <div className="max-h-[calc(100svh-17rem)] min-h-[320px] overflow-y-auto">
            {loading && !items.length ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="flex animate-pulse gap-3 border-b border-site-surface p-4">
                  <div className="h-11 w-11 rounded-full bg-site-surface" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-1/3 rounded bg-site-surface" />
                    <div className="h-3 w-2/3 rounded bg-site-surface" />
                  </div>
                </div>
              ))
            ) : !items.length ? (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 p-8 text-center text-site-muted">
                <Inbox className="h-10 w-10 opacity-60" />
                <p className="text-sm">
                  {query || filter !== "all" ? "No messages match." : "No messages yet."}
                </p>
              </div>
            ) : (
              <>
                {items.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => open(m)}
                    className={`flex w-full cursor-pointer items-start gap-3 border-b border-site-surface p-4 text-start transition-colors hover:bg-site-surface/40 ${
                      active === m.id ? "bg-site-accent/10" : ""
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold uppercase ${
                        m.read
                          ? "bg-site-surface text-site-muted"
                          : "bg-site-accent/15 text-site-accent"
                      }`}
                    >
                      {m.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={`truncate text-sm ${m.read ? "text-site-text" : "font-bold text-site-text"}`}
                        >
                          {m.name}
                        </span>
                        <span className="shrink-0 text-xs text-site-muted">{ago(m.createdAt)}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-site-text/90">
                        {m.subject || m.company || m.email}
                      </span>
                      <span dir="auto" className="mt-0.5 block truncate text-xs text-site-muted">
                        {m.message}
                      </span>
                    </span>
                    {!m.read && (
                      <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-site-accent" />
                    )}
                  </button>
                ))}
                {page < pages && (
                  <button
                    onClick={() => load(page + 1)}
                    disabled={loading}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 p-4 text-sm font-medium text-site-accent hover:bg-site-surface/40 disabled:opacity-50"
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />} Load more
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* detail */}
        <div
          className={`rounded-2xl border border-site-surface bg-site-card ${current ? "" : "hidden lg:block"}`}
        >
          {!current ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 p-8 text-center text-site-muted">
              <Mail className="h-10 w-10 opacity-60" />
              <p className="text-sm">Select a message to read it.</p>
            </div>
          ) : (
            <div className="flex max-h-[calc(100svh-17rem)] min-h-[320px] flex-col overflow-y-auto p-5 sm:p-7">
              <button
                onClick={() => setActive(null)}
                className="mb-4 inline-flex w-fit cursor-pointer items-center gap-2 text-sm text-site-muted hover:text-site-accent lg:hidden"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back
              </button>

              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-site-accent/15 text-xl font-bold uppercase text-site-accent">
                  {current.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-xl font-bold text-site-text">{current.name}</h2>
                  {current.company && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-site-muted">
                      <Building2 className="h-3.5 w-3.5" /> {current.company}
                    </p>
                  )}
                  <p className="mt-0.5 text-xs text-site-muted">{full(current.createdAt)}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    current.read
                      ? "bg-site-surface text-site-muted"
                      : "bg-site-accent/15 text-site-accent"
                  }`}
                >
                  {current.read ? "Read" : "New"}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 text-sm">
                <a
                  href={`mailto:${current.email}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-site-surface/60 px-3 py-1.5 text-site-text hover:text-site-accent"
                >
                  <Mail className="h-4 w-4" /> {current.email}
                </a>
                {current.phone && (
                  <a
                    href={`tel:${current.phone}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-site-surface/60 px-3 py-1.5 text-site-text hover:text-site-accent"
                  >
                    <Phone className="h-4 w-4" /> {current.phone}
                  </a>
                )}
                <span className="inline-flex items-center gap-2 rounded-lg bg-site-surface/60 px-3 py-1.5 text-site-muted">
                  <Globe className="h-4 w-4" /> {LANGS[current.lang] || current.lang}
                </span>
              </div>

              {current.subject && (
                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-site-muted">
                  Subject
                  <span className="mt-1 block text-base font-semibold normal-case tracking-normal text-site-text">
                    {current.subject}
                  </span>
                </p>
              )}

              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-site-muted">
                Project details
              </p>
              <p
                dir="auto"
                className="mt-2 flex-1 whitespace-pre-wrap break-words rounded-xl border border-site-surface bg-site-bg/50 p-4 text-[15px] leading-7 text-site-text"
              >
                {current.message}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <a
                  href={`mailto:${current.email}?subject=${encodeURIComponent(
                    "Re: " + (current.subject || "Your message")
                  )}`}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-site-button px-5 text-sm font-semibold text-white transition-colors hover:bg-site-button-hover"
                >
                  <Reply className="h-4 w-4" /> Reply
                </a>
                <button onClick={() => setRead(current, !current.read)} className={btn}>
                  {current.read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                  {current.read ? "Mark unread" : "Mark read"}
                </button>
                <button
                  onClick={() => remove(current)}
                  disabled={busy}
                  onBlur={() => setConfirm(null)}
                  className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors disabled:opacity-50 ${
                    confirm === current.id
                      ? "border-red-500 bg-red-500 text-white"
                      : "border-site-surface text-red-500 hover:border-red-500/60"
                  }`}
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  {confirm === current.id ? "Click again to delete" : "Delete"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
