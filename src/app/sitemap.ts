import type { MetadataRoute } from "next";

import { routing } from "@/i18n/routing";
import { indexedUrls } from "@/lib/seo/indexed-pages";
import { siteUrl } from "@/lib/site";

/** /sitemap.xml: the public pages of every locale (not the results page). */
export default function sitemap(): MetadataRoute.Sitemap {
  return indexedUrls(siteUrl(), routing.locales).map((url) => ({ url }));
}
