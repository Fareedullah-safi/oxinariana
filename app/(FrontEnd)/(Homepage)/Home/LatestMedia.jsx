"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { FiArrowLeft, FiArrowRight, FiDownload, FiMaximize, FiX } from "react-icons/fi";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";

const EASE = [0.22, 1, 0.36, 1];
const LOCALE = { en: "en-US", ps: "ps-AF", fa: "fa-AF" };
const MIN_READ = {
  en: (n) => `${n} min read`,
  ps: (n) => `${n} دقیقې لوست`,
  fa: (n) => `${n} دقیقه مطالعه`,
};
const POSTED_BY = { en: "Posted by", ps: "خپرونکی", fa: "منتشر شده توسط" };

// extra space under the chip on desktop: 1st = big, 2nd = medium, 3rd = small (none)
// change these two numbers to make the steps bigger or smaller
const EXTRA = ["lg:block lg:h-[3.6vw]", "lg:block lg:h-[1.8vw]", null];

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

export default function LatestMedia({ content = {}, posts = [] }) {
  const { t, ui, dir, lang, site } = useSite();
  const rtl = dir === "rtl";
  const [view, setView] = useState(null);

  useEffect(() => {
    if (!view) return;
    const onKey = (e) => e.key === "Escape" && setView(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  if (!posts.length) return null;

  const label = (x) => (typeof x === "string" ? x : t(x) || "");
  const brand = site?.brand || {};
  const brandName = label(brand.name);

  // "Latest" (small) + "Media" (big)
  let eyebrow = label(content.eyebrow);
  let title = label(content.title);
  if (!eyebrow && !title) {
    const [first, ...rest] = ui("latestMedia").split(" ");
    eyebrow = rest.length ? first : "";
    title = rest.length ? rest.join(" ") : first;
  }

  const meta = (p) => {
    const d = new Date(p.date);
    const date = isNaN(d)
      ? ""
      : d.toLocaleDateString(`${LOCALE[lang] || "en-US"}-u-ca-gregory`, {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        });
    return [date, (MIN_READ[lang] || MIN_READ.en)(parseInt(p.readTime, 10) || 1)];
  };

  const Arrow = rtl ? FiArrowLeft : FiArrowRight;
  const radius = "clamp(10px,.75vw,20px)";

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="blog"
        dir={dir}
        className="bg-site-bg text-site-text"
        style={{ paddingBlock: "clamp(36px, 4.2vw, 90px)" }}
      >
        <div className="mx-auto w-[calc(100%-2rem)] sm:w-[calc(100%-5rem)] lg:w-[82.7%]">
          {/* heading */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
            className="text-start text-site-accent"
            style={{ marginBottom: "clamp(18px,1.9vw,50px)" }}
          >
            {eyebrow && (
              <RichContent as="p" inline value={eyebrow} className="font-medium leading-none" />
            )}
            <RichContent as="h2" inline value={title} className="font-semibold leading-none" />
            <style>{`
              #blog p.rich{font-size:clamp(14px,.84vw,24px);margin-bottom:clamp(4px,.35vw,10px)}
              #blog h2.rich{font-size:clamp(30px,2vw,70px)}
            `}</style>
          </motion.div>

          {/* cards: every row of 3 = big, medium, small */}
          <div
            className="grid grid-cols-1 items-start sm:grid-cols-2 lg:grid-cols-3"
            style={{ gap: "clamp(18px, 2.82vw, 70px)" }}
          >
            {posts.map((p, i) => {
              const col = i % 3;
              const img = p.image || p.cover || "";
              const name = label(p.title);
              const cat = label(p.category);
              const href = `/blog/${p.slug}`;
              const [date, read] = meta(p);

              return (
                <motion.div
                  key={p.id || p.slug}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.8, ease: EASE, delay: col * 0.15 }}
                >
                  <motion.article
                    initial="rest"
                    animate="rest"
                    whileHover="hover"
                    variants={CARD}
                    className="group overflow-hidden bg-site-text/[0.06]"
                    style={{ borderRadius: radius }}
                  >
                    {/* image (always square) */}
                    <div className="relative overflow-hidden">
                      <Link
                        href={href}
                        aria-label={name}
                        className="block aspect-square overflow-hidden bg-site-surface"
                      >
                        {img && (
                          <motion.img
                            variants={ZOOM}
                            src={img}
                            alt={name}
                            loading="lazy"
                            draggable={false}
                            className="size-full object-cover"
                          />
                        )}
                      </Link>

                      {/* "Posted by" (hover) */}
                      {img && (
                        <motion.div
                          variants={SHOW}
                          className="pointer-events-none absolute inset-x-0 bottom-0 hidden items-center bg-gradient-to-t from-black/70 to-transparent text-white sm:flex"
                          style={{
                            gap: "clamp(8px,.8vw,20px)",
                            padding:
                              "clamp(24px,2.6vw,70px) clamp(12px,1.4vw,36px) clamp(10px,1.4vw,36px)",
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
                              <img
                                src={brand.logo}
                                alt=""
                                className="size-full object-contain p-[12%]"
                              />
                            ) : (
                              brand.emblem || brandName.slice(0, 2)
                            )}
                          </span>
                          <span className="leading-tight">
                            <span
                              className="block text-white/70"
                              style={{ fontSize: "clamp(11px,.9vw,24px)" }}
                            >
                              {POSTED_BY[lang] || POSTED_BY.en}
                            </span>
                            <span
                              className="block font-bold"
                              style={{ fontSize: "clamp(13px,1.05vw,28px)" }}
                            >
                              {brandName}
                            </span>
                          </span>
                        </motion.div>
                      )}

                      {/* Download / Expand */}
                      {img && (
                        <div
                          className="absolute flex flex-col"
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
                            onClick={() => setView(img)}
                            className={BTN}
                            style={BTN_SIZE}
                          >
                            <FiMaximize />
                          </motion.button>
                        </div>
                      )}
                    </div>

                    {/* body */}
                    <div
                      style={{
                        padding:
                          "clamp(16px,1.72vw,44px) clamp(18px,1.41vw,40px) clamp(18px,1.3vw,36px)",
                      }}
                    >
                      <Link href={href} className="block">
                        <p
                          className="leading-[1.25] text-site-muted"
                          style={{ fontSize: "clamp(13px,.92vw,26px)" }}
                        >
                          <span className="text-site-text/80">{date}</span>
                          {date && <span className="mx-[.35em]">·</span>}
                          <span>{read}</span>
                        </p>
                        <h3
                          className="font-bold leading-[1.3] text-site-text transition-colors duration-300 group-hover:text-site-accent"
                          style={{
                            marginTop: "clamp(6px,.42vw,12px)",
                            fontSize: "clamp(17px,1.4vw,44px)",
                          }}
                        >
                          {name}
                        </h3>
                      </Link>

                      {cat && (
                        <span
                          className="inline-block rounded-md bg-site-text/[0.12] px-[.85em] py-[.5em] font-semibold leading-none text-site-text transition-colors duration-300 group-hover:bg-site-text/20"
                          style={{
                            marginTop: "clamp(12px,.83vw,24px)",
                            fontSize: "clamp(13px,.94vw,26px)",
                          }}
                        >
                          {cat}
                        </span>
                      )}

                      {/* desktop only: makes card 1 big and card 2 medium */}
                      {EXTRA[col] && <div aria-hidden className={`hidden ${EXTRA[col]}`} />}
                    </div>
                  </motion.article>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Read More News */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex justify-center"
          style={{ marginTop: "clamp(26px,2.8vw,68px)" }}
        >
          <motion.div
            initial="rest"
            animate="rest"
            whileHover="hover"
            whileTap={{ scale: 0.96 }}
            variants={{ rest: { y: 0 }, hover: { y: -3 } }}
          >
            <Link
              href="/blog"
              className="inline-flex items-center rounded-[10px] bg-site-button font-semibold text-white transition-colors duration-300 hover:bg-site-button-hover"
              style={{
                gap: "clamp(8px,.6vw,16px)",
                padding: "clamp(12px,.85vw,24px) clamp(22px,1.8vw,48px)",
                fontSize: "clamp(15px,.88vw,24px)",
              }}
            >
              {label(content.buttonLabel) || ui("readMoreNews")}
              <motion.span
                className="inline-flex"
                variants={{ rest: { x: 0 }, hover: { x: rtl ? -6 : 6 } }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <Arrow />
              </motion.span>
            </Link>
          </motion.div>
        </motion.div>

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
      </section>
    </MotionConfig>
  );
}
