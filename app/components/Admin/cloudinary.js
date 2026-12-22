"use client";
import { toast } from "sonner";

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const SRC = "https://upload-widget.cloudinary.com/global/all.js";

let script;
let active = false; // lock: only ONE widget can be loading/open at a time

const loadScript = () =>
  (script ||= new Promise((ok, fail) => {
    if (window.cloudinary?.createUploadWidget) return ok();
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.onload = ok;
    s.onerror = () => {
      script = null;
      fail(new Error("Could not load Cloudinary"));
    };
    document.head.appendChild(s);
  }));

export const preloadCloudinary = () => loadScript().catch(() => {}); // call on hover = instant open

/* any CSS colour -> #rrggbb */
const hex = (css, fb) => {
  if (!css) return fb;
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  c.fillStyle = "#000";
  c.fillStyle = css;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
};
const isDark = (h) => {
  const n = parseInt(h.slice(1), 16);
  return (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140;
};

/* widget colours come from the same variables as the admin (globals.css) */
function theme() {
  const cs = getComputedStyle(document.querySelector(".admin-root") || document.documentElement);
  const v = (n, fb) => hex(cs.getPropertyValue(n).trim(), fb);
  const accent = v("--accent", "#e4c58f");
  return {
    palette: {
      window: v("--surface", "#14161a"),
      sourceBg: v("--surface-soft", "#1b1e23"),
      windowBorder: v("--border", "#2a2e35"),
      tabIcon: accent,
      inactiveTabIcon: v("--muted", "#9aa0a8"),
      menuIcons: v("--muted", "#9aa0a8"),
      textDark: v("--foreground", "#f5f5f5"),
      textLight: isDark(accent) ? "#ffffff" : "#111111",
      link: accent,
      action: accent,
      inProgress: accent,
      complete: "#22c55e",
      error: "#ef4444",
    },
    fonts: {
      "default": null,
      "'Plus Jakarta Sans', sans-serif":
        "https://fonts.googleapis.com/css?family=Plus+Jakarta+Sans",
    },
  };
}

// cropped uploads return the original + crop box; build the cropped delivery URL
const urlOf = (i) => {
  const c = i.coordinates?.custom?.[0];
  if (!c) return i.secure_url;
  const [x, y, w, h] = c;
  return i.secure_url.replace("/upload/", `/upload/c_crop,x_${x},y_${y},w_${w},h_${h}/`);
};

/**
 * Opens the unsigned upload widget (crop built in for single images).
 *  onDone(urls[])  runs once when the widget closes with at least one upload
 *  onBusy(bool)    true while loading/open, false when finished (drives the button spinner)
 */
export async function pickImages({ multiple = false, ratio, onDone, onBusy = () => {} }) {
  if (active) return; // ignore double / bulk clicks
  if (!CLOUD || !PRESET)
    return void toast.error(
      "Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local, then restart."
    );

  active = true;
  onBusy(true);

  let widget;
  let ended = false;
  const urls = [];
  const end = () => {
    if (ended) return;
    ended = true;
    try {
      widget?.destroy();
    } catch {}
    active = false;
    onBusy(false);
    if (urls.length) onDone?.(urls);
  };

  try {
    await loadScript();
  } catch (e) {
    toast.error(e.message);
    return end();
  }

  try {
    widget = window.cloudinary.createUploadWidget(
      {
        cloudName: CLOUD,
        uploadPreset: PRESET, // folder, formats and size limits come from the preset
        resourceType: "image",
        multiple,
        maxFiles: multiple ? 20 : 1,
        sources: ["local", "url", "camera"],
        clientAllowedFormats: ["jpg", "jpeg", "png", "webp", "avif", "gif"],
        maxImageFileSize: 10 * 1024 * 1024,
        cropping: !multiple,
        showSkipCropButton: true,
        croppingShowDimensions: true,
        ...(ratio ? { croppingAspectRatio: ratio } : {}),
        showPoweredBy: false,
        styles: theme(),
      },
      (err, res) => {
        if (err) {
          toast.error(err.statusText || "Upload failed. Check that the preset is Unsigned.");
          return end();
        }
        if (res.event === "success") {
          urls.push(urlOf(res.info));
          if (!multiple) widget.close();
        }
        if (res.event === "close") end();
      }
    );
    widget.open();
  } catch (e) {
    console.error("Cloudinary widget:", e);
    toast.error("Could not open the uploader.");
    end();
  }
}
