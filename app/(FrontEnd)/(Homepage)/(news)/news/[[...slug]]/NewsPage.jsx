"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowLeft, FiArrowRight, FiDownload, FiMaximize, FiX } from "react-icons/fi";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";
import PageBanner from "@/app/components/site/PageBanner";
import Navbar from "@/app/(FrontEnd)/(Homepage)/Home/Navbar";
import Footer from "@/app/(FrontEnd)/(Homepage)/Home/Footer";

const EASE = [0.22, 1, 0.36, 1];
const PAD = "px-[clamp(20px,7.6vw,180px)]";
const RADIUS = "clamp(10px,.75vw,20px)";
const GAP = "clamp(18px, 2.82vw, 70px)";
const LOCALE = { en: "en-US", ps: "ps-AF", fa: "fa-AF" };

const CARD = {
  rest: { y: 0, boxShadow: "0 0 0 0 rgba(0,0,0,0)", transition: { duration: 0.4, ease: EASE } },
  hover: {
    y: -8,
    boxShadow: "0 24px 48px -14px rgba(0,0,0,.65)",
    transition: { duration: 0.4, ease: EASE },
  },
};
const ZOOM = {
  rest: { scale: 1, transition: { duration: 0.8, ease: EASE } },
  hover: { scale: 1.08, transition: { duration: 0.8, ease: EASE } },
};
const SHOW = {
  rest: { opacity: 0, y: 16, transition: { duration: 0.3 } },
  hover: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};
const BTN =
  "grid cursor-pointer place-items-center rounded-full bg-black/40 text-white opacity-80 backdrop-blur-sm transition duration-300 hover:bg-black/60 group-hover:opacity-100 [&>svg]:size-[48%]";
const BTN_SIZE = { width: "clamp(32px,2.1vw,56px)", height: "clamp(32px,2.1vw,56px)" };
const CHIP =
  "inline-block rounded-md bg-site-text/[0.12] px-[.85em] py-[.5em] font-semibold leading-none text-site-text";

// article text styles (sizes are in em, so they follow the body font size)
const BODY = [
  "text-site-text/85",
  "[&_p]:mb-[1.2em]",
  "[&_p:first-child]:text-[1.12em] [&_p:first-child]:text-site-text",
  "[&_strong]:font-semibold [&_strong]:text-site-text",
  "[&_h2]:mb-[.6em] [&_h2]:mt-[1.9em] [&_h2]:text-[1.5em] [&_h2]:font-semibold [&_h2]:leading-[1.3] [&_h2]:text-site-text [&_h2:first-child]:mt-0",
  "[&_h3]:mb-[.5em] [&_h3]:mt-[1.6em] [&_h3]:text-[1.2em] [&_h3]:font-semibold [&_h3]:leading-[1.35] [&_h3]:text-site-text [&_h3:first-child]:mt-0",
  "[&_ul]:mb-[1.2em] [&_ul]:list-disc [&_ul]:ps-[1.4em]",
  "[&_ol]:mb-[1.2em] [&_ol]:list-decimal [&_ol]:ps-[1.4em]",
  "[&_li]:mb-[.55em] [&_li]:ps-[.2em] [&_li]:marker:text-site-accent [&_li[data-list=bullet]]:list-disc [&_.ql-ui]:hidden",
  "[&_blockquote]:my-[1.6em] [&_blockquote]:border-s-4 [&_blockquote]:border-site-accent [&_blockquote]:ps-[1.2em] [&_blockquote]:italic [&_blockquote]:text-site-text",
  "[&_a]:text-site-accent [&_a]:underline [&_a]:underline-offset-4",
  "[&_img]:my-[1.6em] [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl",
].join(" ");

const lab = (t, x) => (typeof x === "string" ? x : t(x) || "");

// download + fullscreen buttons on an image
function Tools({ img, onView }) {
  return (
    <div
      className="absolute z-10 flex flex-col"
      style={{
        insetInlineStart: "clamp(10px,.63vw,18px)",
        top: "clamp(10px,.63vw,18px)",
        gap: "clamp(6px,.68vw,18px)",
      }}
    >
      <motion.a
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.92 }}
        href={img}
        download
        aria-label="Download"
        className={BTN}
        style={BTN_SIZE}
      >
        <FiDownload />
      </motion.a>
      <motion.button
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.92 }}
        type="button"
        aria-label="View"
        onClick={() => onView(img)}
        className={BTN}
        style={BTN_SIZE}
      >
        <FiMaximize />
      </motion.button>
    </div>
  );
}

// date · read time
function Meta({ date, read }) {
  return (
    <p className="leading-[1.25] text-site-muted" style={{ fontSize: "clamp(13px,.92vw,26px)" }}>
      <span className="text-site-text/80">{date}</span>
      {date && read && <span className="mx-[.35em]">·</span>}
      <span>{read}</span>
    </p>
  );
}

