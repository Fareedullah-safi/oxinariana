"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  Eraser,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pipette,
  Quote,
  Redo2,
  RotateCcw,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import "quill/dist/quill.core.css";

/* ───────── Settings ───────── */
const INLINE = ["bold", "italic", "underline", "strike", "color", "background", "link"];
const BLOCK = [...INLINE, "header", "list", "blockquote", "align", "size"];
const PALETTE = [
  "#ffffff",
  "#000000",
  "#b8935a",
  "#d4af37",
  "#e5484d",
  "#f76b15",
  "#30a46c",
  "#0091ff",
  "#8e4ec6",
  "#6b7280",
];
const SIZES = [
  ["", "Normal"],
  ["small", "Small"],
  ["large", "Large"],
  ["huge", "Huge"],
];
const RECENT_KEY = "rte_recent_colors";

/* ───────── Helpers ───────── */
// "#abc" | "abc" | "aabbcc" | "rgb(1,2,3)"  →  "#aabbcc"  (or "" if invalid)
function toHex(v) {
  if (!v) return "";
  const s = String(v).trim();
  const m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (m)
    return (
      "#" + [m[1], m[2], m[3]].map((n) => Math.min(255, +n).toString(16).padStart(2, "0")).join("")
    );
  const h = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!h) return "";
  let x = h[1].toLowerCase();
  if (x.length === 3)
    x = x
      .split("")
      .map((c) => c + c)
      .join("");
  return "#" + x;
}

// keep editor focus/selection when clicking toolbar buttons (inputs still get focus)
const keep = (e) => {
  if (!["INPUT", "SELECT", "TEXTAREA", "OPTION"].includes(e.target.tagName)) e.preventDefault();
};

function Btn({ icon: Icon, label, on, onClick, disabled }) {
  return (
    <button
      type="button"
      className="rte-btn"
      title={label}
      aria-label={label}
      aria-pressed={on === undefined ? undefined : !!on}
      data-on={on ? "true" : undefined}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon size={16} />
    </button>
  );
}

const Sep = () => <span className="rte-sep" aria-hidden="true" />;

/* ───────── Component ─────────
   variant: "full" (body text)  |  "line" (titles, labels: inline formats only)
   props:   value, onChange(html), placeholder, dir, max, disabled, colors            */
