/**
 * Privacy filter for Vercel Web Analytics (ADR 0011).
 *
 * The simulator puts the user's inputs in the URL of the results page
 * (ADR 0009), e.g. /fr/results?km=15000&commune=Emmen&... Before an event is
 * sent, the query string and the hash are removed, so only the page path
 * (/fr/results) reaches the statistics: never a municipality, an amount or
 * any other input.
 */
export function stripQueryAndHash(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.search = "";
    parsed.hash = "";
    return parsed.toString();
  } catch {
    // Not an absolute URL: cut at the first "?" or "#".
    return url.split(/[?#]/)[0];
  }
}

/** Analytics event, as passed to `beforeSend` (only `url` is read here). */
export interface AnalyticsEvent {
  type: "pageview" | "event";
  url: string;
}

/** `beforeSend` callback for the <Analytics /> component. */
export function beforeSendWithoutInputs<T extends AnalyticsEvent>(event: T): T {
  return { ...event, url: stripQueryAndHash(event.url) };
}
