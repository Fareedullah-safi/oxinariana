import "./globals.css";
import { Noto_Sans_Arabic } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";

/* ═══ PROJECT SETTINGS — change for each website ═══ */
const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Oxin Ariana Group",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  description: "Oxin Ariana Group — businesses, news and contact.",
};

// Arabic-script font for Pashto + Dari (added to --font-sans in globals.css)
const arabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

// Default SEO. The home page title is generated from Brand in the admin (see (Homepage)/layout.jsx).
export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    title: SITE.name,
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
  },
  robots: { index: true, follow: true },
};
export const viewport = { themeColor: "#111214" };

// Runs before paint: applies saved theme / language / direction (no flash). Keys must match SiteShell.
const initScript = `try{var d=document.documentElement,s=localStorage;d.setAttribute("data-theme",s.getItem("site_theme")==="light"?"light":"dark");var l=s.getItem("site_lang");if(l)d.lang=l;d.dir=s.getItem("site_dir")==="rtl"?"rtl":"ltr"}catch(e){}`;

const schema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": SITE.name,
  "url": SITE.url,
};

// Toasts follow the theme through CSS variables, so they change with Light/Dark and with globals.css
const toast = {
  style: {
    "--normal-bg": "var(--color-site-card)",
    "--normal-text": "var(--color-site-text)",
    "--normal-border": "var(--color-site-surface)",
    "fontFamily": "var(--font-sans)",
  },
  classNames: {
    toast: "!rounded-2xl !border !text-sm !font-medium !shadow-2xl",
    description: "!text-[var(--color-site-muted)]",
    actionButton:
      "!rounded-xl !bg-[var(--color-site-button)] !text-white hover:!bg-[var(--color-site-button-hover)]",
    cancelButton: "!rounded-xl !bg-[var(--color-site-surface)] !text-[var(--color-site-text)]",
    success: "!border-emerald-500/60",
    error: "!border-red-500/60",
    warning: "!border-amber-500/60",
    info: "!border-[var(--color-site-accent)]",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      dir="ltr"
      data-theme="dark"
      data-scroll-behavior="smooth"
      className={arabic.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="bg-site-bg font-sans text-site-text antialiased" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <NextTopLoader
          color="var(--color-site-accent)"
          shadow="0 0 10px var(--color-site-accent)"
          height={3}
          initialPosition={0.08}
          crawlSpeed={200}
          speed={200}
          showSpinner={false}
        />
        {children}
        <Toaster position="top-right" duration={3000} pauseWhenPageIsHidden toastOptions={toast} />
      </body>
    </html>
  );
}
