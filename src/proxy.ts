import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

// Next.js 16 "proxy" (formerly "middleware"): redirects `/` and any
// unprefixed path to its localized version, e.g. `/` -> `/fr`.
export default createMiddleware(routing);

export const config = {
  // Run on every path except API routes, Next.js internals and static files
  // (anything containing a dot, e.g. favicon.ico).
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
