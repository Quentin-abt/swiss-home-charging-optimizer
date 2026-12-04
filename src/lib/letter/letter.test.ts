import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";

import messages from "../../../messages/fr.json";
import { buildLetter, letterToText, type LetterTranslator } from "./letter";

// Real French messages, so the tests check the text users will see.
const translator = createTranslator({
  locale: "fr",
  messages,
  namespace: "Letter",
});
const t: LetterTranslator = (key, values) => translator(key, values);

const DATE = new Date(2026, 11, 2); // 2 December 2026

const FILLED = {
  name: "Camille Dupont",
  address: "Rue du Lac 12\n1003 Lausanne",
  parkingNumber: "14",
  agency: "Régie Exemple SA",
  date: DATE,
};

describe("buildLetter", () => {
  it("uses the typed fields, the municipality and the date", () => {
    const letter = buildLetter(
      { ...FILLED, municipality: "Lausanne" },
      t,
      "fr",
    );
    expect(letter.sender).toEqual([
      "Camille Dupont",
      "Rue du Lac 12",
      "1003 Lausanne",
    ]);
    expect(letter.recipient).toBe("Régie Exemple SA");
    expect(letter.placeDate).toBe("Lausanne, le 2 décembre 2026");
    expect(letter.subject).toContain("sur la place n° 14");
    expect(letter.signature).toBe("Camille Dupont");
  });

  it("includes the savings sentence with a figure from the simulator", () => {
    const letter = buildLetter({ ...FILLED, annualSavings: 700 }, t, "fr");
    expect(letter.paragraphs).toContain(
      "Selon mes calculs, une borne à domicile me permettrait d'économiser " +
        "environ 700 CHF par an par rapport à ma situation actuelle.",
    );
    expect(letter.paragraphs).toHaveLength(5);
  });

  it("formats large savings with the Swiss thousands separator", () => {
    const letter = buildLetter({ ...FILLED, annualSavings: 1250 }, t, "fr");
    expect(letter.paragraphs[1]).toContain("environ 1'250 CHF par an");
  });

  it("leaves the savings sentence out without simulator figures", () => {
    const letter = buildLetter(FILLED, t, "fr");
    expect(letter.paragraphs.join(" ")).not.toContain("Selon mes calculs");
    expect(letter.paragraphs).toHaveLength(4);
  });

  it("leaves the savings sentence out for zero or negative savings", () => {
    for (const annualSavings of [0, -255]) {
      const letter = buildLetter({ ...FILLED, annualSavings }, t, "fr");
      expect(letter.paragraphs.join(" ")).not.toContain("Selon mes calculs");
    }
  });

  it("never mentions a maximum surcharge (negotiation limit)", () => {
    const text = letterToText(
      buildLetter({ ...FILLED, annualSavings: 700 }, t, "fr"),
    );
    expect(text).not.toMatch(/par mois/);
    expect(text).toContain("supplément mensuel raisonnable");
  });

  it("says the federal project is not in force yet", () => {
    const letter = buildLetter(FILLED, t, "fr");
    expect(letter.paragraphs.join(" ")).toContain("pas encore en vigueur");
  });

  it("shows placeholders for empty fields", () => {
    const letter = buildLetter(
      { name: " ", address: "", parkingNumber: "", agency: "", date: DATE },
      t,
      "fr",
    );
    expect(letter.sender).toEqual(["[Votre nom]", "[Votre adresse]"]);
    expect(letter.recipient).toBe("[Nom de la régie]");
    expect(letter.placeDate).toBe("[Lieu], le 2 décembre 2026");
    expect(letter.subject).toContain("[N° de place]");
  });
});

describe("letterToText", () => {
  it("joins the blocks with blank lines, in letter order", () => {
    const text = letterToText(
      buildLetter({ ...FILLED, municipality: "Lausanne" }, t, "fr"),
    );
    const blocks = text.split("\n\n");
    expect(blocks[0]).toBe("Camille Dupont\nRue du Lac 12\n1003 Lausanne");
    expect(blocks[1]).toBe("Régie Exemple SA");
    expect(blocks[2]).toBe("Lausanne, le 2 décembre 2026");
    expect(blocks[4]).toBe("Madame, Monsieur,");
    expect(blocks.at(-1)).toBe("Camille Dupont");
  });
});

describe("buildLetter in German and English", () => {
  const letterIn = async (language: "de" | "en") => {
    const catalogue = (await import(`../../../messages/${language}.json`))
      .default;
    const tr = createTranslator({
      locale: language,
      messages: catalogue,
      namespace: "Letter",
    });
    return buildLetter(
      { ...FILLED, municipality: "Bern", annualSavings: 700 },
      (key, values) => tr(key, values),
      language,
    );
  };

  it("follows Swiss German letter conventions", async () => {
    const letter = await letterIn("de");
    expect(letter.placeDate).toBe("Bern, 2. Dezember 2026");
    expect(letter.salutation).toBe("Sehr geehrte Damen und Herren");
    expect(letter.closing).toBe("Freundliche Grüsse");
    expect(letter.paragraphs.join(" ")).toContain("700 CHF");
  });

  it("uses a formal English letter", async () => {
    const letter = await letterIn("en");
    expect(letter.placeDate).toBe("Bern, 2 December 2026");
    expect(letter.salutation).toBe("Dear Sir or Madam,");
    expect(letter.closing).toBe("Yours faithfully,");
  });
});
