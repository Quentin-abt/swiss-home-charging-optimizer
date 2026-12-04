"use client";

import { CopyIcon, PrinterIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fromRightsParams } from "@/lib/form/rights-params";
import { buildLetter, letterToText } from "@/lib/letter/letter";

type CopyStatus = "idle" | "copied" | "failed";

/**
 * Letter to the property manager: the user fills in a few fields and the
 * letter updates live. The municipality and annual savings can come from
 * the results page (URL query). Only the letter itself is printed.
 */
export function LandlordLetter() {
  const t = useTranslations("MyRightsPage.letter");
  const tLetter = useTranslations("Letter");
  const language = useLocale();
  const { municipality, annualSavings } = fromRightsParams(useSearchParams());

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [parkingNumber, setParkingNumber] = useState("");
  const [agency, setAgency] = useState("");
  const [date] = useState(() => new Date());
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");

  const letter = buildLetter(
    { name, address, parkingNumber, agency, municipality, annualSavings, date },
    (key, values) => tLetter(key, values),
    language,
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(letterToText(letter));
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  const field = (
    id: string,
    label: string,
    value: string,
    onChange: (value: string) => void,
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        className="bg-card"
        id={id}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setCopyStatus("idle");
        }}
      />
    </div>
  );

  return (
    <section aria-labelledby="letter-title" className="space-y-6">
      <div className="space-y-2 print:hidden">
        <h2 id="letter-title" className="text-2xl font-semibold tracking-tight">
          {t("title")}
        </h2>
        <p>{t("intro")}</p>
        {(municipality || annualSavings) && (
          <p className="text-sm text-muted-foreground">{t("prefilled")}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 print:hidden">
        {field("letter-name", t("fields.name"), name, setName)}
        {field("letter-agency", t("fields.agency"), agency, setAgency)}
        <div className="space-y-1.5">
          <Label htmlFor="letter-address">{t("fields.address")}</Label>
          <Textarea
            className="bg-card"
            id="letter-address"
            rows={2}
            value={address}
            aria-describedby="letter-address-help"
            onChange={(event) => {
              setAddress(event.target.value);
              setCopyStatus("idle");
            }}
          />
          <p id="letter-address-help" className="text-sm text-muted-foreground">
            {t("fields.addressHelp")}
          </p>
        </div>
        {field(
          "letter-parking",
          t("fields.parkingNumber"),
          parkingNumber,
          setParkingNumber,
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Button type="button" onClick={copy}>
          <CopyIcon aria-hidden />
          {t("copy")}
        </Button>
        <Button type="button" variant="outline" onClick={() => window.print()}>
          <PrinterIcon aria-hidden />
          {t("print")}
        </Button>
        {/* Announced to screen readers when the status changes. */}
        <p role="status" className="text-sm">
          {copyStatus === "copied" && t("copied")}
          {copyStatus === "failed" && t("copyFailed")}
        </p>
      </div>

      <article
        aria-label={t("previewTitle")}
        className="space-y-4 rounded-xl border bg-card p-6 print:border-0 print:p-0"
      >
        <p className="whitespace-pre-line">{letter.sender.join("\n")}</p>
        <p>{letter.recipient}</p>
        <p>{letter.placeDate}</p>
        <p className="font-semibold">{letter.subject}</p>
        <p>{letter.salutation}</p>
        {letter.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>{letter.closing}</p>
        <p>{letter.signature}</p>
      </article>
    </section>
  );
}
