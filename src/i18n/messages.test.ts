import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { routing } from "./routing";

/**
 * Checks every catalogue in messages/ against fr.json (the reference): same
 * keys both ways, no empty text, same ICU variables ({amount}) and rich-text
 * tags (<link>). Files are discovered from the folder, so a new language
 * (e.g. it.json) is checked as soon as it is added.
 */
const MESSAGES_DIR = join(import.meta.dirname, "../../messages");
const REFERENCE = "fr";

type Catalogue = { [key: string]: string | Catalogue };

function load(language: string): Catalogue {
  return JSON.parse(
    readFileSync(join(MESSAGES_DIR, `${language}.json`), "utf8"),
  ) as Catalogue;
}

/** Flattens a catalogue: "Results.card.perYear" -> its text. */
function flatten(catalogue: Catalogue, prefix = ""): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [key, value] of Object.entries(catalogue)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") entries.set(path, value);
    else for (const entry of flatten(value, path)) entries.set(...entry);
  }
  return entries;
}

/** ICU variables and rich-text tags of a text, sorted ("{amount}", "<link>"). */
function placeholders(text: string): string[] {
  const variables = [...text.matchAll(/\{(\w+)\}/g)].map((m) => `{${m[1]}}`);
  const tags = [...text.matchAll(/<(\w+)>/g)].map((m) => `<${m[1]}>`);
  return [...variables, ...tags].sort();
}

const languages = readdirSync(MESSAGES_DIR)
  .filter((file) => file.endsWith(".json"))
  .map((file) => file.replace(/\.json$/, ""));
const reference = flatten(load(REFERENCE));

describe("message catalogues", () => {
  it("exist for every locale of the routing, and only for those", () => {
    expect([...languages].sort()).toEqual([...routing.locales].sort());
  });

  describe.each(languages)("%s.json", (language) => {
    const messages = flatten(load(language));

    it("has exactly the keys of fr.json", () => {
      expect([...messages.keys()].sort()).toEqual([...reference.keys()].sort());
    });

    it("has no empty text", () => {
      const empty = [...messages].filter(([, text]) => text.trim() === "");
      expect(empty.map(([key]) => key)).toEqual([]);
    });

    it("keeps the variables and tags of fr.json", () => {
      const mismatches = [...reference]
        .filter(([key]) => messages.has(key))
        .filter(
          ([key, text]) =>
            placeholders(text).join() !==
            placeholders(messages.get(key) ?? "").join(),
        )
        .map(([key]) => key);
      expect(mismatches).toEqual([]);
    });
  });

  it("writes Swiss Standard German: ss, never ß", () => {
    if (!languages.includes("de")) return;
    const withEszett = [...flatten(load("de"))]
      .filter(([, text]) => text.includes("ß"))
      .map(([key]) => key);
    expect(withEszett).toEqual([]);
  });
});
