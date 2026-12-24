"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { FiArrowRight, FiChevronRight } from "react-icons/fi";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";
import Navbar from "@/app/(FrontEnd)/(Homepage)/Home/Navbar";

/* ═══════════════════════════════════════════════════════════
   DEFAULT FALLBACKS (used if fields in DB are empty)
   ═══════════════════════════════════════════════════════════ */

const DEFAULTS = {
  hero: "/images/about-hero.jpg",
  person: "/images/about-chairman.jpg",
  team: "/images/about-team.jpg",
  title: { en: "About Us", ps: "زموږ په اړه", fa: "درباره ما" },
  homeLabel: { en: "Home", ps: "کور", fa: "خانه" },
  intro: {
    en: "<p>Oxin Ariana Group was founded to meet a real local need for a business partner with conviction, credibility, quality and reliable delivery. Since our establishment, we have achieved many accomplishments across Afghanistan.</p><p>I thank God for granting us these successes. I am thankful for every project of which we have been a part, and I guarantee that we will maintain these high levels of quality as we strive to grow bigger and expand further.</p>",
    ps: "<p>د اکسین اریانا ګروپ د یوې ریښتینې داخلي اړتیا د پوره کولو لپاره جوړ شو: داسې ملګری چې باور، اعتبار، کیفیت او په وخت سپارنه ولري. له تاسیس راهیسې مو په ټول افغانستان کې ډیرې بریاوې ترلاسه کړې دي.</p><p>د دې بریاوو لپاره له خدای څخه مننه کوم. د هر هغه پروژې لپاره چې برخه مو پکې درلوده مننه کوم، او ډاډ درکوم چې د لوی کېدو او پراختیا په هڅه کې به دا لوړ کیفیت وساتو.</p>",
    fa: "<p>گروه اکسین آریانا برای پاسخ به یک نیاز واقعی داخلی تأسیس شد: شریکی با باور، اعتبار، کیفیت و تحویل به‌موقع. از زمان تأسیس تاکنون، دستاوردهای فراوانی در سراسر افغانستان داشته‌ایم.</p><p>خدا را برای این موفقیت‌ها شکر می‌کنم. از هر پروژه‌ای که بخشی از آن بوده‌ایم سپاسگزارم و تضمین می‌کنم که این سطح بالای کیفیت را حفظ خواهیم کرد، در حالی که برای رشد و گسترش بیشتر تلاش می‌کنیم.</p>",
  },
  personName: { en: "Chairman Name", ps: "د رئیس نوم", fa: "نام رئیس" },
  personRole: { en: "Chairman", ps: "رئیس", fa: "رئیس هیئت مدیره" },
  welcome: {
    en: "<p>Welcome to Oxin Ariana Group! We are a family business providing exceptional services and expanding into various sectors, including Construction, Agriculture, Medical, Education, Real Estate and Investment. Our focus is on quality, trust and long-term partnerships with the public and private sectors.</p><p>This commitment has built a strong reputation and allowed us to grow our reach. We are always striving to expand into new markets and explore new opportunities. Thank you for choosing Oxin Ariana Group as your trusted partner for generations to come!</p>",
    ps: "<p>اکسین اریانا ګروپ ته ښه راغلاست! موږ یو کورنی کاروبار یو چې ځانګړې خدمتونه وړاندې کوو او په بېلابېلو برخو کې پراخېږو، لکه ودانیز، کرنه، طبي، زده کړې، املاک او پانګونه. زموږ تمرکز په کیفیت، باور او د دولتي او خصوصي سکتور سره په اوږدمهاله همکاریو دی.</p><p>همدې ژمنې ته په کتو ښه نوم جوړ شوی او زموږ د فعالیت ساحه پراخه شوې ده. موږ تل هڅه کوو چې نوو بازارونو ته ورننوځو او نوې فرصتونه وپلټو. مننه چې اکسین اریانا ګروپ مو د خپل باوري ملګري په توګه غوره کړ، د راتلونکو نسلونو لپاره!</p>",
    fa: "<p>به گروه اکسین آریانا خوش آمدید! ما یک کسب‌وکار خانوادگی هستیم که خدمات برجسته ارائه می‌دهیم و در بخش‌های گوناگون از جمله ساختمانی، زراعت، صحی، آموزش، املاک و سرمایه‌گذاری گسترش یافته‌ایم. تمرکز ما بر کیفیت، اعتماد و همکاری‌های بلندمدت با بخش دولتی و خصوصی است.</p><p>این تعهد، شهرتی قوی برای ما ساخته و دامنه فعالیت ما را گسترش داده است. ما همواره در تلاشیم تا به بازارهای جدید وارد شویم و فرصت‌های تازه را بیابیم. از اینکه گروه اکسین آریانا را به‌عنوان شریک مورد اعتماد خود برای نسل‌های آینده انتخاب کردید، سپاسگزاریم!</p>",
  },
  ctaEyebrow: { en: "Collaboration", ps: "همکاري", fa: "همکاری" },
  ctaLine1: { en: "Got a project?", ps: "پروژه لرئ؟", fa: "پروژه‌ای دارید؟" },
  ctaLine2: { en: "Let's talk.", ps: "راځئ خبرې وکړو.", fa: "بیایید صحبت کنیم." },
  ctaButton: { en: "Contact us", ps: "موږ سره اړیکه", fa: "تماس با ما" },
  ctaHref: "/contact",
  ctaText: {
    en: "<p><strong>We</strong> take care of the smallest of details; <strong>understanding</strong> our customer's needs is an essential part of the process. We would love to hear from you.</p>",
    ps: "<p><strong>موږ</strong> تر ټولو وړو جزئیاتو ته پام کوو؛ د پیرودونکي د اړتیاوو <strong>پوهیدل</strong> د پروسې مهمه برخه ده. موږ به خوښ شو چې ستاسو خبرې واورو.</p>",
    fa: "<p><strong>ما</strong> به کوچک‌ترین جزئیات توجه می‌کنیم؛ <strong>درک</strong> نیازهای مشتری بخش مهمی از فرایند است. خوشحال می‌شویم از شما بشنویم.</p>",
  },
};

