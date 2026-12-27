"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";
import PageBanner from "@/app/components/site/PageBanner";
import Navbar from "@/app/(FrontEnd)/(Homepage)/Home/Navbar";
import Footer from "@/app/(FrontEnd)/(Homepage)/Home/Footer";

const TXT = {
  title: { en: "Our Businesses", ps: "زموږ سوداګرۍ", fa: "کسب‌وکارهای ما" },
  eyebrow: { en: "What we do", ps: "موږ څه کوو", fa: "کارهای ما" },
  heading: {
    en: "Built on quality, trust and long-term partnerships.",
    ps: "په کیفیت، باور او اوږدمهالو همکاریو ولاړ.",
    fa: "بنا شده بر کیفیت، اعتماد و همکاری‌های بلندمدت.",
  },
  intro: {
    en: "Explore the sectors where Oxin Ariana Group delivers exceptional services across Afghanistan.",
    ps: "هغه برخې وپیژنئ چې اکسین اریانا ګروپ په ټول افغانستان کې پکې ځانګړې خدمتونه وړاندې کوي.",
    fa: "بخش‌هایی را بشناسید که گروه اکسین آریانا در سراسر افغانستان در آن‌ها خدمات برجسته ارائه می‌دهد.",
  },
  all: { en: "All Businesses", ps: "ټولې سوداګرۍ", fa: "همه کسب‌وکارها" },
  other: { en: "Other Businesses", ps: "نورې سوداګرۍ", fa: "سایر کسب‌وکارها" },
  talk: { en: "Contact us", ps: "موږ سره اړیکه", fa: "تماس با ما" },
  empty: {
    en: "No businesses yet.",
    ps: "تر اوسه سوداګرۍ نشته.",
    fa: "هنوز کسب‌وکاری وجود ندارد.",
  },
};

const PAD = "px-[clamp(20px,7.6vw,180px)]";
const EASE = [0.22, 1, 0.36, 1];

// rich text -> plain text (for the short excerpt on cards)
const plain = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/* ───────────── one card ───────────── */

