import { formatFrancs, swissLocale } from "../format/display";

/**
 * Builds the letter to the landlord / property manager shown on the
 * "My rights" page. Pure function: the texts come from messages/*.json
 * through the `t` function, so the same code works for every UI language
 * and can be tested with the real French messages.
 */

/** Keys of the "Letter" message namespace used here. */
export type LetterMessageKey =
  | "placeholders.name"
  | "placeholders.address"
  | "placeholders.parkingNumber"
  | "placeholders.agency"
  | "placeholders.place"
  | "placeDate"
  | "subject"
  | "salutation"
  | "request"
  | "savings"
  | "costs"
  | "federalProject"
  | "reply"
  | "closing";

/** Translation function for the "Letter" namespace. */
export type LetterTranslator = (
  key: LetterMessageKey,
  values?: Record<string, string>,
) => string;

export interface LetterInput {
  /** Fields typed by the user; empty means "show a placeholder". */
  name: string;
  address: string;
  parkingNumber: string;
  agency: string;
  /** Municipality, from the simulator (used as the place of the letter). */
  municipality?: string;
  /** Estimated annual savings in CHF, from the simulator (positive only). */
  annualSavings?: number;
  /** Date written in the letter. */
  date: Date;
}

export interface Letter {
  sender: string[];
  recipient: string;
  placeDate: string;
  subject: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

/** The typed value, or the placeholder when the field is empty. */
function orPlaceholder(value: string | undefined, placeholder: string): string {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? placeholder : trimmed;
}

export function buildLetter(
  input: LetterInput,
  t: LetterTranslator,
  language: string,
): Letter {
  const name = orPlaceholder(input.name, t("placeholders.name"));
  const parkingNumber = orPlaceholder(
    input.parkingNumber,
    t("placeholders.parkingNumber"),
  );
  // An address can span several lines (street, postcode and town).
  const address = orPlaceholder(input.address, t("placeholders.address"))
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

  const date = new Intl.DateTimeFormat(swissLocale(language), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(input.date);

  const paragraphs = [t("request", { parkingNumber })];
  // The savings sentence is only included with a real (positive) figure.
  if (input.annualSavings !== undefined && input.annualSavings > 0) {
    paragraphs.push(
      t("savings", { amount: formatFrancs(input.annualSavings, language) }),
    );
  }
  paragraphs.push(t("costs"), t("federalProject"), t("reply"));

  return {
    sender: [name, ...address],
    recipient: orPlaceholder(input.agency, t("placeholders.agency")),
    placeDate: t("placeDate", {
      place: orPlaceholder(input.municipality, t("placeholders.place")),
      date,
    }),
    subject: t("subject", { parkingNumber }),
    salutation: t("salutation"),
    paragraphs,
    closing: t("closing"),
    signature: name,
  };
}

/** Plain-text version of the letter, for "Copy the letter". */
export function letterToText(letter: Letter): string {
  return [
    letter.sender.join("\n"),
    letter.recipient,
    letter.placeDate,
    letter.subject,
    letter.salutation,
    ...letter.paragraphs,
    letter.closing,
    letter.signature,
  ].join("\n\n");
}
