"use client";

import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  SECTIONS,
  blankCard,
  cld,
  normalize,
  strip,
  tr,
  uid,
  validate,
} from "@/Lib/admin/sections";
import { pickImages, preloadCloudinary } from "@/app/components/Admin/cloudinary";

const RichTextEditor = dynamic(() => import("@/app/components/Admin/RichTextEditor"), {
  ssr: false,
  loading: () => <div className="rte" style={{ minHeight: 190 }} />,
});

/* ───────── helpers ───────── */
async function api(url, opts) {
  const r = await fetch(url, { cache: "no-store", ...opts });
  const j = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Object.assign(new Error(j.error || j.message || `Error ${r.status}`), {
      status: r.status,
      errors: j.errors,
    });
  return j;
}
const apply = (v, prev) => (typeof v === "function" ? v(prev) : v); // setters accept a value or (prev) => next
const toUrls = (r) =>
  []
    .concat(r || [])
    .map((x) => (typeof x === "string" ? x : x?.secure_url || x?.url))
    .filter(Boolean);
const ALWAYS_WIDE = ["image", "gallery", "links", "video"];

function usePick() {
  const [busy, setBusy] = useState(false);
  const pick = useCallback((opts, done) => {
    try {
      pickImages({ ...opts, onBusy: setBusy, onDone: (res) => done(toUrls(res)) });
    } catch {
      setBusy(false);
      toast.error("Could not open the uploader");
    }
  }, []);
  return [busy, pick];
}

