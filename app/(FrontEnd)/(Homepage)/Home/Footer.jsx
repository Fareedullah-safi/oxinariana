"use client";

import { useState } from "react";
import Link from "next/link";
import { FaCheck } from "react-icons/fa6";
import RichContent from "@/app/components/RichContent";
import { useSite, SOCIAL_ICONS } from "@/app/components/site/SiteProvider";

/* brand colours for the social circles */
const BRAND = {
  facebook: "bg-[#1877F2]",
  youtube: "bg-[#FF0000]",
  instagram: "bg-[#E1306C]",
  x: "bg-black",
  linkedin: "bg-[#0A66C2]",
  tiktok: "bg-black",
  whatsapp: "bg-[#25D366]",
  telegram: "bg-[#229ED9]",
};

/* internal -> next/link, external -> normal <a> */
function Anchor({ href = "#", children, ...props }) {
  if (/^(https?:|mailto:|tel:)/.test(href)) {
    const ext = href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return (
      <a href={href} {...ext} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

function Heading({ children }) {
  if (!children) return null;
  return <h3 className="mb-4 text-[17px] font-bold leading-snug text-site-text">{children}</h3>;
}

const muted = "text-sm leading-6 text-site-muted";
const strongLink = "text-[15px] font-bold text-site-text transition-colors hover:text-site-accent";

/* ───────── newsletter ───────── */
function Newsletter() {
  const { site, t } = useSite();
  const f = site.footer;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | done | error

  async function submit(e) {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("failed");
      setEmail("");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <Heading>{t(f.newsletterTitle)}</Heading>

      <form onSubmit={submit} className="space-y-4">
        <div
          className={`flex items-center rounded-xl border bg-site-card p-1.5 transition-colors focus-within:border-site-accent ${
            status === "error" ? "border-red-500 ring-2 ring-red-500/40" : "border-site-text/10"
          }`}
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status !== "idle") setStatus("idle");
            }}
            placeholder={t(f.emailPlaceholder) || "Email address"}
            autoComplete="email"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-site-text outline-none placeholder:text-site-muted"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="shrink-0 rounded-lg px-4 py-2.5 text-sm font-bold text-site-text transition-colors hover:text-site-accent disabled:cursor-wait disabled:opacity-60"
          >
            {status === "loading" ? (
              "…"
            ) : status === "done" ? (
              <FaCheck className="text-site-accent" aria-label="Done" />
            ) : (
              t(f.signUpLabel) || "Sign Up"
            )}
          </button>
        </div>

        {f.consent && (
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              required
              className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--color-site-accent)]"
            />
            <span className="text-[13px] leading-5 text-site-muted">{t(f.consent)}</span>
          </label>
        )}
      </form>
    </div>
  );
}

/* ───────── footer ───────── */
export default function Footer() {
  const { site, t, ui } = useSite();
  const f = site.footer;
  const { brand, socials } = site;
  const phoneHref = f.phone ? `tel:${String(f.phone).replace(/[^\d+]/g, "")}` : null;

  return (
    <footer className="relative border-t border-site-text/10 bg-site-surface text-site-text">
      {/* px-24 on desktop keeps content clear of the fixed Light/Dark + Follow Us rails */}
      <div className="mx-auto max-w-[1400px] px-6 pb-20 pt-14 sm:px-10 lg:px-24 lg:pb-24 lg:pt-20">
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_minmax(0,1.3fr)]">
          {/* 1 · logo + socials */}
          <div>
            <Link href="/" aria-label={t(brand.name)} className="inline-block">
              {brand.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brand.logo}
                  alt={t(brand.name)}
                  loading="lazy"
                  className="max-h-24 w-auto object-contain"
                />
              ) : (
                <span className="font-serif-luxury grid size-20 place-items-center rounded-full border border-site-accent/70 text-2xl text-site-text sm:size-24 sm:text-3xl">
                  {brand.emblem}
                </span>
              )}
            </Link>

            {socials.length > 0 && (
              <ul className="mt-7 flex flex-wrap gap-2.5">
                {socials.map((s) => {
                  const Icon = SOCIAL_ICONS[s.platform];
                  if (!Icon) return null;
                  return (
                    <li key={s.id}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.platform}
                        className={`grid size-9 place-items-center rounded-full text-[15px] text-white ring-1 ring-white/10 transition-transform duration-200 hover:-translate-y-0.5 hover:scale-110 ${
                          BRAND[s.platform] || "bg-site-card"
                        }`}
                      >
                        <Icon />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 2 · head office + contacts */}
          <div>
            <Heading>{t(f.regionTitle)}</Heading>
            {f.address && (
              <RichContent
                value={t(f.address)}
                className={`${muted} [&_p]:mb-2 [&_p:first-child]:font-bold [&_p:first-child]:text-site-text`}
              />
            )}

            {(f.phone || f.fax) && (
              <div className="mt-8">
                <Heading>{t(f.contactsTitle)}</Heading>
                <ul className={`space-y-1 ${muted}`}>
                  {f.phone && (
                    <li>
                      {ui("tel")}:{" "}
                      <a
                        href={phoneHref}
                        dir="ltr"
                        className="transition-colors hover:text-site-accent"
                      >
                        {f.phone}
                      </a>
                    </li>
                  )}
                  {f.fax && (
                    <li>
                      {ui("fax")}: <span dir="ltr">{f.fax}</span>
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* 3 · work inquiries + career */}
          <div>
            {(f.inquiriesTitle || f.inquiriesText || f.inquiriesEmail) && (
              <>
                <Heading>{t(f.inquiriesTitle)}</Heading>
                {f.inquiriesText && <p className={muted}>{t(f.inquiriesText)}</p>}
                {f.inquiriesEmail && (
                  <a
                    href={`mailto:${f.inquiriesEmail}`}
                    className={`mt-1 inline-block break-all ${strongLink}`}
                  >
                    {f.inquiriesEmail}
                  </a>
                )}
              </>
            )}

            {(f.careerTitle || f.careerText || f.careerLinkLabel) && (
              <div className="mt-8">
                <Heading>{t(f.careerTitle)}</Heading>
                {f.careerText && <p className={muted}>{t(f.careerText)}</p>}
                {f.careerLinkLabel && f.careerHref && (
                  <Anchor href={f.careerHref} className={`mt-1 inline-block ${strongLink}`}>
                    {t(f.careerLinkLabel)}
                  </Anchor>
                )}
              </div>
            )}
          </div>

          {/* 4 · newsletter */}
          <div className="sm:max-w-md lg:max-w-none">
            <Newsletter />
          </div>
        </div>
      </div>

      {/* bottom bar */}
      <div className="border-t border-site-text/10">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-6 py-5 text-[13px] text-site-muted sm:px-10 md:flex-row md:items-center md:justify-between lg:px-24">
          <RichContent value={t(f.copyright)} inline as="p" />

          {f.legal?.length > 0 && (
            <nav aria-label="Legal" className="flex flex-wrap items-center">
              {f.legal.map((l, i) => (
                <span key={l.id || i} className="flex items-center">
                  {i > 0 && (
                    <span aria-hidden className="mx-3 opacity-40">
                      |
                    </span>
                  )}
                  <Anchor href={l.href} className="transition-colors hover:text-site-accent">
                    {t(l.label)}
                  </Anchor>
                </span>
              ))}
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
