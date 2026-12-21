import "./globals.css";
import { Plus_Jakarta_Sans, Playfair_Display, Cinzel } from "next/font/google";

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const serifFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const brandFont = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-luxury",
  display: "swap",
});

export const metadata = {
  title: "Oxin Ariana Group",
  description: "Official corporate website of Oxin Ariana Group",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${sansFont.variable} ${serifFont.variable} ${brandFont.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
