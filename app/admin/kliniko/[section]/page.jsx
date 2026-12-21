"use client";

import AdminStickyFooter from "@/app/Components/Admin/AdminStickyFooter";
import { useKlinikoLanguage } from "@/app/Components/Admin/Kliniko/KlinikoLanguageProvider";
// import KlinikoLanguageBall from "@/app/Components/Admin/KlinikoLanguageBall";
import { SECTIONS } from "@/Lib/Kliniko/sections";
import RichTextEditor from "@/Lib/PageBuilder/blocks/shared/RichTextEditor";

import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useParams } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function cloudinaryStyles(isDark) {
  return {
    palette: isDark
      ? {
          window: "#091633",
          windowBorder: "#35BDD0",
          tabIcon: "#35BDD0",
          menuIcons: "#BBCBE0",
          textDark: "#FFFFFF",
          textLight: "#FFFFFF",
          link: "#35BDD0",
          action: "#159BB1",
          inactiveTabIcon: "#8EA3C3",
          error: "#EF4444",
          inProgress: "#35BDD0",
          complete: "#10B981",
          sourceBg: "#101E50",
        }
      : {
          window: "#FFFFFF",
          windowBorder: "#159BB1",
          tabIcon: "#159BB1",
          menuIcons: "#60738B",
          textDark: "#101E50",
          textLight: "#FFFFFF",
          link: "#159BB1",
          action: "#159BB1",
          inactiveTabIcon: "#9BAABA",
          error: "#EF4444",
          inProgress: "#159BB1",
          complete: "#10B981",
          sourceBg: "#F1F8F5",
        },
  };
}

// Accept older URL strings and the current { url, publicId } format.
function normalizeGallery(value) {
  const items = Array.isArray(value) ? value : value ? [value] : [];

  return items
    .map((item) => {
      if (typeof item === "string") {
        return { url: item.trim(), publicId: "" };
      }

      if (!item || typeof item !== "object") return null;

      const url = item.url || item.secure_url;
      if (typeof url !== "string") return null;

      return {
        ...item,
        url: url.trim(),
        publicId: item.publicId || item.public_id || "",
      };
    })
    .filter((photo) => photo?.url);
}

function normalizeTranslations(value) {
  if (typeof value === "string") return { en: value };
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  const result = {};

  for (const [code, text] of Object.entries(value)) {
    if (
      /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(code) &&
      typeof text === "string"
    ) {
      result[code.toLowerCase()] = text;
    }
  }

  return result;
}

function normalizeFields(fields = [], values = {}) {
  const result = {};

  for (const field of fields) {
    const value = values?.[field.key];

    if (field.type === "gallery") {
      result[field.key] = normalizeGallery(value);
      continue;
    }

    if (field.type === "rich") {
      result[field.key] = normalizeTranslations(value);
      continue;
    }

    if (field.type === "image") {
      result[field.key] = typeof value === "string" ? value : value?.url || "";

      result[`${field.key}PublicId`] =
        values?.[`${field.key}PublicId`] || value?.publicId || "";

      continue;
    }

    result[field.key] = typeof value === "string" ? value : "";
  }

  return result;
}

function normalizeSection(config, data) {
  return {
    content: normalizeFields(config.fields, data?.content),
    cards:
      config.cardFields && Array.isArray(data?.cards)
        ? data.cards.map((card, index) => ({
            id: typeof card?.id === "string" ? card.id : `saved-${index}`,
            ...normalizeFields(config.cardFields, card),
          }))
        : [],
  };
}

const LOCAL_DRAFT_SAVE_INTERVAL_MS = 30_000;

function persistDraft(section, draft, revision) {
  try {
    localStorage.setItem(
      `kliniko-static-draft-${section}`,
      JSON.stringify({ ...draft, _expectedRevision: revision }),
    );
  } catch {
    // MongoDB saving still works when browser storage is unavailable.
  }
}

