"use client";

import { Fragment, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { FiChevronRight } from "react-icons/fi";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";

const SIDE = "clamp(20px,7.6vw,180px)";
const FALLBACK = "/images/about-hero.jpg";
const HOME = { en: "Home", ps: "کور", fa: "خانه" };

/*
  <PageBanner
    image="/media/..."                          optional (falls back to the About hero)
    title={{ en, ps, fa }}                      big title + last breadcrumb
    homeLabel={{ en, ps, fa }}                  optional
    crumbs={[{ label: {en,ps,fa}, href: "/x" }]} optional middle links
  />
*/
export default function PageBanner({ image, title, homeLabel, crumbs = [] }) {
  const { t, dir } = useSite();
  const box = useRef(null);

  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);

  const Sep = () => (
    <li aria-hidden="true">
      <FiChevronRight className="rtl:rotate-180" />
    </li>
  );

  return (
    <>
      <section ref={box} dir={dir} className="relative h-svh w-full overflow-hidden bg-black">
        <motion.div style={{ y }} className="absolute inset-x-0 -top-[20%] h-[120%]">
          <motion.img
            src={image || FALLBACK}
            alt=""
            fetchPriority="high"
            decoding="async"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            onError={(e) => (e.currentTarget.style.display = "none")}
            className="h-full w-full object-cover"
          />
        </motion.div>

        <div className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-black/25" />

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 z-10 font-bold leading-none tracking-[-0.03em] text-white"
          style={{
            paddingInline: SIDE,
            bottom: "clamp(32px,3.5vw,80px)",
            fontSize: "clamp(40px,4.7vw,110px)",
          }}
        >
          <RichContent inline value={t(title)} />
        </motion.h1>
      </section>

      <nav
        aria-label="Breadcrumb"
        dir={dir}
        className="bg-site-bg transition-colors duration-500"
        style={{ paddingInline: SIDE, paddingBlock: "clamp(16px,2.6vw,56px)" }}
      >
        <ol
          className="flex flex-wrap items-center text-site-text"
          style={{ fontSize: "clamp(14px,1.05vw,24px)", gap: "clamp(6px,.5vw,12px)" }}
        >
          <li>
            <Link href="/" className="font-semibold transition-colors hover:text-site-accent">
              {t(homeLabel || HOME)}
            </Link>
          </li>
          {crumbs.map((c) => (
            <Fragment key={c.href}>
              <Sep />
              <li>
                <Link
                  href={c.href}
                  className="font-semibold transition-colors hover:text-site-accent"
                >
                  <RichContent inline value={t(c.label)} />
                </Link>
              </li>
            </Fragment>
          ))}
          <Sep />
          <li aria-current="page" className="opacity-90">
            <RichContent inline value={t(title)} />
          </li>
        </ol>
      </nav>
    </>
  );
}