function UploadButton({ busy, onClick, children }) {
  return (
    <button type="button" className="a-btn" aria-busy={busy} disabled={busy} onClick={onClick}>
      {busy ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
      {busy ? "Opening…" : children}
    </button>
  );
}

/* ───────── special fields ───────── */
function ImageField({ f, value, onChange }) {
  const [busy, pick] = usePick();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="a-thumb grid h-20 w-32 shrink-0 place-items-center overflow-hidden">
        {value ? (
          <img src={cld(value, 320)} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="a-muted">No image</span>
        )}
      </div>
      <UploadButton
        busy={busy}
        onClick={() => pick({ multiple: false, ratio: f.ratio }, ([u]) => u && onChange(u))}
      >
        {value ? "Replace image" : "Upload & crop"}
      </UploadButton>
      {value && (
        <button
          type="button"
          className="a-ico"
          aria-label="Remove image"
          onClick={() => onChange("")}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

function GalleryField({ f, value, onChange }) {
  const [busy, pick] = usePick();
  const list = Array.isArray(value) ? value : [];
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-3">
        {list.map((u, i) => (
          <div key={u + i} className="a-thumb relative h-20 w-28 overflow-hidden">
            <img src={cld(u, 240)} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              className="a-ico absolute right-1 top-1 !p-1"
              aria-label="Remove"
              onClick={() => onChange((p) => (p || []).filter((_, j) => j !== i))}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
      <UploadButton
        busy={busy}
        onClick={() =>
          pick(
            { multiple: true, ratio: f.ratio },
            (urls) => urls.length && onChange((p) => [...(p || []), ...urls])
          )
        }
      >
        Add images
      </UploadButton>
    </div>
  );
}

/* one video: upload from PC → saved in public/videos → old one deleted by the server */
const VIDEO_MAX = 100 * 1024 * 1024; // 100 MB

function VideoField({ value, onChange }) {
  const { section } = useParams(); // "home" on /admin/content/home
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets you pick the same file again
    if (!file || busy) return;

    if (!/^video\/(mp4|webm)$/.test(file.type)) return toast.error("Only MP4 or WebM videos");
    if (file.size > VIDEO_MAX) return toast.error("Video is larger than 100 MB");

    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("section", section);
      const j = await api("/api/video", { method: "POST", body });
      onChange(j.url);
      toast.success("Video uploaded. The website is updated.");
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {value && (
        <video
          key={value}
          src={value}
          className="max-h-56 rounded-lg bg-black"
          controls
          muted
          playsInline
          preload="metadata"
        />
      )}
      <input ref={input} type="file" accept="video/mp4,video/webm" hidden onChange={upload} />
      <button
        type="button"
        className="a-btn"
        aria-busy={busy}
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {busy ? "Uploading…" : value ? "Replace video" : "Upload video"}
      </button>
      <p className="a-muted text-xs">
        MP4 or WebM, up to 100 MB. The website updates as soon as the upload finishes.
      </p>
    </div>
  );
}

function LinksField({ value, onChange, lang, dir }) {
  const mod = (fn) => onChange((p) => fn(Array.isArray(p) ? p : []));
  const list = Array.isArray(value) ? value : [];
  const edit = (id, patch) => mod((l) => l.map((x) => (x.id === id ? { ...x, ...patch(x) } : x)));
  const move = (i, d) =>
    mod((l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const n = [...l];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  return (
    <div className="space-y-2">
      {list.map((x, i) => (
        <div key={x.id} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
          <input
            className="a-inp"
            dir={dir}
            aria-label="Label"
            placeholder={`Label (${lang})`}
            value={x.label?.[lang] ?? ""}
            onChange={(e) => edit(x.id, (o) => ({ label: { ...o.label, [lang]: e.target.value } }))}
          />
          <input
            className="a-inp"
            dir="ltr"
            aria-label="Link"
            placeholder="/page or https://…"
            value={x.href}
            onChange={(e) => edit(x.id, () => ({ href: e.target.value }))}
          />
          <div className="flex gap-1">
            <button
              type="button"
              className="a-ico"
              aria-label="Move up"
              onClick={() => move(i, -1)}
            >
              <ArrowUp size={14} />
            </button>
            <button
              type="button"
              className="a-ico"
              aria-label="Move down"
              onClick={() => move(i, 1)}
            >
              <ArrowDown size={14} />
            </button>
            <button
              type="button"
              className="a-ico"
              aria-label="Delete"
              onClick={() => mod((l) => l.filter((y) => y.id !== x.id))}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="a-btn"
        onClick={() => mod((l) => [...l, { id: uid(), label: {}, href: "" }])}
      >
        <Plus size={16} /> Add link
      </button>
    </div>
  );
}

/* ───────── one field ───────── */
const Field = memo(function Field({ f, value, onChange, lang, dir }) {
  const set = (v) => onChange(f.key, v);
  const perLang = f.type === "ltext" || f.type === "links";
  const wide =
    f.wide ?? (ALWAYS_WIDE.includes(f.type) || (f.type === "ltext" && (f.rich || f.multiline)));
  let input;

  switch (f.type) {
    case "ltext": {
      const cur = value?.[lang] ?? "";
      const setL = (s) => onChange(f.key, (p) => ({ ...(p || {}), [lang]: s }));
      const hint = f.placeholder || (lang !== "en" ? strip(value?.en) : "");
      if (f.rich) {
        input = (
          <RichTextEditor
            value={cur}
            onChange={setL}
            placeholder={hint || `${f.label} (${lang})`}
            variant={f.line ? "line" : "full"}
            dir={dir}
            max={f.max}
          />
        );
      } else if (f.multiline) {
        input = (
          <textarea
            className="a-inp"
            rows={3}
            dir={dir}
            maxLength={f.max}
            value={cur}
            placeholder={hint}
            onChange={(e) => setL(e.target.value)}
          />
        );
      } else {
        input = (
          <input
            className="a-inp"
            dir={dir}
            maxLength={f.max}
            value={cur}
            placeholder={hint}
            onChange={(e) => setL(e.target.value)}
          />
        );
      }
      break;
    }
    case "select":
      input = (
        <select className="a-inp" value={value ?? ""} onChange={(e) => set(e.target.value)}>
          {f.choices.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      );
      break;
    case "image":
      input = <ImageField f={f} value={value} onChange={set} />;
      break;
    case "gallery":
      input = <GalleryField f={f} value={value} onChange={set} />;
      break;
    case "video":
      input = <VideoField value={value} onChange={set} />;
      break;
    case "links":
      input = <LinksField value={value} onChange={set} lang={lang} dir={dir} />;
      break;
    case "number":
      input = (
        <input
          className="a-inp"
          type="number"
          min={f.min}
          max={f.max}
          value={value ?? ""}
          onChange={(e) => set(e.target.value === "" ? "" : Number(e.target.value))}
        />
      );
      break;
    case "date":
      input = (
        <input
          className="a-inp"
          type="date"
          value={value ?? ""}
          onChange={(e) => set(e.target.value)}
        />
      );
      break;
    case "email":
      input = (
        <input
          className="a-inp"
          type="email"
          dir="ltr"
          value={value ?? ""}
          placeholder={f.placeholder}
          onChange={(e) => set(e.target.value)}
        />
      );
      break;
    case "link":
      input = (
        <input
          className="a-inp"
          dir="ltr"
          value={value ?? ""}
          placeholder={f.placeholder || "/page · #section · https://…"}
          onChange={(e) => set(e.target.value)}
        />
      );
      break;
    default:
      input = (
        <input
          className="a-inp"
          maxLength={f.max}
          value={value ?? ""}
          placeholder={f.placeholder}
          onChange={(e) => set(e.target.value)}
        />
      );
  }

  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <span className="a-lab">
        {f.label}
        {f.required && " *"}
        {perLang && <span className="ms-2 normal-case opacity-70">· {lang.toUpperCase()}</span>}
      </span>
      {input}
      {f.hint && <p className="a-muted mt-1 text-xs">{f.hint}</p>}
    </div>
  );
});

/* ───────── one card (menu item, post, client…) ───────── */
const CardEditor = memo(function CardEditor({
  def,
  card,
  index,
  total,
  lang,
  dir,
  autoOpen,
  onChange,
  onMove,
  onRemove,
}) {
  const [open, setOpen] = useState(autoOpen || total <= 6);
  const set = useCallback((k, v) => onChange(card.id, k, v), [onChange, card.id]);
  const title = strip(tr(card[def.labelKey], lang)) || `${def.cardName || "Item"} ${index + 1}`;

  return (
    <div className="a-card">
      <div className="flex items-center gap-2 p-3">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2 text-start"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <ChevronDown
            size={16}
            className={`shrink-0 transition-transform ${open ? "" : "-rotate-90"}`}
          />
          <span className="a-muted shrink-0">{String(index + 1).padStart(2, "0")}</span>
          <span className="truncate font-medium">{title}</span>
        </button>
        <button
          type="button"
          className="a-ico"
          aria-label="Move up"
          disabled={index === 0}
          onClick={() => onMove(card.id, -1)}
        >
          <ArrowUp size={14} />
        </button>
        <button
          type="button"
          className="a-ico"
          aria-label="Move down"
          disabled={index === total - 1}
          onClick={() => onMove(card.id, 1)}
        >
          <ArrowDown size={14} />
        </button>
        <button
          type="button"
          className="a-ico"
          aria-label="Delete"
          onClick={() => onRemove(card.id)}
        >
          <Trash2 size={14} />
        </button>
      </div>
      {open && (
        <div
          className="grid gap-5 border-t p-4 sm:grid-cols-2"
          style={{ borderColor: "var(--border)" }}
        >
          {def.cardFields.map((f) => (
            <Field key={f.key} f={f} value={card[f.key]} onChange={set} lang={lang} dir={dir} />
          ))}
        </div>
      )}
    </div>
  );
});

/* ───────── the page ───────── */
export default function Page() {
  const { section } = useParams();
  return <Editor key={section} section={section} />;
}

function Editor({ section }) {
  const def = SECTIONS[section];
  const draftKey = `admin-draft-${section}`;

  const [data, setData] = useState(null);
  const [rev, setRev] = useState(0);
  const [langs, setLangs] = useState([{ code: "en", label: "English", dir: "ltr" }]);
  const [lang, setLang] = useState("en");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState([]);
  const [lastAdded, setLastAdded] = useState(null);

  const live = useRef({});
  const savingRef = useRef(false);
  useEffect(() => {
    live.current = { data, rev, dirty };
  });
  useEffect(() => {
    preloadCloudinary?.();
  }, []);

  const dir = langs.find((l) => l.code === lang)?.dir || "ltr";
  const hasLang = [...(def?.fields || []), ...(def?.cardFields || [])].some(
    (f) => f.type === "ltext" || f.type === "links"
  );

  /* load */
  const load = useCallback(async () => {
    if (!def) return;
    setError("");
    setData(null);
    try {
      const [rec, site] = await Promise.all([
        api(`/api/sections/${section}`),
        api("/api/site").catch(() => null),
      ]);
      const clean = normalize(section, rec);
      setData(clean);
      setRev(rec.revision || 0);
      setDirty(false);
      setErrors([]);

      if (site?.languages?.length) {
        setLangs(site.languages);
        const saved = localStorage.getItem("admin_edit_lang");
        setLang(site.languages.some((l) => l.code === saved) ? saved : site.languages[0].code);
      }

      try {
        const d = JSON.parse(localStorage.getItem(draftKey) || "null");
        if (
          d &&
          d.rev === (rec.revision || 0) &&
          JSON.stringify(d.data) !== JSON.stringify(clean)
        ) {
          toast(`Unsaved draft from ${new Date(d.at).toLocaleString()}`, {
            duration: 20000,
            action: {
              label: "Restore",
              onClick: () => {
                setData(normalize(section, d.data));
                setDirty(true);
              },
            },
            cancel: { label: "Discard", onClick: () => localStorage.removeItem(draftKey) },
          });
        }
      } catch {}
    } catch (e) {
      setError(e.message || "Could not load");
    }
  }, [def, section, draftKey]);

  useEffect(() => {
    load();
  }, [load]);

  /* draft every 30s + warn before leaving */
  useEffect(() => {
    const t = setInterval(() => {
      const { data, rev, dirty } = live.current;
      if (dirty && data)
        try {
          localStorage.setItem(draftKey, JSON.stringify({ data, rev, at: Date.now() }));
        } catch {}
    }, 30000);
    return () => clearInterval(t);
  }, [draftKey]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  /* edits (stable functions so memoized fields don't re-render) */
  const patch = useCallback((fn) => {
    setData(fn);
    setDirty(true);
  }, []);
  const setValue = useCallback(
    (key, v) =>
      patch((d) => ({ ...d, content: { ...d.content, [key]: apply(v, d.content[key]) } })),
    [patch]
  );
  const setCardValue = useCallback(
    (id, key, v) =>
      patch((d) => ({
        ...d,
        cards: d.cards.map((c) => (c.id === id ? { ...c, [key]: apply(v, c[key]) } : c)),
      })),
    [patch]
  );
  const moveCard = useCallback(
    (id, step) =>
      patch((d) => {
        const i = d.cards.findIndex((c) => c.id === id);
        const j = i + step;
        if (i < 0 || j < 0 || j >= d.cards.length) return d;
        const cards = [...d.cards];
        [cards[i], cards[j]] = [cards[j], cards[i]];
        return { ...d, cards };
      }),
    [patch]
  );
  const removeCard = useCallback(
    (id) => {
      if (confirm("Delete this item?"))
        patch((d) => ({ ...d, cards: d.cards.filter((c) => c.id !== id) }));
    },
    [patch]
  );
  const addCard = () => {
    const c = blankCard(def);
    patch((d) => ({ ...d, cards: [...d.cards, c] }));
    setLastAdded(c.id);
  };

  /* save */
  const save = useCallback(async () => {
    if (savingRef.current || !live.current.data) return;
    const { data: snap, rev: r } = live.current;
    const errs = validate(section, snap);
    setErrors(errs);
    if (errs.length) return toast.error(errs[0]);

    savingRef.current = true;
    setSaving(true);
    try {
      const j = await api(`/api/sections/${section}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: snap.content, cards: snap.cards, revision: r }),
      });
      if (typeof j.revision !== "number")
        throw new Error("Server did not confirm the save. Check the API route.");
      setRev(j.revision);
      setDirty(live.current.data !== snap); // edited while saving → still dirty
      localStorage.removeItem(draftKey);
      window.dispatchEvent(new Event("site:saved"));
      toast.success("Saved");
    } catch (e) {
      if (e.status === 409) toast.error(e.message, { action: { label: "Reload", onClick: load } });
      else {
        setErrors(e.errors || []);
        toast.error(e.message || "Could not save");
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [section, draftKey, load]);

  useEffect(() => {
    const h = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [save]);

  const pickLang = (code) => {
    setLang(code);
    try {
      localStorage.setItem("admin_edit_lang", code);
    } catch {}
  };
  const reload = () => {
    if (!dirty || confirm("Discard unsaved changes?")) load();
  };

  /* render */
  if (!def) return <p className="a-muted p-6">Unknown section “{section}”.</p>;
  if (error) {
    return (
      <div className="p-6">
        <p className="mb-3 text-red-500">{error}</p>
        <button type="button" className="a-btn" onClick={load}>
          <RefreshCw size={16} /> Try again
        </button>
      </div>
    );
  }
  if (!data)
    return (
      <div className="grid place-items-center p-20">
        <Loader2 className="animate-spin" />
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6">
      <h1 className="a-title">{def.name}</h1>
      {def.description && <p className="a-muted mt-1">{def.description}</p>}

      {hasLang && langs.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Editing language">
          {langs.map((l) => (
            <button
              key={l.code}
              type="button"
              className="a-tab"
              aria-pressed={lang === l.code}
              onClick={() => pickLang(l.code)}
            >
              {l.label || l.code}
            </button>
          ))}
        </div>
      )}

      {def.fields?.length > 0 && (
        <div className="a-card mt-6 grid gap-5 p-5 sm:grid-cols-2">
          {def.fields.map((f) => (
            <Field
              key={f.key}
              f={f}
              value={data.content[f.key]}
              onChange={setValue}
              lang={lang}
              dir={dir}
            />
          ))}
        </div>
      )}

      {def.cardFields && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-semibold">
              {def.cardName} list{" "}
              <span className="a-muted">
                ({data.cards.length}
                {def.maxCards ? ` / ${def.maxCards}` : ""})
              </span>
            </h2>
            <button
              type="button"
              className="a-btn"
              disabled={!!def.maxCards && data.cards.length >= def.maxCards}
              onClick={addCard}
            >
              <Plus size={16} /> Add {def.cardName?.toLowerCase()}
            </button>
          </div>
          <div className="space-y-3">
            {data.cards.length === 0 && (
              <p className="a-muted a-card p-6 text-center">Nothing here yet.</p>
            )}
            {data.cards.map((c, i) => (
              <CardEditor
                key={c.id}
                def={def}
                card={c}
                index={i}
                total={data.cards.length}
                lang={lang}
                dir={dir}
                autoOpen={c.id === lastAdded}
                onChange={setCardValue}
                onMove={moveCard}
                onRemove={removeCard}
              />
            ))}
          </div>
        </section>
      )}

      {errors.length > 0 && (
        <ul className="mt-6 list-disc space-y-1 ps-5 text-sm text-red-500" role="alert">
          {errors.slice(0, 8).map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <div className="a-bar">
        <span className="a-muted">{dirty ? "● Unsaved changes" : "All changes saved"}</span>
        <div className="flex gap-2">
          <button type="button" className="a-ico" aria-label="Reload from server" onClick={reload}>
            <RefreshCw size={16} />
          </button>
          <button
            type="button"
            className="a-btn"
            aria-busy={saving}
            disabled={saving || !dirty}
            onClick={save}
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? "Saving…" : "Save (Ctrl+S)"}
          </button>
        </div>
      </div>
    </div>
  );
}