function readDraft(section) {
  try {
    const raw = localStorage.getItem(`kliniko-static-draft-${section}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearDraft(section) {
  try {
    localStorage.removeItem(`kliniko-static-draft-${section}`);
  } catch {
    // Browser storage is optional.
  }
}

function visibleText(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|#160|#xA0);/gi, " ")
    .replace(/&[a-z0-9#]+;/gi, "x")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .trim();
}

function validLink(value) {
  const input = String(value || "").trim();

  if (
    input.startsWith("/") &&
    !input.startsWith("//") &&
    !/[\\\s]/.test(input)
  ) {
    return true;
  }

  if (/^#[a-z\d_-]+$/i.test(input)) return true;

  try {
    const url = new URL(input);
    return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function fieldValidationError(field, value) {
  if (field.type === "gallery") {
    return field.required && !normalizeGallery(value).length
      ? `${field.label} is required.`
      : "";
  }

  if (field.type === "rich") {
    return field.required && !visibleText(value?.en)
      ? `${field.label} is required in English.`
      : "";
  }

  if (field.type === "image") return "";

  const input = String(value ?? "").trim();

  if (!input) {
    return field.required ? `${field.label} is required.` : "";
  }

  if (
    ["link", "buttonLink", "appointmentLink", "videoLink"].includes(
      field.key,
    ) &&
    !validLink(input)
  ) {
    return `${field.label} must be a valid link.`;
  }

  if (
    field.type === "number" &&
    (!Number.isFinite(Number(input)) ||
      (field.key === "rating" && (Number(input) < 1 || Number(input) > 5)))
  ) {
    return `${field.label} must contain a valid number.`;
  }

  return "";
}

function validateDraft(draft, config) {
  const errors = {};

  for (const field of config.fields || []) {
    const error = fieldValidationError(field, draft.content[field.key]);
    if (error) errors[`content.${field.key}`] = error;
  }

  for (const card of draft.cards) {
    for (const field of config.cardFields || []) {
      const error = fieldValidationError(field, card[field.key]);
      if (error) errors[`card.${card.id}.${field.key}`] = error;
    }
  }

  return errors;
}

const uploadButton =
  "flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] " +
  "px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

function ImageField({ field, value, busy, widgetReady, onUpload, onRemove }) {
  return (
    <div className="min-w-0 space-y-2">
      <p className="text-sm font-semibold">{field.label}</p>

      {value ? (
        <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3">
          <img
            src={value}
            alt={field.label}
            className="h-full w-full object-contain"
          />

          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            aria-label={`Remove ${field.label}`}
            className="absolute top-3 right-3 rounded-lg bg-red-600 p-2 text-white hover:bg-red-700"
          >
            <Trash2 size={17} />
          </button>
        </div>
      ) : (
        <div className="flex h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-soft)]">
          <ImagePlus size={28} className="text-[var(--accent)]" />
          <span className="mt-2 text-sm text-[var(--muted)]">
            {field.label}
          </span>
        </div>
      )}

      <button
        type="button"
        disabled={busy || !widgetReady}
        onClick={onUpload}
        className={uploadButton}
      >
        <Upload size={16} />
        {value ? "Change Image" : "Upload Image"}
      </button>

      {value && (
        <p className="text-xs break-all text-[var(--muted)]">{value}</p>
      )}
    </div>
  );
}

function GalleryField({
  field,
  value,
  busy,
  widgetReady,
  onUpload,
  onChange,
  error,
}) {
  const photos = normalizeGallery(value);

  return (
    <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <h3 className="font-semibold">
        {field.label} ({photos.length})
      </h3>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {photos.map((photo, index) => (
            <div
              key={`${photo.url}-${index}`}
              className="relative aspect-square overflow-hidden rounded-xl bg-[var(--surface-soft)]"
            >
              <img
                src={photo.url}
                alt={`Album photo ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />

              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  onChange(photos.filter((_, position) => position !== index))
                }
                aria-label={`Remove photo ${index + 1}`}
                className="absolute top-2 right-2 rounded-lg bg-black/70 p-2 text-white hover:bg-red-700"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={busy || !widgetReady}
        onClick={onUpload}
        className={uploadButton}
      >
        <Upload size={16} />
        Add photos
      </button>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </section>
  );
}

