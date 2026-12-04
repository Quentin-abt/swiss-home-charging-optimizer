"use client";

import { Analytics } from "@vercel/analytics/next";

import { beforeSendWithoutInputs } from "@/lib/analytics/sanitize-url";

/**
 * Vercel Web Analytics: cookie-free page views (ADR 0011). A client
 * component, because the `beforeSend` filter is a function and cannot be
 * passed from a server component. It removes query strings and hashes, so
 * no simulator input reaches the statistics.
 */
export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSendWithoutInputs} />;
}
