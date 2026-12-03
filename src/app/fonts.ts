import { Source_Sans_3 } from "next/font/google";

/**
 * Source Sans 3: one humanist sans-serif for the whole site. next/font
 * downloads it at build time and serves it from our own domain, so browsers
 * make no request to Google. Exposed as the --font-source-sans variable.
 */
export const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});