/* ═══════════════════════════════════════════════════════════
   shared styles & helpers
   ═══════════════════════════════════════════════════════════ */

const SIDE = "clamp(20px,7.6vw,180px)";

const fade = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
};

const hideBroken = (e) => (e.currentTarget.style.display = "none");

/* ═══════════════════════════════════════════════════════════
   HERO
   ═══════════════════════════════════════════════════════════ */

function Hero({ heroImage, title, homeLabel }) {
  const { t, dir } = useSite();
  const rtl = dir === "rtl";
  const box = useRef(null);

  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);

  return (
    <>
      <section
        id="about-hero"
        ref={box}
        dir={dir}
        className="relative h-svh w-full overflow-hidden bg-black"
      >
        <motion.div style={{ y }} className="absolute inset-x-0 -top-[20%] h-[120%]">
          <motion.img
            src={heroImage || DEFAULTS.hero}
            alt=""
            fetchPriority="high"
            decoding="async"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            onError={hideBroken}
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
          <RichContent inline value={t(title || DEFAULTS.title)} />
        </motion.h1>
      </section>

      <nav
        aria-label="Breadcrumb"
        dir={dir}
        className="bg-site-bg transition-colors duration-500"
        style={{ paddingInline: SIDE, paddingBlock: "clamp(16px,2.6vw,56px)" }}
      >
        <ol
          className="flex items-center text-site-text"
          style={{ fontSize: "clamp(14px,1.05vw,24px)", gap: "clamp(6px,.5vw,12px)" }}
        >
          <li>
            <Link href="/" className="font-semibold transition-colors hover:text-site-accent">
              {t(homeLabel || DEFAULTS.homeLabel)}
            </Link>
          </li>
          <li aria-hidden="true">
            <FiChevronRight className={rtl ? "rotate-180" : ""} />
          </li>
          <li aria-current="page" className="opacity-90">
            <RichContent inline value={t(title || DEFAULTS.title)} />
          </li>
        </ol>
      </nav>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   INTRO
   ═══════════════════════════════════════════════════════════ */

function Intro({ intro, personImage, personName, personRole, welcome }) {
  const { t, dir } = useSite();

  return (
    <section
      id="about-intro"
      dir={dir}
      className="bg-site-bg transition-colors duration-500"
      style={{
        paddingInline: "clamp(20px,10.3vw,240px)",
        paddingTop: "clamp(24px,4vw,100px)",
        paddingBottom: "clamp(40px,6vw,140px)",
      }}
    >
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_34.8vw] lg:gap-x-[8vw]">
        {/* Story */}
        <motion.div {...fade} style={{ fontSize: "clamp(16px,1.32vw,32px)" }}>
          <RichContent
            value={t(intro || DEFAULTS.intro)}
            className="flex flex-col gap-[clamp(16px,1.4vw,34px)] text-site-text/90 [&_p]:leading-[1.6] [&_p:first-of-type]:first-letter:text-site-accent [&_p:first-of-type]:first-letter:font-bold [&_p:first-of-type]:first-letter:text-[1.15em]"
          />
        </motion.div>

        {/* Chairman */}
        <motion.figure {...fade} className="w-full lg:me-[1vw]">
          <div className="aspect-[4/5] w-full overflow-hidden bg-site-card">
            <img
              src={personImage || DEFAULTS.person}
              alt={t(personName || DEFAULTS.personName)}
              loading="lazy"
              decoding="async"
              onError={hideBroken}
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="text-center">
            <p
              className="font-bold leading-tight text-site-text"
              style={{ fontSize: "clamp(24px,2.3vw,56px)", marginTop: "clamp(10px,1vw,24px)" }}
            >
              {t(personName || DEFAULTS.personName)}
            </p>
            <p
              className="text-site-muted"
              style={{ fontSize: "clamp(15px,1.3vw,30px)", marginTop: "clamp(4px,.5vw,12px)" }}
            >
              {t(personRole || DEFAULTS.personRole)}
            </p>
          </figcaption>
        </motion.figure>
      </div>

      {/* Welcome */}
      <motion.div
        {...fade}
        style={{
          marginTop: "clamp(32px,8vw,190px)",
          fontSize: "clamp(16px,1.32vw,32px)",
        }}
      >
        <RichContent
          value={t(welcome || DEFAULTS.welcome)}
          className="flex flex-col gap-[clamp(16px,1.4vw,34px)] text-site-text/90 [&_p]:leading-[1.6] [&_p:first-of-type]:first-letter:text-site-accent [&_p:first-of-type]:first-letter:font-bold [&_p:first-of-type]:first-letter:text-[1.15em]"
        />
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   CTA
   ═══════════════════════════════════════════════════════════ */

function Cta({ teamImage, eyebrow, line1, line2, button, href, text }) {
  const { t, dir } = useSite();
  const rtl = dir === "rtl";

  return (
    <section id="about-cta" dir={dir} className="bg-site-bg transition-colors duration-500">
      {/* Team photo strip */}
      <div className="overflow-hidden bg-site-card" style={{ height: "clamp(180px,18.7vw,440px)" }}>
        <motion.img
          src={teamImage || DEFAULTS.team}
          alt=""
          loading="lazy"
          decoding="async"
          initial={{ scale: 1.12 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          onError={hideBroken}
          className="h-full w-full object-cover"
        />
      </div>

      <div
        style={{
          paddingInline: "clamp(20px,9.9vw,236px)",
          paddingTop: "clamp(32px,5.3vw,130px)",
          paddingBottom: "clamp(48px,7vw,170px)",
        }}
      >
        <motion.div {...fade} className="flex items-start justify-between gap-6">
          <div>
            <p
              className="uppercase text-site-muted"
              style={{ fontSize: "clamp(13px,.95vw,22px)", marginBottom: "clamp(4px,.5vw,12px)" }}
            >
              {t(eyebrow || DEFAULTS.ctaEyebrow)}
            </p>
            <h2
              className="font-bold text-site-text"
              style={{
                fontSize: "clamp(30px,3.1vw,74px)",
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
              }}
            >
              <RichContent inline value={t(line1 || DEFAULTS.ctaLine1)} />
              <br />
              <RichContent inline value={t(line2 || DEFAULTS.ctaLine2)} />
            </h2>
          </div>

          <Link
            href={href || DEFAULTS.ctaHref}
            className="group inline-flex shrink-0 items-center whitespace-nowrap bg-site-button font-bold text-white transition-colors hover:bg-site-button-hover"
            style={{
              height: "clamp(40px,2.75vw,62px)",
              paddingInline: "clamp(14px,1.4vw,32px)",
              gap: "clamp(6px,.5vw,12px)",
              borderRadius: 6,
              fontSize: "clamp(14px,.95vw,22px)",
              marginTop: "clamp(0px,.3vw,8px)",
            }}
          >
            {t(button || DEFAULTS.ctaButton)}
            <FiArrowRight
              className={`transition-transform duration-300 ${
                rtl ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"
              }`}
            />
          </Link>
        </motion.div>

        <motion.div {...fade}>
          <div
            className="border-t border-site-text/20"
            style={{ marginTop: "clamp(20px,1.7vw,42px)" }}
          />
          <div
            className="text-site-text max-lg:max-w-none lg:max-w-[38vw]"
            style={{
              fontSize: "clamp(15px,1vw,24px)",
              lineHeight: 1.8,
              marginTop: "clamp(16px,1.6vw,40px)",
            }}
          >
            <RichContent
              as="div"
              value={t(text || DEFAULTS.ctaText)}
              className="leading-[1.8] [&_strong]:font-bold [&_strong]:text-site-text"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   THE PAGE
   ═══════════════════════════════════════════════════════════ */

export default function AboutPage({ content = {} }) {
  return (
    <>
      <Navbar />
      <main>
        <Hero heroImage={content.hero} title={content.title} homeLabel={content.homeLabel} />
        <Intro
          intro={content.intro}
          personImage={content.person}
          personName={content.personName}
          personRole={content.personRole}
          welcome={content.welcome}
        />
        <Cta
          teamImage={content.team}
          eyebrow={content.ctaEyebrow}
          line1={content.ctaLine1}
          line2={content.ctaLine2}
          button={content.ctaButton}
          href={content.ctaHref}
          text={content.ctaText}
        />
      </main>
    </>
  );
}
