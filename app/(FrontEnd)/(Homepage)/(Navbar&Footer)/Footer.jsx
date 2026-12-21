"use client";

import { useKlinikoLanguage } from "@/app/Components/Admin/Kliniko/KlinikoLanguageProvider";
import { NavbarBrand } from "@/app/(FrontEnd)/(Homepage)/(Navbar&Footer)/NavBar";
import { stripHtml } from "@/Lib/sanitizeText";
import { Headphones, Mail, MapPinned } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

const NODES = [
  [10, 150, 5],
  [86, 114, 9],
  [150, 160, 14],
  [218, 78, 7],
  [293, 132, 12],
  [366, 48, 8],
  [456, 120, 15],
  [538, 55, 9],
  [640, 123, 16],
  [745, 52, 9],
  [825, 150, 13],
  [68, 298, 11],
  [174, 264, 10],
  [296, 318, 15],
  [425, 274, 9],
  [556, 343, 17],
  [690, 263, 11],
  [807, 350, 14],
  [120, 425, 8],
  [350, 444, 10],
  [570, 458, 8],
  [744, 458, 15],
];

const EDGES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [9, 10],
  [0, 11],
  [1, 12],
  [2, 12],
  [2, 13],
  [4, 13],
  [4, 14],
  [6, 14],
  [6, 15],
  [8, 16],
  [8, 17],
  [10, 17],
  [11, 12],
  [11, 18],
  [12, 13],
  [13, 14],
  [13, 19],
  [14, 15],
  [15, 16],
  [15, 20],
  [16, 17],
  [17, 21],
  [18, 19],
  [19, 20],
  [20, 21],
];

function MoleculePattern({ className }) {
  return (
    <svg
      viewBox="0 0 850 500"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="#3974A7" strokeWidth="3" strokeOpacity="0.38">
        {EDGES.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={NODES[a][0]}
            y1={NODES[a][1]}
            x2={NODES[b][0]}
            y2={NODES[b][1]}
          />
        ))}
      </g>

      <g fill="#3974A7" fillOpacity="0.43">
        {NODES.map(([x, y, radius]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={radius} />
        ))}
      </g>
    </svg>
  );
}

function editorText(value) {
  if (typeof value !== "string" || !value.trim()) return "";

  if (typeof document === "undefined") {
    return value.replace(/<[^>]*>/g, "").trim();
  }

  const template = document.createElement("template");
  template.innerHTML = value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li|h[1-6])>/gi, "$&\n");

  return (template.content.textContent || "").replace(/\u00a0/g, " ").trim();
}

function readTextField(value) {
  if (typeof value === "string") return editorText(value);
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).map(([code, text]) => [code, editorText(text)]),
  );
}

function translate(value, language, defaultLanguage, fallback = "") {
  if (typeof value === "string") return value || fallback;

  return value?.[language] || value?.[defaultLanguage] || value?.en || fallback;
}

function FooterHeading({ children }) {
  return (
    <div className="mb-7">
      <h3 className="text-[24px] leading-[1.2] font-bold text-white sm:text-[26px] lg:text-[27px]">
        {children}
      </h3>
      <div className="mt-[18px] h-[2px] w-[96px] bg-[#14A0B6]" />
    </div>
  );
}

