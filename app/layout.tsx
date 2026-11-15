import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Instrument_Sans, Newsreader } from "next/font/google";
import { site } from "@/content";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-display",
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const paper = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-paper",
  display: "swap",
  preload: false,
});

const hand = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: `${site.name} — ${site.title}`,
  description: `${site.name} is an ${site.title} at Bayut & dubizzle. Experience, publications and projects.`,
  authors: [{ name: site.name }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efe3c8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1230" },
  ],
};

// Runs before first paint so the right theme is there from the first frame.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}})()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${paper.variable} ${hand.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