function Card({ item, i }) {
  const { t, ui } = useSite();
  const excerpt = plain(t(item.description));

  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.65, delay: (i % 3) * 0.1, ease: EASE }}
      className="h-full"
    >
      <Link
        href={`/businesses/${item.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-[10px] border border-site-text/10 bg-site-card transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1.5 hover:border-site-accent/50 hover:shadow-2xl"
      >
        {/* image */}
        <span className="relative block aspect-[4/3] overflow-hidden bg-black">
          {item.image && (
            <img
              src={item.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          )}
          <span className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
          <span className="absolute start-[clamp(12px,1.2vw,24px)] top-[clamp(12px,1.2vw,24px)] rounded-full bg-black/55 px-[clamp(10px,.9vw,18px)] py-[clamp(3px,.3vw,6px)] text-[clamp(12px,.9vw,17px)] font-bold tracking-widest text-site-accent backdrop-blur">
            {String(item.n).padStart(2, "0")}
          </span>
        </span>

        {/* body */}
        <span className="flex flex-1 flex-col gap-[clamp(8px,.8vw,16px)] p-[clamp(18px,1.8vw,36px)]">
          <span className="text-[clamp(22px,1.8vw,38px)] font-bold leading-tight">
            <RichContent value={t(item.name)} inline as="span" />
          </span>

          {excerpt && (
            <span className="line-clamp-3 text-[clamp(14px,1.05vw,20px)] leading-[1.7] text-site-muted">
              {excerpt}
            </span>
          )}

          <span className="mt-auto inline-flex items-center gap-2 pt-[clamp(6px,.8vw,16px)] text-[clamp(14px,1vw,19px)] font-semibold text-site-accent">
            {ui("readMore")}
            <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-1.5" />
          </span>
        </span>

        {/* gold line that grows on hover */}
        <span className="absolute inset-x-0 bottom-0 h-[3px] origin-[0_50%] scale-x-0 bg-site-accent transition-transform duration-500 group-hover:scale-x-100 rtl:origin-[100%_50%]" />
      </Link>
    </motion.div>
  );
}

function Grid({ items }) {
  return (
    <div className="grid grid-cols-1 gap-[clamp(18px,1.8vw,36px)] sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (
        <Card key={it.slug} item={it} i={i} />
      ))}
    </div>
  );
}

/* ───────────── page ───────────── */

export default function BusinessesPage({ items, current, head = {}, banner }) {
  const { t, lang } = useSite();
  const L = (d) => d[lang] || d.en;
  // text from the admin, or the built-in text if it is empty
  const H = (k) => t(head[k]) || L(TXT[k]);

  const list = items.map((x, i) => ({ ...x, n: i + 1 })); // numbers 01, 02, 03…
  const others = current ? list.filter((x) => x.slug !== current.slug) : [];
  const num = current ? list.find((x) => x.slug === current.slug)?.n : 0;

  return (
    <>
      <Navbar />
      <main className="bg-site-bg text-site-text">
        <PageBanner
          image={banner}
          title={current ? current.name : TXT.title}
          crumbs={current ? [{ label: TXT.title, href: "/businesses" }] : []}
        />

        {current ? (
          <>
            {/* one business */}
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className={`${PAD} grid items-start gap-[clamp(24px,4.5vw,90px)] pb-[clamp(40px,5vw,110px)] lg:grid-cols-[1.05fr_1fr]`}
            >
              {current.image && (
                <div className="relative overflow-hidden rounded-[10px] bg-black lg:sticky lg:top-[clamp(90px,8vw,150px)]">
                  <img
                    src={current.image}
                    alt=""
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="absolute start-[clamp(14px,1.4vw,28px)] top-[clamp(14px,1.4vw,28px)] rounded-full bg-black/55 px-[clamp(12px,1vw,20px)] py-[clamp(4px,.35vw,8px)] text-[clamp(13px,1vw,19px)] font-bold tracking-widest text-site-accent backdrop-blur">
                    {String(num).padStart(2, "0")}
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-[clamp(20px,2vw,40px)]">
                <p className="text-[clamp(12px,.9vw,18px)] font-bold uppercase tracking-[.3em] text-site-accent">
                  {L(TXT.title)}
                </p>
                <h2 className="text-[clamp(28px,2.8vw,56px)] font-bold leading-[1.1]">
                  <RichContent value={t(current.name)} inline as="span" />
                </h2>

                <RichContent
                  value={t(current.description)}
                  className="text-[clamp(16px,1.3vw,26px)] leading-[1.85] text-site-text/90 [&_p]:mb-[1em]"
                />

                <div className="flex flex-wrap items-center gap-[clamp(16px,1.6vw,32px)]">
                  <Link
                    href="/contact"
                    className="group inline-flex h-[clamp(44px,3vw,64px)] items-center gap-2 rounded-[6px] bg-site-button px-[clamp(20px,2vw,40px)] text-[clamp(14px,1vw,20px)] font-bold text-white transition-colors hover:bg-site-button-hover"
                  >
                    {L(TXT.talk)}
                    <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                  </Link>
                  <Link
                    href="/businesses"
                    className="group inline-flex items-center gap-2 text-[clamp(15px,1.1vw,21px)] font-semibold text-site-accent"
                  >
                    <FiArrowLeft className="transition-transform duration-300 group-hover:-translate-x-1 rtl:-scale-x-100 rtl:group-hover:translate-x-1" />
                    {L(TXT.all)}
                  </Link>
                </div>
              </div>
            </motion.section>

            {/* the other businesses */}
            {others.length > 0 && (
              <section
                className={`${PAD} border-t border-site-text/10 pt-[clamp(32px,4vw,90px)] pb-[clamp(48px,6vw,130px)]`}
              >
                <h2 className="mb-[clamp(18px,2vw,40px)] text-[clamp(26px,2.6vw,50px)] font-bold">
                  {L(TXT.other)}
                </h2>
                <Grid items={others} />
              </section>
            )}
          </>
        ) : (
          /* all businesses */
          <section className={`${PAD} pb-[clamp(48px,6vw,130px)]`}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: EASE }}
              className="mb-[clamp(28px,3.6vw,80px)] flex max-w-[60ch] flex-col gap-[clamp(10px,1.1vw,22px)]"
            >
              <p className="text-[clamp(12px,.9vw,18px)] font-bold uppercase tracking-[.3em] text-site-accent">
                {H("eyebrow")}
              </p>
              <h2 className="text-[clamp(28px,3.2vw,64px)] font-bold leading-[1.1]">
                {H("heading")}
              </h2>
              <p className="text-[clamp(15px,1.2vw,23px)] leading-relaxed text-site-muted">
                {H("intro")}
              </p>
            </motion.div>

            {list.length ? <Grid items={list} /> : <p className="opacity-70">{L(TXT.empty)}</p>}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
