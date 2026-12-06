/**
 * Domain name of the site, given to search engines as the site's alternate
 * name (WebSite JSON-LD); the full name is Metadata.title in the messages.
 */
export const SITE_ALTERNATE_NAME = "HomeCharging.ch";

/** Public links of the project, shared by the footer and the methodology page. */
export const REPOSITORY_URL =
  "https://github.com/Quentin-abt/swiss-home-charging-optimizer";

/** Opens a new GitHub issue with the French error report template. */
export const REPORT_ERROR_URL = `${REPOSITORY_URL}/issues/new?template=signaler-une-erreur.md`;

/**
 * Absolute address of the site, used for canonical URLs, the sitemap and
 * share images. In order: NEXT_PUBLIC_SITE_URL (set it once the site has
 * its own domain), the production address Vercel provides at build time
 * (VERCEL_PROJECT_PRODUCTION_URL, without protocol), or localhost.
 */
export function siteUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  const url =
    env.NEXT_PUBLIC_SITE_URL ??
    (env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
