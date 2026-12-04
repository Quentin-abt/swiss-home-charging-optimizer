import { describe, expect, it } from "vitest";

import { adminChNewsUrl, fedlexUrl } from "./links";

describe("fedlexUrl", () => {
  it("links the act in the page language, at the article", () => {
    expect(fedlexUrl("cc/27/317_321_377", "art_260_a", "en")).toBe(
      "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/en#art_260_a",
    );
    expect(fedlexUrl("cc/24/233_245_233", "art_647_c", "de")).toBe(
      "https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de#art_647_c",
    );
  });
});

describe("adminChNewsUrl", () => {
  it("uses the page language when the release exists in it", () => {
    expect(adminChNewsUrl("abc", ["de", "fr"], "fr")).toBe(
      "https://www.admin.ch/fr/newnsb/abc",
    );
  });

  it("falls back to German otherwise", () => {
    expect(adminChNewsUrl("abc", ["de", "fr"], "en")).toBe(
      "https://www.admin.ch/de/newnsb/abc",
    );
  });
});
