import Script from "next/script";
import "../../globals.css";

export const metadata = {
  title: "Oxin Ariana",
  description: "Explore Oxin Ariana and its businesses.",
};

const themeScript = `try {
  document.documentElement.dataset.theme =
    localStorage.getItem("oxin-ariana-theme") === "light" ? "light" : "dark";
} catch {}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeScript }}
          suppressHydrationWarning
        />
      </head>
      <body className="min-h-dvh bg-site-bg text-site-text antialiased">{children}</body>
    </html>
  );
}