function ContactItem({ icon: Icon, label, value, href, address = false }) {
  if (!value) return null;

  return (
    <div className="flex min-w-0 items-center gap-4 sm:gap-5 lg:gap-[21px]">
      <motion.div
        initial={false}
        whileHover={{ y: -4, rotate: -4 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[10px] bg-[#101E50] text-white sm:h-[86px] sm:w-[86px] xl:h-[92px] xl:w-[92px]"
      >
        <Icon
          size={39}
          fill={address ? "currentColor" : "none"}
          strokeWidth={address ? 1.8 : 2.5}
          aria-hidden="true"
        />
      </motion.div>

      <div className="min-w-0">
        {label && (
          <p className="mb-[5px] text-[12px] font-semibold sm:text-[13px]">
            {label}
          </p>
        )}

        {href ? (
          <a
            href={href}
            dir="ltr"
            className="inline-block text-[16px] leading-[1.45] font-bold break-all text-white transition-colors hover:text-[#C7F5FB] sm:text-[17px] xl:text-[18px]"
          >
            {value}
          </a>
        ) : (
          <p className="max-w-[260px] text-[18px] leading-[1.4] font-bold whitespace-pre-line sm:text-[21px] xl:text-[23px]">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

function FooterLinkColumn({ title, links, rtl }) {
  if (!links || links.length === 0) return null;

  return (
    <nav aria-label={title} className="min-w-0">
      <FooterHeading>{title}</FooterHeading>

      <ul className="flex flex-col items-start gap-[13px]">
        {links.map((item) => (
          <li key={item.id}>
            <motion.div
              initial={false}
              whileHover={{ x: rtl ? -6 : 6 }}
              transition={{ type: "spring", stiffness: 320, damping: 23 }}
            >
              <Link
                href={item.href || "/"}
                className="text-[15px] leading-[1.45] font-medium text-[#F3F5FB] transition-colors hover:text-[#39C6D8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#39C6D8] sm:text-[16px]"
              >
                {item.title}
              </Link>
            </motion.div>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function KlinikoFooter({
  footerData = null,
  navbarData,
  onNewsletterSubscribe,
}) {
  const { language, defaultLanguage, direction } = useKlinikoLanguage();

  const [content, setContent] = useState({});
  const [currentYear, setCurrentYear] = useState("");
  // The public layout supplies navbarData. Standalone previews can load it directly.
  const [standaloneNav, setStandaloneNav] = useState(null);
  const nav = navbarData?.data ?? navbarData ?? standaloneNav;
  useEffect(() => {
    if (navbarData !== undefined) return;
    const controller = new AbortController();
    fetch("/api/navbar", { cache: "no-store", signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`Navbar HTTP ${response.status}`);
        return response.json();
      })
      .then(result => {
        if (!controller.signal.aborted) setStandaloneNav(result.data ?? result);
      })
      .catch(error => {
        if (!controller.signal.aborted) console.error("Could not load branding", error);
      });
    return () => controller.abort();
  }, [navbarData]);
  const [cards, setCards] = useState([]);
  const [newsletterState, setNewsletterState] = useState({
    status: "idle",
    message: "",
  });

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));

    const saved =
      footerData?.content ||
      (footerData?.address || footerData?.phone || footerData?.email
        ? footerData
        : {});
    const nextContent = {};

    for (const [key, value] of Object.entries(saved)) {
      if (key === "logo") {
        nextContent.logo = typeof value === "string" ? value : value?.url || "";
      } else {
        nextContent[key] = readTextField(value);
      }
    }
    setContent(nextContent);

    const savedCards = Array.isArray(nav?.cards)
      ? nav.cards
      : Array.isArray(nav)
        ? nav
        : [];
    const footerExplicit = savedCards.filter(
      (card) => card?.showInFooter === true || card?.showInFooter === "true",
    );
    const pool = footerExplicit.length > 0 ? footerExplicit : savedCards;
    setCards(
      pool.filter(
        (card) => card && typeof (card.link || card.href) === "string",
      ),
    );
  }, [footerData, nav]);

  function field(key, fallback = "") {
    return translate(content[key], language, defaultLanguage, fallback);
  }



  const links = cards
    .map((card, index) => ({
      id: card.id || card._id || `footer-link-${index}`,
      href: card.link || card.href || "/",
      title:
        translate(card.label || card.title, language, defaultLanguage) ||
        card.name,
    }))
    .filter((link) => link.title);

  const middle = Math.ceil(links.length / 2);
  const services = links.slice(0, middle);
  const usefulLinks = links.slice(middle);

  const navbarContent = nav?.content ?? nav ?? {};
  const logo = navbarContent.logo ?? nav?.logo;
  const brandContent = {
    ...navbarContent,
    logo: typeof logo === "string" ? logo : logo?.url || "",
  };
  const names = navbarContent.brand;
  const brand = typeof names === "string" ? stripHtml(names) :
    [names?.[language], names?.[defaultLanguage], names?.en, ...Object.values(names || {})]
      .map(stripHtml).find(Boolean) || "";
  const address = field("contactAddress") || field("address");
  const addressLabel = field("contactAddressLabel") || "Our Location / Address";
  const email = field("contactEmail") || field("email");
  const emailLabel =
    field("contactEmailLabel") || field("emailLabel", "Email Address");
  const phone = field("contactPhone") || field("phone");
  const phoneLabel =
    field("contactPhoneLabel") || field("phoneLabel", "Call Anytime");
  const description = field("description");
  const newsletterDescription = field("newsletterDescription");
  const emailPlaceholder = field("newsletterPlaceholder", "Email Address");
  const isSubmitting = newsletterState.status === "loading";

  const desktopGrid = usefulLinks.length
    ? "lg:grid-cols-[1.52fr_0.82fr_0.77fr_1.22fr]"
    : services.length
      ? "lg:grid-cols-[1.52fr_0.82fr_1.22fr]"
      : "lg:grid-cols-[1.52fr_1.22fr]";

  async function handleNewsletter(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const subscriberEmail = new FormData(form).get("email")?.toString().trim();

    if (!subscriberEmail || isSubmitting) return;

    if (typeof onNewsletterSubscribe !== "function") {
      setNewsletterState({
        status: "info",
        message: "Newsletter signup is not connected yet.",
      });
      return;
    }

    setNewsletterState({ status: "loading", message: "" });

    try {
      const result = await onNewsletterSubscribe(subscriberEmail);

      if (result?.success === false) {
        throw new Error(result.message || "Subscription was unsuccessful.");
      }

      form.reset();
      setNewsletterState({
        status: "success",
        message: "Your subscription request has been received.",
      });
    } catch (error) {
      setNewsletterState({
        status: "error",
        message: error?.message || "Unable to subscribe right now.",
      });
    }
  }

  return (
    <footer
      dir={direction}
      className="relative isolate overflow-hidden bg-[#101E50] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <MoleculePattern className="absolute top-[120px] -left-[260px] h-[580px] w-[900px] opacity-[0.34]" />
        <MoleculePattern className="absolute -top-[135px] -right-[230px] h-[670px] w-[1030px] rotate-180 opacity-[0.25]" />
        <MoleculePattern className="absolute bottom-[-200px] left-[24%] h-[570px] w-[850px] opacity-[0.13]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1540px] px-6 pt-[75px] sm:px-10 sm:pt-[90px] lg:px-12 lg:pt-[112px] 2xl:px-6">
        {(address || email || phone) && (
          <div className="relative overflow-hidden rounded-[21px] bg-[#189CAF] px-5 py-7 sm:px-8 sm:py-9 lg:px-[42px] lg:py-[41px]">
            <div className="relative grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-[1.15fr_1.15fr_1fr] lg:items-center">
              <ContactItem
                icon={MapPinned}
                label={addressLabel}
                value={address}
                address
              />

              <ContactItem
                icon={Mail}
                label={emailLabel}
                value={email}
                href={email ? `mailto:${email}` : undefined}
              />

              <ContactItem
                icon={Headphones}
                label={phoneLabel}
                value={phone}
                href={phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined}
              />
            </div>
          </div>
        )}

        <div
          className={`grid grid-cols-1 gap-x-9 gap-y-12 pt-[77px] pb-[84px] sm:grid-cols-2 lg:gap-x-[44px] lg:pt-[82px] lg:pb-[100px] ${desktopGrid}`}
        >
          <div className="min-w-0">
            <Link
              href="/"
              aria-label={brand ? `${brand} home` : "Home"}
              className="flex w-full max-w-[390px] items-center rounded-md [&>div]:gap-2 sm:[&>div]:gap-2.5 [&_img]:h-[64px] [&_img]:w-[70px] sm:[&_img]:h-[76px] sm:[&_img]:w-[84px] [&>div>div]:h-[84px] [&_img+div>div]:w-max [&_img+div>div]:max-w-[125%] [&_img+div>div]:shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2DBFD0]"
            >
              <NavbarBrand content={brandContent} language={language} defaultLanguage={defaultLanguage} />
            </Link>

            {description && (
              <p className="mt-[25px] max-w-[365px] text-[15px] leading-[1.8] font-medium whitespace-pre-line text-[#E9EEFB] sm:text-[16px]">
                {description}
              </p>
            )}
          </div>

          <FooterLinkColumn
            title={field("servicesTitle", "Our Services")}
            links={services}
            rtl={direction === "rtl"}
          />

          <FooterLinkColumn
            title={field("linksTitle", "Useful Links")}
            links={usefulLinks}
            rtl={direction === "rtl"}
          />

          <div className="min-w-0">
            <FooterHeading>
              {field("newsletterTitle", "Newsletter")}
            </FooterHeading>

            {newsletterDescription && (
              <p className="mb-5 text-[15px] font-medium text-[#F0F4FC] sm:text-[16px]">
                {newsletterDescription}
              </p>
            )}

            <form
              onSubmit={handleNewsletter}
              className="flex flex-col items-start gap-[15px]"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                {emailPlaceholder}
              </label>

              <input
                id="footer-newsletter-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                maxLength={254}
                placeholder={emailPlaceholder}
                className="h-[52px] w-full rounded-[10px] border-[1.5px] border-[#159FB4] bg-[#2C3C66] px-[25px] text-[15px] font-medium text-white outline-none placeholder:text-white focus:border-[#4CCBDB] focus:ring-2 focus:ring-[#159FB4]/25"
              />

              <motion.button
                type="submit"
                disabled={isSubmitting}
                initial={false}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 330, damping: 23 }}
                className="group relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-[11px] bg-[#159FB4] px-7 text-[15px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#6255EC] via-[#327BD9] to-[#139DB3] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                />
                <span className="relative">
                  {isSubmitting
                    ? "Subscribing..."
                    : field("subscribeText", "Subscribe")}
                </span>
              </motion.button>

              {newsletterState.message && (
                <p
                  role="status"
                  className={`text-[13px] leading-5 ${
                    newsletterState.status === "error"
                      ? "text-[#FFCFD0]"
                      : "text-[#AEEEF7]"
                  }`}
                >
                  {newsletterState.message}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      <div className="relative z-10 bg-[#2A3965]/80">
        <div className="mx-auto w-full max-w-[1540px] px-6 py-[26px] sm:px-10 lg:px-12 2xl:px-6">
          <p className="text-[14px] leading-[1.6] font-medium text-white sm:text-[15px]">
            Copyright © {currentYear}{" "}
            {brand && <span className="font-bold text-[#20B2C5]">{brand}. </span>}All Rights
            Reserved. Developed By{" "}
            <span className="font-bold text-[#20B2C5]">NetHub</span>.
          </p>
        </div>
      </div>
    </footer>
  );
}