export default function KlinikoSectionAdminPage() {
  const params = useParams();
  const section = Array.isArray(params?.section)
    ? params.section[0]
    : params?.section;

  if (!section || !Object.hasOwn(SECTIONS, section)) {
    return (
      <div className="p-6 text-[var(--foreground)]">
        Invalid Kliniko section.
      </div>
    );
  }

  return (
    <KlinikoEditor key={section} section={section} config={SECTIONS[section]} />
  );
}

function KlinikoEditor({ section, config }) {
  const { language, direction, languages } = useKlinikoLanguage();

  const languageName =
    languages?.find((item) => item.code === language)?.nativeName || language;

  const endpoint = `/api/kliniko/${encodeURIComponent(section)}`;

  const [draft, setDraft] = useState(() => normalizeSection(config, null));
  const [revision, setRevision] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [widgetReady, setWidgetReady] = useState(false);
  const [uploadingKey, setUploadingKey] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmReload, setConfirmReload] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [loadVersion, setLoadVersion] = useState(0);

  const draftRef = useRef(draft);
  const widgetRef = useRef(null);
  const uploadLock = useRef(false);
  const saveLock = useRef(false);
  const editGeneration = useRef(0);
  const discardLocal = useRef(false);
  const mounted = useRef(false);

  const busy = saving || Boolean(uploadingKey);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      const widget = widgetRef.current;
      widgetRef.current = null;
      widget?.close?.();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSection() {
      setLoaded(false);
      setLoadError("");

      try {
        const response = await fetch(endpoint, {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Section API is unavailable.");
        }

        if (controller.signal.aborted) return;

        const local = discardLocal.current ? null : readDraft(section);

        const recoverLocal = Boolean(
          local &&
          (!result.exists || local._expectedRevision === result.revision),
        );

        const next = normalizeSection(
          config,
          recoverLocal ? local : result.data,
        );

        if (discardLocal.current) clearDraft(section);
        discardLocal.current = false;

        draftRef.current = next;
        editGeneration.current = 0;

        setDraft(next);
        setRevision(result.revision ?? 0);
        setHasSaved(Boolean(result.exists));
        setDirty(recoverLocal);
        setValidationErrors({});
        setExpandedId(null);
        setDeletingId(null);
        setConfirmReload(false);

        if (recoverLocal) {
          toast.info("Recovered unsaved edits for this section.");
        } else if (local && result.exists) {
          toast.warning("An older browser draft was skipped.");
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          // Keep the editor usable if GET fails. Existing browser drafts are
          // restored; otherwise start with a clean empty section. Revision 0
          // makes the API reject a save if a database record already exists.
          const local = discardLocal.current ? null : readDraft(section);
          const fallback = normalizeSection(config, local || null);

          if (discardLocal.current) clearDraft(section);
          discardLocal.current = false;

          draftRef.current = fallback;
          editGeneration.current = 0;
          setDraft(fallback);
          setRevision(0);
          setHasSaved(false);
          setDirty(Boolean(local));
          setValidationErrors({});
          setExpandedId(null);
          setDeletingId(null);
          setConfirmReload(false);
          setLoadError(error.message || "Could not load saved section data.");
        }
      } finally {
        if (!controller.signal.aborted) setLoaded(true);
      }
    }

    loadSection();
    return () => controller.abort();
  }, [config, endpoint, section, loadVersion]);

  // Persist the latest dirty draft every 30 seconds, not on every keystroke.
  useEffect(() => {
    if (!loaded || !dirty || revision === null) return;

    const saveLocalDraft = () => {
      persistDraft(section, draftRef.current, revision);
    };

    const timer = window.setInterval(
      saveLocalDraft,
      LOCAL_DRAFT_SAVE_INTERVAL_MS,
    );

    return () => window.clearInterval(timer);
  }, [dirty, loaded, revision, section]);

  // Flush the latest draft if the user leaves before the next 30-second save.
  useEffect(() => {
    if (!dirty || revision === null) return;

    const flushLocalDraft = () => {
      persistDraft(section, draftRef.current, revision);
    };

    function beforeUnload(event) {
      flushLocalDraft();
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("pagehide", flushLocalDraft);

    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("pagehide", flushLocalDraft);
    };
  }, [dirty, revision, section]);

  function updateDraft(next) {
    // Consecutive Cloudinary callbacks must see the previous photo immediately.
    draftRef.current = next;
    editGeneration.current += 1;
    setDraft(next);
    setDirty(true);
  }

  function updateRecord(cardId, changes) {
    const previous = draftRef.current;

    if (!cardId) {
      updateDraft({
        ...previous,
        content: { ...previous.content, ...changes },
      });
      return;
    }

    updateDraft({
      ...previous,
      cards: previous.cards.map((card) =>
        card.id === cardId ? { ...card, ...changes } : card,
      ),
    });
  }

  function getRecord(cardId) {
    return cardId
      ? draftRef.current.cards.find((card) => card.id === cardId)
      : draftRef.current.content;
  }

  function errorKey(fieldKey, cardId) {
    return cardId ? `card.${cardId}.${fieldKey}` : `content.${fieldKey}`;
  }

  function clearFieldError(fieldKey, cardId) {
    const key = errorKey(fieldKey, cardId);
    setValidationErrors((previous) => ({ ...previous, [key]: undefined }));
  }

  function changeField(field, cardId, value) {
    const record = getRecord(cardId);
    if (!record) return;

    let nextValue = value;

    if (field.type === "rich") {
      nextValue = { ...record[field.key], [language]: value };
    } else if (field.type === "gallery") {
      nextValue = normalizeGallery(value);
    }

    updateRecord(cardId, { [field.key]: nextValue });
    clearFieldError(field.key, cardId);
  }

  function addCard() {
    const previous = draftRef.current;

    if (previous.cards.length >= 50) {
      toast.error("Maximum 50 cards per section.");
      return;
    }

    const id = crypto.randomUUID();

    updateDraft({
      ...previous,
      cards: [...previous.cards, { id, ...normalizeFields(config.cardFields) }],
    });

    setExpandedId(id);
  }

  function removeCard(id) {
    const previous = draftRef.current;

    updateDraft({
      ...previous,
      cards: previous.cards.filter((card) => card.id !== id),
    });

    setExpandedId(null);
    setDeletingId(null);

    setValidationErrors((old) =>
      Object.fromEntries(
        Object.entries(old).filter(([key]) => !key.startsWith(`card.${id}.`)),
      ),
    );
  }

  function replaceUploadedImage(field, cardId, uploaded) {
    const record = getRecord(cardId);

    if (!record) {
      toast.error("This card no longer exists.");
      return;
    }

    if (field.type === "gallery") {
      const photos = normalizeGallery(record[field.key]);

      if (photos.some((photo) => photo.url === uploaded.secure_url)) return;

      updateRecord(cardId, {
        [field.key]: [
          ...photos,
          { url: uploaded.secure_url, publicId: uploaded.public_id },
        ],
      });
    } else {
      updateRecord(cardId, {
        [field.key]: uploaded.secure_url,
        [`${field.key}PublicId`]: uploaded.public_id,
      });
    }

    clearFieldError(field.key, cardId);
  }

  function openCloudinary(field, cardId) {
    if (uploadLock.current || saveLock.current) return;

    if (!widgetReady || !window.cloudinary?.createUploadWidget) {
      toast.error("Cloudinary is still loading.");
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      toast.error("Cloudinary environment variables are missing.");
      return;
    }

    const gallery = field.type === "gallery";
    const isDark = document.documentElement.classList.contains("dark");

    uploadLock.current = true;
    setUploadingKey(`${cardId || "section"}-${field.key}`);

    let widget;

    function finish() {
      if (widgetRef.current !== widget) return;

      widgetRef.current = null;
      uploadLock.current = false;
      setUploadingKey("");
    }

    try {
      widget = window.cloudinary.createUploadWidget(
        {
          cloudName,
          uploadPreset,
          folder: "kliniko/images",
          multiple: gallery,
          maxFileSize: 5 * 1024 * 1024,
          clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
          sources: ["local", "url", "camera"],
          cropping: false,
          resourceType: "image",
          styles: cloudinaryStyles(isDark),
        },
        (error, result) => {
          if (!mounted.current || widgetRef.current !== widget) return;

          if (error) {
            toast.error(
              "Image upload failed. Retry the upload or close the widget.",
            );
            return;
          }

          if (result?.event === "success") {
            const info = result.info;

            if (!info?.secure_url || !info?.public_id) {
              toast.error("Cloudinary returned invalid image data.");
              return;
            }

            replaceUploadedImage(field, cardId, info);

            if (!gallery) {
              toast.success("Image uploaded. Click Save Section to save it.");
            }

            return;
          }

          if (result?.event === "close" || result?.event === "abort") {
            finish();
            widget?.destroy?.();
          }
        },
      );

      widgetRef.current = widget;
      widget.open();
    } catch {
      widgetRef.current = null;
      uploadLock.current = false;
      setUploadingKey("");
      widget?.destroy?.();
      toast.error("Could not open Cloudinary.");
    }
  }

  function showErrors(errors, snapshot) {
    setValidationErrors(errors);

    const firstCard = snapshot.cards.find((card) =>
      Object.keys(errors).some((key) => key.startsWith(`card.${card.id}.`)),
    );

    if (firstCard) setExpandedId(firstCard.id);
  }

  async function saveDraft(event) {
    event?.preventDefault?.();

    if (saveLock.current || uploadLock.current) return;

    if (!loaded || revision === null) {
      toast.error("The editor is still loading. Please wait before saving.");
      return;
    }

    // Normalize old drafts as well as newly uploaded gallery photos.
    const snapshot = normalizeSection(config, draftRef.current);
    const generation = editGeneration.current;
    const errors = validateDraft(snapshot, config);

    showErrors(errors, snapshot);

    if (Object.keys(errors).length > 0) {
      toast.error(Object.values(errors)[0]);
      return;
    }

    saveLock.current = true;
    setSaving(true);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedRevision: revision,
          content: snapshot.content,
          cards: snapshot.cards,
        }),
      });

      const result = await response.json().catch(() => null);
      if (!mounted.current) return;

      if (!response.ok || !result?.success) {
        const entries = Object.entries(result?.errors || {});
        const mapped = {};

        for (const [path, message] of entries) {
          const match = path.match(/^cards\.(\d+)\.(.+)$/);
          const card = match ? snapshot.cards[Number(match[1])] : null;

          mapped[card ? `card.${card.id}.${match[2]}` : path] = message;
        }

        showErrors(mapped, snapshot);

        if (response.status === 409) {
          throw new Error(
            result?.message ||
              "Another admin updated this section. Reload before saving.",
          );
        }

        if (entries.length) {
          const [path, message] = entries[0];
          throw new Error(`${path}: ${message}`);
        }

        throw new Error(
          result?.message || `Save failed (HTTP ${response.status}).`,
        );
      }

      setRevision(result.revision);
      setHasSaved(true);

      if (generation === editGeneration.current) {
        const saved = normalizeSection(config, result.data || snapshot);
        draftRef.current = saved;
        setDraft(saved);
        setDirty(false);
        clearDraft(section);
        toast.success("Section saved.");
      } else {
        setDirty(true);
        toast.success(
          "Section saved. Your newer edits are still in the draft.",
        );
      }
    } catch (error) {
      if (mounted.current) toast.error(error.message || "Save failed.");
    } finally {
      saveLock.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  function restoreDraft() {
    if (saveLock.current || uploadLock.current) return;

    discardLocal.current = true;
    setConfirmReload(false);
    setLoadVersion((value) => value + 1);
  }

  function reloadDraft() {
    if (saveLock.current || uploadLock.current) return;

    if (dirty) {
      setConfirmReload(true);
      return;
    }

    restoreDraft();
  }

  function renderField(field, record, cardId = null) {
    const value = record[field.key];
    const key = errorKey(field.key, cardId);
    const error = validationErrors[key];
    const editorKey = `${section}-${cardId || "content"}-${field.key}`;

    if (field.type === "gallery") {
      return (
        <GalleryField
          field={field}
          value={value}
          error={error}
          busy={busy}
          widgetReady={widgetReady}
          onUpload={() => openCloudinary(field, cardId)}
          onChange={(photos) => changeField(field, cardId, photos)}
        />
      );
    }

    if (field.type === "image") {
      return (
        <>
          <ImageField
            field={field}
            value={value}
            busy={busy}
            widgetReady={widgetReady}
            onUpload={() => openCloudinary(field, cardId)}
            onRemove={() => {
              updateRecord(cardId, {
                [field.key]: "",
                [`${field.key}PublicId`]: "",
              });

              clearFieldError(field.key, cardId);
            }}
          />

          {error && (
            <p role="alert" className="text-xs text-red-500">
              {error}
            </p>
          )}
        </>
      );
    }

    return (
      <div className="min-w-0 space-y-2">
        <label
          htmlFor={editorKey}
          className="block text-sm font-semibold text-[var(--foreground)]"
        >
          {field.label}

          {field.type === "rich" && (
            <>
              {field.required && language === "en" && (
                <span className="ml-1 text-red-500">*</span>
              )}
              <span className="ml-1 text-xs font-normal text-[var(--muted)]">
                ({languageName})
              </span>
            </>
          )}
        </label>

        {field.type === "rich" ? (
          <div
            className={`overflow-hidden rounded-xl border ${
              error ? "border-red-500" : "border-[var(--border)]"
            }`}
          >
            <RichTextEditor
              key={`${editorKey}-${language}`}
              value={value?.[language] || ""}
              onChange={(html) => changeField(field, cardId, html)}
              isRtl={direction === "rtl"}
              dir={direction}
              minHeight={120}
              placeholder={`Enter ${field.label.toLowerCase()}...`}
            />
          </div>
        ) : (
          <input
            id={editorKey}
            type={field.type}
            value={value || ""}
            dir="ltr"
            min={field.type === "number" ? 1 : undefined}
            max={field.type === "number" ? 5 : undefined}
            step={field.type === "number" ? 0.1 : undefined}
            placeholder={field.label}
            onChange={(event) => changeField(field, cardId, event.target.value)}
            aria-invalid={Boolean(error)}
            className={`w-full rounded-xl border bg-[var(--surface-soft)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)] ${
              error ? "border-red-500" : "border-[var(--border)]"
            }`}
          />
        )}

        {error && (
          <p role="alert" className="text-xs font-medium text-red-500">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-36 text-[var(--foreground)]">
      <Script
        src="https://upload-widget.cloudinary.com/latest/global/all.js"
        strategy="afterInteractive"
        onReady={() =>
          setWidgetReady(Boolean(window.cloudinary?.createUploadWidget))
        }
        onError={() => toast.error("Cloudinary script could not be loaded.")}
      />

      {/* <KlinikoLanguageBall /> */}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.15em] text-[var(--accent)] uppercase">
            Kliniko · Homepage Management
          </p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            {config.name}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage English content and Cloudinary images.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-4 py-2 text-xs font-bold text-[var(--accent)]">
          {dirty ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          {loadError
            ? "Draft mode — database unavailable"
            : dirty
              ? "Unsaved changes"
              : hasSaved
                ? "Saved to MongoDB"
                : "No database record"}
        </div>
      </header>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--muted)]">
        Content is saved to MongoDB. English text is required. Other languages
        are optional. Images and links are shared across all languages.
      </div>

      {loadError && (
        <div
          role="status"
          className="rounded-xl border border-amber-400 bg-amber-500/10 p-4 text-sm text-amber-700"
        >
          Saved data could not be loaded: {loadError}. You can still edit this
          section; your draft is kept in this browser. Retry loading before
          saving if this section already has data.
          <button
            type="button"
            onClick={() => setLoadVersion((value) => value + 1)}
            className="ml-2 underline"
          >
            Try again
          </button>
        </div>
      )}

      {confirmReload && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <span>Discard unsaved changes and reload from MongoDB?</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmReload(false)}
              className="rounded-lg border border-amber-300 px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={restoreDraft}
              className="rounded-lg bg-amber-800 px-4 py-2 font-bold text-white"
            >
              Reload
            </button>
          </div>
        </div>
      )}

      {!loaded ? (
        <div className="rounded-xl border border-[var(--border)] p-6 text-sm text-[var(--muted)]">
          Loading section from MongoDB...
        </div>
      ) : (
        <>
          <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
            <div className="border-b border-[var(--border)] p-5 sm:p-7">
              <h2 className="text-lg font-bold">Section Content</h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Editing {languageName}.
                <span className="ml-1 text-red-500">*</span> English fields are
                required.
              </p>
            </div>

            <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-7">
              {config.fields.map((field) => (
                <div
                  key={field.key}
                  className={
                    ["badge", "title", "description"].includes(field.key)
                      ? "sm:col-span-2"
                      : ""
                  }
                >
                  {renderField(field, draft.content)}
                </div>
              ))}
            </div>
          </section>

          {config.cardFields && (
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-5 sm:p-7">
                <div>
                  <h2 className="text-lg font-bold">
                    {config.cardName} Cards ({draft.cards.length})
                  </h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Manage repeatable items for this section.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addCard}
                  disabled={busy}
                  className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  <Plus size={17} />
                  Add {config.cardName}
                </button>
              </div>

              <div className="space-y-3 p-5 sm:p-7">
                {draft.cards.length === 0 && (
                  <p className="rounded-xl border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">
                    No cards added yet.
                  </p>
                )}

                {draft.cards.map((card, index) => (
                  <div
                    key={card.id}
                    className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]"
                  >
                    <div className="flex items-center gap-3 p-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(expandedId === card.id ? null : card.id)
                        }
                        aria-expanded={expandedId === card.id}
                        className="flex flex-1 items-center justify-between text-left text-sm font-semibold"
                      >
                        {config.cardName} {index + 1}
                        <ChevronDown
                          size={18}
                          className={`transition-transform ${
                            expandedId === card.id ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDeletingId(card.id)}
                        aria-label={`Remove ${config.cardName} ${index + 1}`}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    {deletingId === card.id && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-red-300 bg-red-500/5 p-4 text-sm">
                        <span>Remove this {config.cardName}?</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setDeletingId(null)}
                            className="rounded-lg border border-[var(--border)] px-3 py-2"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => removeCard(card.id)}
                            className="rounded-lg bg-red-600 px-3 py-2 font-bold text-white"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}

                    {expandedId === card.id && (
                      <div className="grid gap-5 border-t border-[var(--border)] p-4 sm:grid-cols-2">
                        {config.cardFields.map((field) => (
                          <div
                            key={field.key}
                            className={
                              [
                                "description",
                                "review",
                                "bio",
                                "excerpt",
                              ].includes(field.key)
                                ? "sm:col-span-2"
                                : ""
                            }
                          >
                            {renderField(field, card, card.id)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <AdminStickyFooter
            onReload={reloadDraft}
            onSave={saveDraft}
            saving={saving}
            busy={busy}
            saveLabel="Save Section"
            savingLabel="Saving..."
          />
        </>
      )}
    </div>
  );
}
