import type { Metadata } from "next";

/**
 * Metadata of one page: title, description, canonical URL and share card.
 * `path` is the page path including the locale ("/fr/simulator"); it is
 * resolved against `metadataBase` (set in the locale layout).
 */
export function pageMetadata({
  path,
  title,
  description,
  noIndex = false,
}: {
  path: string;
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
      ...(title !== undefined && { title }),
      description,
      url: path,
    },
    twitter: {
      ...(title !== undefined && { title }),
      description,
    },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}
