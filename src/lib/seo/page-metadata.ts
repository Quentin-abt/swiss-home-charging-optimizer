import type { Metadata } from "next";

/**
 * Metadata of one page: title, description, canonical URL and share card.
 * `path` is the page path including the locale ("/fr/simulator"); it is
 * resolved against `metadataBase` (set in the locale layout).
 *
 * Next.js merges metadata key by key, not deeply: a page's `openGraph` or
 * `twitter` object replaces the layout's. So every page sets the complete
 * share fields here (site name, locale, type, large Twitter card).
 */
export function pageMetadata({
  path,
  siteName,
  title,
  description,
  noIndex = false,
}: {
  path: string;
  siteName: string;
  /** Page title; omitted for the home page, which uses the site title. */
  title?: string;
  description: string;
  noIndex?: boolean;
}): Metadata {
  return {
    ...(title !== undefined && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "fr_CH",
      siteName,
      ...(title !== undefined && { title }),
      description,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      ...(title !== undefined && { title }),
      description,
    },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}
