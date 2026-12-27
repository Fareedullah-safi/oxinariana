import "./globals.css";
import Script from "next/script";
import { Noto_Sans_Arabic } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";

// Arabic-script font for Pashto + Dari (added to --font-sans in globals.css)
const arabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

// Default SEO. Each page sets its own title; the home title comes from Brand in the admin.
export const metadata = {
  description: "Oxin Ariana Group — businesses, news and contact.",
  robots: { index: true, follow: true },
};
export const viewport = { themeColor: "#111214" };

// Runs before paint: applies the saved theme, language and direction (no flash).
// Keys must match SiteProvider: oxin_theme, oxin_lang.
const initScript = `try{var d=document.documentElement,s=localStorage;var t=s.getItem("oxin_theme");d.setAttribute("data-theme",t==="light"?"light":"dark");var l=s.getItem("oxin_lang");if(l){d.lang=l;d.dir=["ps","fa","ar","ur"].indexOf(l)>-1?"rtl":"ltr"}}catch(e){}`;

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
      <body className="bg-site-bg font-sans text-site-text antialiased" suppressHydrationWarning>
        <Script id="init-theme" strategy="beforeInteractive">
          {initScript}
        </Script>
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
