import { describe, expect, it } from "vitest";

import { beforeSendWithoutInputs, stripQueryAndHash } from "./sanitize-url";

const RESULTS_URL =
  "https://example.vercel.app/fr/results?km=15000&c=17&home=0&work=0&ac=70" +
  "&dc=30&f=0&p_home=0.2667&src=elcom&commune=Emmen&op=CKW+AG";

describe("stripQueryAndHash", () => {
  it("removes every simulator input from a results URL", () => {
    const cleaned = stripQueryAndHash(RESULTS_URL);
    expect(cleaned).toBe("https://example.vercel.app/fr/results");
    for (const input of ["km=", "commune", "Emmen", "CKW", "p_home"]) {
      expect(cleaned).not.toContain(input);
    }
  });

  it("removes the letter prefill of the my-rights page", () => {
    expect(
      stripQueryAndHash(
        "https://example.vercel.app/fr/my-rights?commune=Emmen&savings=700#letter",
      ),
    ).toBe("https://example.vercel.app/fr/my-rights");
  });

  it("removes anchors and keeps plain paths unchanged", () => {
    expect(
      stripQueryAndHash("https://example.vercel.app/fr/methodology#donnees"),
    ).toBe("https://example.vercel.app/fr/methodology");
    expect(stripQueryAndHash("https://example.vercel.app/fr")).toBe(
      "https://example.vercel.app/fr",
    );
  });

  it("also cleans relative URLs", () => {
    expect(stripQueryAndHash("/fr/results?km=15000#x")).toBe("/fr/results");
  });
});

describe("beforeSendWithoutInputs", () => {
  it("cleans the URL of page views and keeps the event type", () => {
    expect(
      beforeSendWithoutInputs({ type: "pageview", url: RESULTS_URL }),
    ).toEqual({
      type: "pageview",
      url: "https://example.vercel.app/fr/results",
    });
  });

  it("cleans custom events too", () => {
    expect(
      beforeSendWithoutInputs({ type: "event", url: RESULTS_URL }).url,
    ).toBe("https://example.vercel.app/fr/results");
  });
});
