import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

/**
 * /robots.txt: everything may be crawled. The results page is deliberately
 * not disallowed here: crawlers must be able to read its noindex tag,
 * otherwise a blocked URL could still be indexed without its content.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
