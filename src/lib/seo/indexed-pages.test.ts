import { describe, expect, it } from "vitest";

import { indexedUrls } from "./indexed-pages";

describe("indexedUrls", () => {
  it("lists the public pages per locale, without the results page", () => {
    expect(indexedUrls("https://example.ch", ["fr"])).toEqual([
      "https://example.ch/fr",
      "https://example.ch/fr/simulator",
      "https://example.ch/fr/my-rights",
      "https://example.ch/fr/methodology",
    ]);
  });
});