export default function NewsPage({
  content = {},
  items = [],
  current = "",
  banner = "",
  bannerTitle,
}) {
  const { t, lang, dir, site } = useSite();
  const [view, setView] = useState(null);

  useEffect(() => {
    if (!view) return;
    const onKey = (e) => e.key === "Escape" && setView(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  const T = (k) => lab(t, content[k]); // every label comes from the admin
  const brand = site?.brand || {};
  const brandName = lab(t, brand.name);
  const Back = dir === "rtl" ? FiArrowRight : FiArrowLeft;

  const info = (p) => {
    const d = new Date(p.date);
    const date = isNaN(d)
      ? ""
      : d.toLocaleDateString(`${LOCALE[lang] || "en-US"}-u-ca-gregory`, {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        });
    const n = parseInt(p.readTime, 10);
    return [date, n && T("readLabel") ? `${n} ${T("readLabel")}` : ""];
  };

  const item = current ? items.find((x) => x.slug === current) : null;
  const others = items.filter((x) => x.slug !== current).slice(0, 3);

  // section heading (eyebrow, title, intro are all optional)
  const heading = (eyebrow, title, intro) =>
    (eyebrow || title || intro) && (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: EASE }}
        className="text-start"
        style={{ marginBottom: "clamp(22px,2.4vw,60px)" }}
      >
        {eyebrow && (
          <p
            className="font-medium leading-none text-site-accent"
            style={{ fontSize: "clamp(14px,.84vw,24px)", marginBottom: "clamp(6px,.5vw,12px)" }}
          >
            {eyebrow}
          </p>
        )}
        {title && (
          <h2
            className="font-semibold leading-tight text-site-text"
            style={{ fontSize: "clamp(26px,2.4vw,76px)" }}
          >
            {title}
          </h2>
        )}
        {intro && (
          <p
            className="max-w-[46rem] text-site-muted"
            style={{
              marginTop: "clamp(8px,.8vw,20px)",
              fontSize: "clamp(15px,1vw,26px)",
              lineHeight: 1.7,
            }}
          >
            {intro}
          </p>
        )}
      </motion.div>
    );

  // news card (same design as the home page)
  const card = (p, i) => {
    const name = lab(t, p.title);
    const cat = lab(t, p.category);
    const href = `/news/${p.slug}`;
    const [date, read] = info(p);
    return (
      <motion.div
        key={p.slug}
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.8, ease: EASE, delay: (i % 3) * 0.15 }}
      >
        <motion.article
          initial="rest"
          animate="rest"
          whileHover="hover"
          variants={CARD}
          className="group h-full overflow-hidden bg-site-text/[0.06]"
          style={{ borderRadius: RADIUS }}
        >
          <div className="relative overflow-hidden">
            <Link
              href={href}
              aria-label={name}
              className="block aspect-square overflow-hidden bg-site-surface"
            >
              {p.image && (
                <motion.img
                  variants={ZOOM}
                  src={p.image}
                  alt={name}
                  loading="lazy"
                  draggable={false}
                  className="size-full object-cover"
                />
              )}
            </Link>

            {p.image && (
              <motion.div
                variants={SHOW}
                className="pointer-events-none absolute inset-x-0 bottom-0 hidden items-center bg-gradient-to-t from-black/70 to-transparent text-white sm:flex"
                style={{
                  gap: "clamp(8px,.8vw,20px)",
                  padding: "clamp(24px,2.6vw,70px) clamp(12px,1.4vw,36px) clamp(10px,1.4vw,36px)",
                }}
              >
                <span
                  className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-site-accent/70 bg-black/40 font-semibold text-site-accent"
                  style={{
                    width: "clamp(36px,3.3vw,84px)",
                    height: "clamp(36px,3.3vw,84px)",
                    fontSize: "clamp(12px,1vw,26px)",
                  }}
                >
                  {brand.logo ? (
                    <img src={brand.logo} alt="" className="size-full object-contain p-[12%]" />
                  ) : (
                    brand.emblem || brandName.slice(0, 2)
                  )}
                </span>
                <span className="leading-tight">
                  {T("postedBy") && (
                    <span
                      className="block text-white/70"
                      style={{ fontSize: "clamp(11px,.9vw,24px)" }}
                    >
                      {T("postedBy")}
                    </span>
                  )}
                  <span className="block font-bold" style={{ fontSize: "clamp(13px,1.05vw,28px)" }}>
                    {brandName}
                  </span>
                </span>
              </motion.div>
            )}

            {p.image && <Tools img={p.image} onView={setView} />}
          </div>

          <div
            style={{
              padding: "clamp(16px,1.72vw,44px) clamp(18px,1.41vw,40px) clamp(18px,1.3vw,36px)",
            }}
          >
            <Link href={href} className="block">
              <Meta date={date} read={read} />
              <h3
                className="font-bold leading-[1.3] text-site-text transition-colors duration-300 group-hover:text-site-accent"
                style={{ marginTop: "clamp(6px,.42vw,12px)", fontSize: "clamp(17px,1.4vw,44px)" }}
              >
                {name}
              </h3>
            </Link>
            {cat && (
              <span
                className={`${CHIP} transition-colors duration-300 group-hover:bg-site-text/20`}
                style={{ marginTop: "clamp(12px,.83vw,24px)", fontSize: "clamp(13px,.94vw,26px)" }}
              >
                {cat}
              </span>
            )}
          </div>
        </motion.article>
      </motion.div>
    );
  };

  const grid = (list) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ gap: GAP }}>
      {list.map(card)}
    </div>
  );

  const [date, read] = item ? info(item) : [];
  const name = item ? lab(t, item.title) : "";
  const cat = item ? lab(t, item.category) : "";
  const body = item?.body ? t(item.body) : "";

  return (
    <div dir={dir} className="min-h-screen bg-site-bg text-site-text">
      <Navbar />
      <PageBanner
        image={banner}
        title={bannerTitle}
        crumbs={item ? [{ label: bannerTitle, href: "/news" }] : []}
      />

      <main className={PAD} style={{ paddingBlock: "clamp(40px,5vw,110px)" }}>
        {/* ALL NEWS */}
        {!item && (
          <>
            {heading(T("eyebrow"), T("heading"), T("intro"))}
            {items.length ? grid(items) : <p className="text-site-muted">{T("emptyLabel")}</p>}
          </>
        )}

        {/* ONE ARTICLE */}
        {item && (
          <>
            <div
              className="grid items-start lg:grid-cols-[1fr_1.1fr]"
              style={{ gap: "clamp(28px,4vw,100px)" }}
            >
              {/* image (square, stays in view while reading) */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE }}
                className="group relative overflow-hidden bg-site-surface lg:sticky lg:top-28"
                style={{ borderRadius: RADIUS }}
              >
                {item.image && (
                  <>
                    <img
                      src={item.image}
                      alt={name}
                      draggable={false}
                      className="aspect-square w-full object-cover"
                    />
                    <Tools img={item.image} onView={setView} />
                  </>
                )}
              </motion.div>

              {/* text */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
                className="text-start"
              >
                <Meta date={date} read={read} />
                <h1
                  className="font-bold leading-[1.25] text-site-text"
                  style={{ marginTop: "clamp(8px,.7vw,18px)", fontSize: "clamp(26px,2.5vw,80px)" }}
                >
                  {name}
                </h1>
                {cat && (
                  <span
                    className={CHIP}
                    style={{
                      marginTop: "clamp(14px,1vw,28px)",
                      fontSize: "clamp(13px,.94vw,26px)",
                    }}
                  >
                    {cat}
                  </span>
                )}

                {body && (
                  <div
                    className={BODY}
                    style={{
                      maxWidth: "68ch",
                      marginTop: "clamp(20px,2vw,50px)",
                      fontSize: "clamp(17px,1vw,26px)",
                      lineHeight: lang === "en" ? 1.85 : 2,
                    }}
                  >
                    <RichContent value={body} />
                  </div>
                )}

                {T("backLabel") && (
                  <Link
                    href="/news"
                    className="group/b inline-flex items-center rounded-[10px] bg-site-button font-semibold text-white transition-colors duration-300 hover:bg-site-button-hover"
                    style={{
                      marginTop: "clamp(8px,1vw,24px)",
                      gap: "clamp(8px,.6vw,16px)",
                      padding: "clamp(12px,.85vw,24px) clamp(22px,1.8vw,48px)",
                      fontSize: "clamp(15px,.88vw,24px)",
                    }}
                  >
                    <Back className="transition-transform duration-300 group-hover/b:-translate-x-1 rtl:group-hover/b:translate-x-1" />
                    {T("backLabel")}
                  </Link>
                )}
              </motion.div>
            </div>

            {/* more news */}
            {others.length > 0 && (
              <div
                className="border-t border-site-text/10"
                style={{ marginTop: "clamp(40px,5vw,120px)", paddingTop: "clamp(30px,4vw,100px)" }}
              >
                {heading("", T("heading"))}
                {grid(others)}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />

      {/* full-screen image */}
      <AnimatePresence>
        {view && (
          <motion.div
            key="viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[200] grid place-items-center bg-black/90 p-4"
            onClick={() => setView(null)}
          >
            <button
              type="button"
              aria-label="Close"
              className="absolute end-4 top-4 grid size-11 cursor-pointer place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <FiX size={22} />
            </button>
            <motion.img
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              src={view}
              alt=""
              className="max-h-full max-w-full object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