export default function RichTextEditor({
  value = "",
  onChange,
  placeholder = "",
  variant = "full",
  dir = "auto",
  max,
  disabled = false,
  colors = PALETTE,
}) {
  const line = variant === "line";
  const wrapRef = useRef(null);
  const qRef = useRef(null);
  const rangeRef = useRef(null);
  const lastRef = useRef(value || "");
  const changeRef = useRef(onChange);

  const [ready, setReady] = useState(false);
  const [fmt, setFmt] = useState({});
  const [selLen, setSelLen] = useState(0);
  const [count, setCount] = useState(0);
  const [mode, setMode] = useState("color"); // color | background
  const [draft, setDraft] = useState(null); // hex being typed
  const [recent, setRecent] = useState([]);
  const [canPipette, setCanPipette] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  useEffect(() => {
    changeRef.current = onChange;
  });

  useEffect(() => {
    setCanPipette("EyeDropper" in window);
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"));
    } catch {}
  }, []);

  /* create editor */
  useEffect(() => {
    let dead = false;
    const wrap = wrapRef.current;

    (async () => {
      const { default: Quill } = await import("quill");
      if (dead || !wrap) return;

      const el = document.createElement("div");
      wrap.appendChild(el);
      const Delta = Quill.import("delta");

      const q = new Quill(el, {
        placeholder,
        formats: line ? INLINE : BLOCK,
        modules: {
          toolbar: false,
          history: { delay: 800, maxStack: 200, userOnly: true },
          keyboard: line
            ? { bindings: { lineEnter: { key: "Enter", shiftKey: null, handler: () => false } } }
            : {},
        },
      });

      if (line) {
        // pasted line breaks become spaces
        q.clipboard.addMatcher(Node.ELEMENT_NODE, (_n, delta) =>
          delta.reduce(
            (d, op) =>
              typeof op.insert === "string"
                ? d.insert(op.insert.replace(/\n/g, " "), op.attributes)
                : d.push(op),
            new Delta()
          )
        );
      }

      q.setContents(q.clipboard.convert({ html: lastRef.current }), "silent");
      q.history.clear();
      setCount(Math.max(0, q.getText().length - 1));

      q.on("editor-change", (type, range) => {
        if (type === "selection-change" && range) rangeRef.current = range;
        const r = q.getSelection() || rangeRef.current;
        setFmt(r ? q.getFormat(r.index, r.length) : {});
        setSelLen(rangeRef.current?.length || 0);
      });

      q.on("text-change", () => {
        const text = q.getText();
        const html = text.trim() ? q.getSemanticHTML() : "";
        setCount(Math.max(0, text.length - 1));
        lastRef.current = html;
        changeRef.current?.(html);
      });

      qRef.current = q;
      setReady(true);
    })();

    return () => {
      dead = true;
      qRef.current = null;
      rangeRef.current = null;
      if (wrap) wrap.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line]);

  /* value changed from outside (language tab, reload, restore) */
  useEffect(() => {
    const q = qRef.current;
    if (!q || !ready) return;
    const next = value || "";
    if (next === lastRef.current) return;
    lastRef.current = next;
    rangeRef.current = null;
    q.setContents(q.clipboard.convert({ html: next }), "silent");
    q.history.clear();
    setCount(Math.max(0, q.getText().length - 1));
  }, [value, ready]);

  useEffect(() => {
    const q = qRef.current;
    if (q && ready) q.root.setAttribute("dir", dir);
  }, [dir, ready]);

  useEffect(() => {
    const q = qRef.current;
    if (q && ready) q.root.setAttribute("data-placeholder", placeholder);
  }, [placeholder, ready]);

  /* ───────── actions ───────── */
  // toggle or set one format at the cursor / selection
  const run = (name, val) => {
    const q = qRef.current;
    if (!q) return;
    q.focus();
    const cur = q.getFormat();
    q.format(name, val === undefined ? !cur[name] : val, "user");
  };

  // selection, or the whole text when nothing is selected
  const getRange = () => {
    const q = qRef.current;
    if (!q) return null;
    const len = Math.max(0, q.getLength() - 1);
    const r = rangeRef.current;
    if (r && r.length > 0 && r.index < len)
      return { index: r.index, length: Math.min(r.length, len - r.index) };
    return len ? { index: 0, length: len, all: true } : null;
  };

  const pushRecent = (hex) => {
    setRecent((old) => {
      const next = [hex, ...old.filter((c) => c !== hex)].slice(0, 8);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const applyColor = (kind, v) => {
    const q = qRef.current;
    const t = getRange();
    if (!q || !t) return;
    const h = toHex(v);
    if (v && !h) return;
    q.formatText(t.index, t.length, kind, h || false, "user");
  };

  const commit = (v) => {
    const h = toHex(v);
    if (!h) return false;
    applyColor(mode, h);
    pushRecent(h);
    return true;
  };

  const pickFromScreen = async () => {
    try {
      const r = await new window.EyeDropper().open();
      commit(r.sRGBHex);
    } catch {}
  };

  const linkRange = () => {
    const q = qRef.current;
    const r = rangeRef.current;
    if (!q || !r) return null;
    if (r.length) return r;
    const [leaf] = q.getLeaf(r.index);
    const blot = leaf?.parent;
    if (blot?.statics?.blotName === "link")
      return { index: q.getIndex(blot), length: blot.length() };
    return null;
  };

  const openLink = () => {
    setLinkUrl(fmt.link || "https://");
    setLinkOpen(true);
  };

  const saveLink = () => {
    const q = qRef.current;
    if (!q) return;
    const t = linkRange() || (line ? getRange() : null);
    if (!t) return toast.error("Select the text you want to link first");
    let url = linkUrl.trim();
    if (!url || url === "https://") {
      q.formatText(t.index, t.length, "link", false, "user");
      return setLinkOpen(false);
    }
    if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) {
      if (/^[^\s/]+\.[^\s]+$/.test(url)) url = "https://" + url;
      else return toast.error("Enter a valid link");
    }
    q.formatText(t.index, t.length, "link", url, "user");
    setLinkOpen(false);
  };

  const removeLink = () => {
    const t = linkRange();
    if (t) qRef.current.formatText(t.index, t.length, "link", false, "user");
  };

  const clearFormat = () => {
    const q = qRef.current;
    const t = getRange();
    if (q && t) q.removeFormat(t.index, t.length, "user");
  };

  /* ───────── render ───────── */
  const current = toHex(fmt[mode]);
  const typed = draft ?? current.slice(1);
  const over = max ? count > max : false;
  const off = !ready || disabled;

  return (
    <div className="rte" data-variant={variant} data-loading={!ready || undefined}>
      <div className="rte-bar" role="toolbar" aria-label="Text formatting" onMouseDown={keep}>
        <Btn
          icon={Undo2}
          label="Undo"
          disabled={off}
          onClick={() => qRef.current?.history.undo()}
        />
        <Btn
          icon={Redo2}
          label="Redo"
          disabled={off}
          onClick={() => qRef.current?.history.redo()}
        />
        <Sep />

        {!line && (
          <>
            <Btn
              icon={Heading2}
              label="Heading 2"
              on={fmt.header === 2}
              disabled={off}
              onClick={() => run("header", fmt.header === 2 ? false : 2)}
            />
            <Btn
              icon={Heading3}
              label="Heading 3"
              on={fmt.header === 3}
              disabled={off}
              onClick={() => run("header", fmt.header === 3 ? false : 3)}
            />
            <select
              className="rte-sel"
              aria-label="Text size"
              value={fmt.size || ""}
              disabled={off}
              onChange={(e) => run("size", e.target.value || false)}
            >
              {SIZES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <Sep />
          </>
        )}

        <Btn icon={Bold} label="Bold" on={fmt.bold} disabled={off} onClick={() => run("bold")} />
        <Btn
          icon={Italic}
          label="Italic"
          on={fmt.italic}
          disabled={off}
          onClick={() => run("italic")}
        />
        <Btn
          icon={Underline}
          label="Underline"
          on={fmt.underline}
          disabled={off}
          onClick={() => run("underline")}
        />
        <Btn
          icon={Strikethrough}
          label="Strikethrough"
          on={fmt.strike}
          disabled={off}
          onClick={() => run("strike")}
        />
        <Sep />

        {!line && (
          <>
            <Btn
              icon={AlignLeft}
              label="Align left"
              on={!fmt.align}
              disabled={off}
              onClick={() => run("align", false)}
            />
            <Btn
              icon={AlignCenter}
              label="Align center"
              on={fmt.align === "center"}
              disabled={off}
              onClick={() => run("align", "center")}
            />
            <Btn
              icon={AlignRight}
              label="Align right"
              on={fmt.align === "right"}
              disabled={off}
              onClick={() => run("align", "right")}
            />
            <Btn
              icon={AlignJustify}
              label="Justify"
              on={fmt.align === "justify"}
              disabled={off}
              onClick={() => run("align", "justify")}
            />
            <Sep />
            <Btn
              icon={List}
              label="Bullet list"
              on={fmt.list === "bullet"}
              disabled={off}
              onClick={() => run("list", fmt.list === "bullet" ? false : "bullet")}
            />
            <Btn
              icon={ListOrdered}
              label="Numbered list"
              on={fmt.list === "ordered"}
              disabled={off}
              onClick={() => run("list", fmt.list === "ordered" ? false : "ordered")}
            />
            <Btn
              icon={Quote}
              label="Quote"
              on={fmt.blockquote}
              disabled={off}
              onClick={() => run("blockquote")}
            />
            <Sep />
          </>
        )}

        <Btn
          icon={Link2}
          label="Add / edit link"
          on={!!fmt.link}
          disabled={off}
          onClick={openLink}
        />
        <Btn icon={Unlink} label="Remove link" disabled={off || !fmt.link} onClick={removeLink} />
        <Btn icon={Eraser} label="Clear formatting" disabled={off} onClick={clearFormat} />
      </div>

      {linkOpen && (
        <div className="rte-link" onMouseDown={keep}>
          <input
            className="a-inp"
            dir="ltr"
            autoFocus
            value={linkUrl}
            aria-label="Link address"
            placeholder="https://example.com  ·  /about  ·  mailto:info@site.com"
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                saveLink();
              }
              if (e.key === "Escape") setLinkOpen(false);
            }}
          />
          <button type="button" className="a-btn" onClick={saveLink}>
            Apply
          </button>
          <button type="button" className="a-btn" onClick={() => setLinkOpen(false)}>
            Cancel
          </button>
        </div>
      )}

      <div ref={wrapRef} className="rte-body" />

      {/* color editor — always under the input */}
      <div className="rte-color" onMouseDown={keep}>
        <div className="rte-seg" role="tablist" aria-label="Color target">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "color"}
            data-on={mode === "color" || undefined}
            onClick={() => {
              setMode("color");
              setDraft(null);
            }}
          >
            <Baseline size={14} /> Text
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "background"}
            data-on={mode === "background" || undefined}
            onClick={() => {
              setMode("background");
              setDraft(null);
            }}
          >
            <Highlighter size={14} /> Highlight
          </button>
        </div>

        <label
          className="rte-pick"
          title="Pick a color"
          style={{ backgroundColor: current || undefined }}
        >
          <input
            type="color"
            disabled={off}
            value={current || "#b8935a"}
            aria-label="Color picker"
            onChange={(e) => applyColor(mode, e.target.value)}
            onBlur={() => current && pushRecent(current)}
          />
        </label>

        <div className="rte-hex" dir="ltr">
          <span>#</span>
          <input
            value={typed}
            maxLength={6}
            placeholder="B8935A"
            spellCheck={false}
            disabled={off}
            aria-label="Hex color"
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9a-f]/gi, "").slice(0, 6);
              setDraft(v);
              if (v.length === 6) commit(v);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (commit(typed)) setDraft(null);
                else toast.error("Use a hex color like B8935A");
              }
            }}
            onBlur={() => {
              if (draft && (draft.length === 3 || draft.length === 6)) commit(draft);
              setDraft(null);
            }}
          />
        </div>

        {canPipette && (
          <Btn icon={Pipette} label="Pick from screen" disabled={off} onClick={pickFromScreen} />
        )}
        <Btn
          icon={RotateCcw}
          label={mode === "color" ? "Reset text color" : "Remove highlight"}
          disabled={off}
          onClick={() => {
            applyColor(mode, "");
            setDraft(null);
          }}
        />

        <div className="rte-sws">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              className="rte-sw"
              title={c}
              aria-label={c}
              style={{ background: c }}
              data-on={current === c || undefined}
              disabled={off}
              onClick={() => commit(c)}
            />
          ))}
        </div>

        {recent.length > 0 && (
          <div className="rte-sws" aria-label="Recent colors">
            <small>Recent</small>
            {recent.map((c) => (
              <button
                key={c}
                type="button"
                className="rte-sw"
                title={c}
                aria-label={c}
                style={{ background: c }}
                data-on={current === c || undefined}
                disabled={off}
                onClick={() => commit(c)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="rte-foot">
        <span>
          {selLen > 0
            ? `Color applies to the ${selLen} selected characters`
            : "No selection: color applies to all text"}
        </span>
        <span data-over={over || undefined}>{max ? `${count} / ${max}` : count}</span>
      </div>
    </div>
  );
}
