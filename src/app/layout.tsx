import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

// Fonts are self-hosted (src/app/fonts) so `next build` never depends on reaching Google Fonts.
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "400 800",
});

// Accented Latin beyond Western European, Cyrillic, Greek and Vietnamese. It sits ahead of Latin in
// the page's font stack and its unicode-range keeps it to those characters.
const interExtended = localFont({
  src: "./fonts/inter-extended.woff2",
  variable: "--font-inter-extended",
  weight: "400 800",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0300-0303,U+0309,U+0323,U+0370-03FF,U+0400-052F,U+1C80-1C8A,U+1D00-1DBF,U+1E00-1EFF,U+1F00-1FFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2116,U+2C60-2C7F,U+2DE0-2DFF,U+A640-A69F,U+A720-A7FF,U+FE2E-FE2F",
    },
  ],
});

const caslon = localFont({
  src: "./fonts/libre-caslon-text.woff2",
  variable: "--font-caslon",
  weight: "400",
  adjustFontFallback: "Times New Roman",
});

const caslonItalic = localFont({
  src: "./fonts/libre-caslon-text-italic.woff2",
  variable: "--font-caslon-italic",
  weight: "400",
  style: "italic",
  adjustFontFallback: "Times New Roman",
});

export const metadata: Metadata = {
  title: "ilovelawyer",
  // Padded copy of mark-light.png: Google crops favicons to a circle, which cut off the mark's corners.
  icons: { icon: "/brand/mark-favicon.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${interExtended.variable} ${caslon.variable} ${caslonItalic.variable}`}>
      <body>
        {/* The page reads the visitor's country and language from the request. */}
        <div className="site">
          <Suspense fallback={null}>{children}</Suspense>
        </div>
        {/* Umami visit statistics. data-domains keeps dev, preview and local hosts out of the numbers. */}
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="1dd197f4-95f3-4ea8-bff0-485922f56991"
          data-domains="ilovelawyer.com,www.ilovelawyer.com"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
