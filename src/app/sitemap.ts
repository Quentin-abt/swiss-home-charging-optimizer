import type { MetadataRoute } from "next";

import { sitemapEntries } from "@/lib/seo/indexed-pages";
import { siteUrl } from "@/lib/site";

/**
 * /sitemap.xml: the public pages of every locale (not the results page),
 * each with its versions in the other languages.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(siteUrl());
}
