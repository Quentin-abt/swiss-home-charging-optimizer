import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { routing } from "../../i18n/routing";

/**
 * Search-result snippet lengths of the indexed pages, in every language
 * (docs/seo/keyword-research.md): titles up to 60 characters, descriptions
 * of 120 to 160 characters.
 */
const PAGE_NAMESPACES = [
  "HomePage",
  "SimulatorPage",
  "MyRightsPage",
  "MethodologyPage",
] as const;

const TITLE_MAX = 60;
const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 160;

function catalogue(locale: string): Record<string, Record<string, unknown>> {
  const file = join(import.meta.dirname, "../../../messages", `${locale}.json`);
  return JSON.parse(readFileSync(file, "utf8"));
}

describe.each(routing.locales)("page metadata in %s", (locale) => {
  const messages = catalogue(locale);

  it.each(PAGE_NAMESPACES)("%s has a title of 60 characters at most", (ns) => {
    const title = messages[ns].metaTitle;
    expect(typeof title).toBe("string");
    expect((title as string).length).toBeLessThanOrEqual(TITLE_MAX);
  });

  it.each(PAGE_NAMESPACES)(
    "%s has a description of 120 to 160 characters",
    (ns) => {
      const description = messages[ns].metaDescription as string;
      expect(description.length).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
      expect(description.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    },
  );
});
