"use client";

import { useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Upload, Loader2 } from "lucide-react";

const MAX = 100 * 1024 * 1024;

export default function VideoField({ value, onChange }) {
  const { section } = useParams(); // "home" on /admin/content/home
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets you pick the same file again
    if (!file || busy) return;

    if (!/^video\/(mp4|webm)$/.test(file.type)) return setError("Only MP4 or WebM videos");
    if (file.size > MAX) return setError("Video is larger than 100 MB");

    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("section", section);

      const res = await fetch("/api/video", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onChange(data.url);
    } catch (err) {
      setError(err.message);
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
          controls
          muted
          playsInline
          className="aspect-video w-full max-w-xl rounded-lg border border-white/10 bg-black"
        />
      )}

      <input ref={input} type="file" accept="video/mp4,video/webm" hidden onChange={upload} />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-[var(--color-site-accent)] disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {busy ? "Uploading…" : value ? "Replace video" : "Upload video"}
      </button>

      <p className="text-xs opacity-60">
        MP4 or WebM, up to 100 MB. The website updates as soon as the upload finishes.
      </p>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
