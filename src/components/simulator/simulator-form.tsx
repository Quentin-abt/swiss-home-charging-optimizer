"use client";

import {
  BriefcaseIcon,
  ChevronDownIcon,
  type LucideIcon,
  PlugIcon,
  PlugZapIcon,
  ZapIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Link, useRouter } from "@/i18n/navigation";
import { getHomePriceOptions } from "@/lib/data/tariffs";
import type { MunicipalityTariffs, TariffsFile } from "@/lib/data/types";
import {
  AC_EFFICIENCY,
  DC_EFFICIENCY,
  DEFAULT_CONSUMPTION_KWH_PER_100KM,
  DEFAULT_KM_PER_YEAR,
  DEFAULT_MONTHLY_SURCHARGE,
  DEFAULT_PUBLIC_AC_PRICE,
  DEFAULT_PUBLIC_DC_PRICE,
  DEFAULT_WORK_PRICE,
  FALLBACK_HOME_PRICE,
  SMART_CHARGING_REDUCTION,
} from "@/lib/engine/constants";
import type { Assumptions, UserInputs } from "@/lib/engine/types";
import { validateInputs } from "@/lib/engine/validation";
import {
  type PublicChargingType,
  sharesFromAnswers,
  sharesFromPercentages,
  type WorkFrequency,
} from "@/lib/form/charging-shares";
import {
  ASSUMPTION_FIELDS,
  FIELD_INPUT_IDS,
  type FormIssue,
  fieldLabelKey,
  parseDecimal,
  parseOptionalDecimal,
  parseOptionalWholeNumber,
  parseWholeNumber,
} from "@/lib/form/fields";
import { type HomePriceSource, toSearchParams } from "@/lib/form/url-params";
import {
  isOutsidePlausibleRange,
  PLAUSIBLE_RANGES,
  type PlausibleField,
} from "@/lib/form/plausibility";
import { formatDecimal, formatPricePerKWh } from "@/lib/format/display";

import { MunicipalityField } from "./municipality-field";
import { NumberField } from "./number-field";

/** Plain number -> text shown in an input (fr-CH: comma as decimal). */
function toInputText(value: number, language: string): string {
  return new Intl.NumberFormat(`${language}-CH`, {
    maximumFractionDigits: 4,
    useGrouping: false,
  }).format(value);
}

/** Keys of the "Fields" message namespace. */
type FieldLabelKey = Parameters<
  ReturnType<typeof useTranslations<"Fields">>
>[0];

type ShareKey = "home" | "work" | "publicAC" | "publicDC";
const SHARE_KEYS: ShareKey[] = ["home", "work", "publicAC", "publicDC"];

export function SimulatorForm() {
  const t = useTranslations("Simulator");
  const tValidation = useTranslations("Validation");
  const tFields = useTranslations("Fields");
  const language = useLocale();
  const router = useRouter();
  const text = (value: number) => toInputText(value, language);

  // Tariffs file: loaded only on this page, in a separate chunk (ADR 0009).
  const [tariffs, setTariffs] = useState<TariffsFile | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    import("../../../data/tariffs-2027.json")
      .then((module) => setTariffs(module.default as TariffsFile))
      .catch(() => setLoadFailed(true));
  }, []);

  // Municipality, grid operator and home price.
  const [municipality, setMunicipality] = useState<MunicipalityTariffs | null>(
    null,
  );
  const [operatorName, setOperatorName] = useState<string | null>(null);
  /** null = use the municipality price; otherwise what the user typed. */
  const [homePriceText, setHomePriceText] = useState<string | null>(null);

  const options =
    tariffs && municipality
      ? getHomePriceOptions(tariffs, municipality.name)
      : null;
  const providers = options?.kind === "found" ? options.providers : [];
  const provider =
    providers.length === 1
      ? providers[0]
      : providers.find((p) => p.operatorName === operatorName);
  const municipalityPrice =
    provider?.priceCHFPerKWhInclVat ?? FALLBACK_HOME_PRICE;

  const selectMunicipality = (selected: MunicipalityTariffs | null) => {
    setMunicipality(selected);
    setOperatorName(null);
    setHomePriceText(null);
  };

  // Main questions.
  const [km, setKm] = useState(text(DEFAULT_KM_PER_YEAR));
  const [consumption, setConsumption] = useState(
    text(DEFAULT_CONSUMPTION_KWH_PER_100KM),
  );
  const [work, setWork] = useState<WorkFrequency>("never");
  const [publicType, setPublicType] = useState<PublicChargingType>("ac");
  const [preciseMode, setPreciseMode] = useState(false);
  const [precise, setPrecise] = useState<Record<ShareKey, string>>({
    home: "0",
    work: "0",
    publicAC: "100",
    publicDC: "0",
  });
  const [surcharge, setSurcharge] = useState(text(DEFAULT_MONTHLY_SURCHARGE));

  // Assumptions.
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);
  const [workPrice, setWorkPrice] = useState(text(DEFAULT_WORK_PRICE));
  const [publicACPrice, setPublicACPrice] = useState(
    text(DEFAULT_PUBLIC_AC_PRICE),
  );
  const [publicDCPrice, setPublicDCPrice] = useState(
    text(DEFAULT_PUBLIC_DC_PRICE),
  );
  const [smartPrice, setSmartPrice] = useState("");
  const [efficiencyAC, setEfficiencyAC] = useState(text(AC_EFFICIENCY * 100));
  const [efficiencyDC, setEfficiencyDC] = useState(text(DC_EFFICIENCY * 100));

  // Validation issues, and focus on the first one after a failed submit.
  const [issues, setIssues] = useState<FormIssue[]>([]);
  const summaryRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (issues.length > 0) summaryRef.current?.focus();
  }, [issues]);

  const errorFor = (field: string): string | undefined => {
    const issue = issues.find((i) => i.field === field);
    return issue ? tValidation(issue.code) : undefined;
  };

  // Non-blocking warning for an unusual value (e.g. a missing zero).
  const plausibilityWarning = (
    field: PlausibleField,
    value: number,
  ): string | undefined =>
    isOutsidePlausibleRange(field, value)
      ? t(`plausibility.${field}`, {
          min: formatDecimal(PLAUSIBLE_RANGES[field].min, language, 0),
          max: formatDecimal(PLAUSIBLE_RANGES[field].max, language, 0),
        })
      : undefined;

  const togglePrecise = () => {
    if (!preciseMode) {
      // Start the precise split from the current simple answers.
      const shares = sharesFromAnswers(work, publicType);
      setPrecise({
        home: text(shares.home * 100),
        work: text(shares.work * 100),
        publicAC: text(shares.publicAC * 100),
        publicDC: text(shares.publicDC * 100),
      });
    }
    setPreciseMode(!preciseMode);
  };

  const preciseTotal = SHARE_KEYS.reduce((sum, key) => {
    const value = parseDecimal(precise[key]);
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const homePriceTyped =
      homePriceText !== null ? parseDecimal(homePriceText) : null;
    // Compare numbers, not text: "0.2865" and "0,2865" are the same price.
    const userChangedHomePrice =
      homePriceTyped !== null &&
      homePriceTyped !==
        parseDecimal(formatPricePerKWh(municipalityPrice, language));
    const homePrice = userChangedHomePrice ? homePriceTyped : municipalityPrice;
    const source: HomePriceSource = userChangedHomePrice
      ? "user"
      : provider
        ? "elcom"
        : "fallback";

    const inputs: UserInputs = {
      kmPerYear: parseWholeNumber(km),
      consumptionKWhPer100km: parseDecimal(consumption),
      shares: preciseMode
        ? sharesFromPercentages({
            home: parseDecimal(precise.home),
            work: parseDecimal(precise.work),
            publicAC: parseDecimal(precise.publicAC),
            publicDC: parseDecimal(precise.publicDC),
          })
        : sharesFromAnswers(work, publicType),
      monthlySurcharge: parseOptionalWholeNumber(surcharge) ?? 0,
      smartChargingPrice: parseOptionalDecimal(smartPrice),
    };
    const assumptions: Assumptions = {
      prices: {
        home: homePrice,
        work: parseDecimal(workPrice),
        publicAC: parseDecimal(publicACPrice),
        publicDC: parseDecimal(publicDCPrice),
      },
      efficiencies: {
        ac: parseDecimal(efficiencyAC) / 100,
        dc: parseDecimal(efficiencyDC) / 100,
      },
      smartChargingReduction: SMART_CHARGING_REDUCTION,
    };

    const found: FormIssue[] = [];
    if (providers.length > 1 && !provider) {
      found.push({ field: "operator", code: "OPERATOR_REQUIRED" });
    }
    found.push(...validateInputs(inputs, assumptions));
    setIssues(found);
    if (found.length > 0) {
      if (found.some((issue) => ASSUMPTION_FIELDS.has(issue.field))) {
        setAssumptionsOpen(true);
      }
      return;
    }

    const search = toSearchParams({
      inputs,
      assumptions,
      homePrice: {
        source,
        municipality: municipality?.name,
        operator: provider?.operatorName,
      },
    });
    router.push({
      pathname: "/results",
      query: Object.fromEntries(search),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 max-w-2xl space-y-6"
    >
      {issues.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-md border border-destructive p-4 focus:outline-none"
        >
          <p className="font-medium text-destructive">{t("errorSummary")}</p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {issues.map((issue) => (
              <li key={`${issue.field}-${issue.code}`}>
                <a
                  href={`#${FIELD_INPUT_IDS[issue.field] ?? ""}`}
                  className="underline underline-offset-4"
                >
                  {t("errorItem", {
                    field: tFields(fieldLabelKey(issue.field) as FieldLabelKey),
                    message: tValidation(issue.code),
                  })}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 1. Municipality and grid operator */}
      <FormSection id="section-home" title={t("sections.home")}>
        <MunicipalityField
          tariffs={tariffs}
          loadFailed={loadFailed}
          selected={municipality}
          onSelect={selectMunicipality}
          help={t("municipality.help", {
            price: formatPricePerKWh(FALLBACK_HOME_PRICE, language),
          })}
        />
        {providers.length > 1 && (
          <fieldset
            aria-describedby={
              errorFor("operator") ? "operator-error" : undefined
            }
          >
            <legend className="text-sm font-medium">
              {t("operator.legend")}
            </legend>
            <RadioGroup
              id="operator"
              value={operatorName ?? ""}
              onValueChange={(value) => {
                setOperatorName(value);
                setHomePriceText(null);
              }}
              className="mt-3"
            >
              {providers.map((p, index) => (
                <div key={p.operatorName} className="flex items-center gap-2">
                  <RadioGroupItem
                    value={p.operatorName}
                    id={`operator-${index}`}
                  />
                  <Label htmlFor={`operator-${index}`} className="font-normal">
                    {t("operator.option", {
                      name: p.operatorName,
                      price: formatPricePerKWh(
                        p.priceCHFPerKWhInclVat,
                        language,
                      ),
                    })}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            {errorFor("operator") && (
              <p
                id="operator-error"
                className="mt-2 text-sm font-medium text-destructive"
              >
                {errorFor("operator")}
              </p>
            )}
          </fieldset>
        )}
      </FormSection>

      {/* 2–3. Distance and consumption */}
      <FormSection id="section-car" title={t("sections.car")}>
        <NumberField
          id="km"
          label={t("km.label")}
          unit={t("km.unit")}
          value={km}
          onChange={setKm}
          error={errorFor("kmPerYear")}
          warning={plausibilityWarning("kmPerYear", parseWholeNumber(km))}
        />
        <NumberField
          id="consumption"
          label={t("consumption.label")}
          unit={t("consumption.unit")}
          help={t("consumption.help")}
          value={consumption}
          onChange={setConsumption}
          error={errorFor("consumptionKWhPer100km")}
          warning={plausibilityWarning(
            "consumptionKWhPer100km",
            parseDecimal(consumption),
          )}
        />
      </FormSection>

      {/* 4. Where do you charge today? */}
      <FormSection id="section-charging" title={t("sections.charging")}>
        <fieldset className="space-y-5">
          <legend className="mb-4 text-base font-medium">
            {t("chargingToday.legend")}
          </legend>
          {preciseMode ? (
            <fieldset
              aria-describedby={errorFor("shares") ? "shares-error" : undefined}
              className="space-y-3"
            >
              <legend className="text-sm font-medium">
                {t("precise.legend")}
              </legend>
              {SHARE_KEYS.map((key) => (
                <NumberField
                  key={key}
                  id={FIELD_INPUT_IDS[`shares.${key}`]}
                  label={t(`precise.${key}`)}
                  unit="%"
                  value={precise[key]}
                  onChange={(value) => setPrecise({ ...precise, [key]: value })}
                  error={errorFor(`shares.${key}`)}
                />
              ))}
              <p className="text-sm" aria-live="polite">
                {t("precise.total", { total: text(preciseTotal) })}
              </p>
              {errorFor("shares") && (
                <p
                  id="shares-error"
                  className="text-sm font-medium text-destructive"
                >
                  {errorFor("shares")}
                </p>
              )}
            </fieldset>
          ) : (
            <>
              <ChoiceGroup
                name="work"
                legend={t("chargingToday.work.legend")}
                icon={BriefcaseIcon}
                value={work}
                onChange={(value) => setWork(value as WorkFrequency)}
                options={(["never", "sometimes", "often"] as const).map(
                  (v) => ({
                    value: v,
                    label: t(`chargingToday.work.${v}`),
                  }),
                )}
              />
              <ChoiceGroup
                name="public"
                legend={t("chargingToday.public.legend")}
                value={publicType}
                onChange={(value) => setPublicType(value as PublicChargingType)}
                options={(["ac", "dc", "both"] as const).map((v) => ({
                  value: v,
                  label: t(`chargingToday.public.${v}`),
                  icon: PUBLIC_ICONS[v],
                }))}
              />
            </>
          )}
          <Button
            type="button"
            variant="link"
            className="h-auto p-0 underline"
            aria-expanded={preciseMode}
            onClick={togglePrecise}
          >
            {preciseMode
              ? t("chargingToday.showSimple")
              : t("chargingToday.showPrecise")}
          </Button>
        </fieldset>
      </FormSection>

      {/* 5. Monthly surcharge */}
      <FormSection id="section-parking" title={t("sections.parking")}>
        <NumberField
          id="surcharge"
          label={t("surcharge.label")}
          unit={t("surcharge.unit")}
          help={t("surcharge.help")}
          value={surcharge}
          onChange={setSurcharge}
          error={errorFor("monthlySurcharge")}
        />
      </FormSection>

      {/* 6. Assumptions (collapsed) and submit */}
      <Collapsible open={assumptionsOpen} onOpenChange={setAssumptionsOpen}>
        <CollapsibleTrigger asChild>
          <Button type="button" variant="outline">
            {t("assumptions.toggle")}
            <ChevronDownIcon
              aria-hidden
              className={assumptionsOpen ? "rotate-180" : undefined}
            />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4 space-y-4">
          <Link
            href={{ pathname: "/methodology", hash: "hypotheses" }}
            className="text-sm underline underline-offset-4"
          >
            {t("assumptions.whereFrom")}
          </Link>
          <NumberField
            id="price-home"
            label={t("assumptions.homePrice")}
            help={t("assumptions.homePriceHelp")}
            value={
              homePriceText ?? formatPricePerKWh(municipalityPrice, language)
            }
            onChange={setHomePriceText}
            error={errorFor("prices.home")}
          />
          <NumberField
            id="price-work"
            label={t("assumptions.workPrice")}
            value={workPrice}
            onChange={setWorkPrice}
            error={errorFor("prices.work")}
          />
          <NumberField
            id="price-ac"
            label={t("assumptions.publicACPrice")}
            value={publicACPrice}
            onChange={setPublicACPrice}
            error={errorFor("prices.publicAC")}
          />
          <NumberField
            id="price-dc"
            label={t("assumptions.publicDCPrice")}
            value={publicDCPrice}
            onChange={setPublicDCPrice}
            error={errorFor("prices.publicDC")}
          />
          <NumberField
            id="price-smart"
            label={t("assumptions.smartPrice")}
            help={t("assumptions.smartPriceHelp")}
            value={smartPrice}
            onChange={setSmartPrice}
            error={errorFor("smartChargingPrice")}
          />
          <NumberField
            id="efficiency-ac"
            label={t("assumptions.efficiencyAC")}
            value={efficiencyAC}
            onChange={setEfficiencyAC}
            error={errorFor("efficiencies.ac")}
          />
          <NumberField
            id="efficiency-dc"
            label={t("assumptions.efficiencyDC")}
            value={efficiencyDC}
            onChange={setEfficiencyDC}
            error={errorFor("efficiencies.dc")}
          />
        </CollapsibleContent>
      </Collapsible>

      <Button
        type="submit"
        size="lg"
        className="h-12 w-full px-8 text-base sm:w-auto"
      >
        {t("submit")}
      </Button>
    </form>
  );
}

/** Decorative icons of the public charging choices: slow, fast, both. */
const PUBLIC_ICONS: Record<PublicChargingType, LucideIcon> = {
  ac: PlugIcon,
  dc: ZapIcon,
  both: PlugZapIcon,
};

/**
 * A labelled group of radio buttons (fieldset + legend), with optional
 * decorative icons on the legend and on each option.
 */
function ChoiceGroup({
  name,
  legend,
  icon: LegendIcon,
  value,
  onChange,
  options,
}: {
  name: string;
  legend: string;
  icon?: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; icon?: LucideIcon }[];
}) {
  return (
    <fieldset>
      <legend className="flex items-center gap-2 text-sm font-medium">
        {LegendIcon && (
          <LegendIcon aria-hidden className="size-4 text-primary" />
        )}
        {legend}
      </legend>
      <RadioGroup
        name={name}
        value={value}
        onValueChange={onChange}
        className="mt-2 flex flex-wrap gap-2"
      >
        {options.map((option) => (
          // The whole option is the click target; the selected one is
          // highlighted with the accent border (doubled by a ring, so the
          // size does not change) and the light green tint.
          <Label
            key={option.value}
            htmlFor={`${name}-${option.value}`}
            className="group flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 font-normal transition-colors hover:border-primary/60 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent has-[[data-state=checked]]:ring-1 has-[[data-state=checked]]:ring-primary motion-reduce:transition-none"
          >
            <RadioGroupItem
              value={option.value}
              id={`${name}-${option.value}`}
            />
            {option.icon && (
              <option.icon
                aria-hidden
                className="size-4 text-muted-foreground group-has-[[data-state=checked]]:text-primary"
              />
            )}
            {option.label}
          </Label>
        ))}
      </RadioGroup>
    </fieldset>
  );
}

/** A titled block of the form, so the questions read as clear groups. */
function FormSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="space-y-6 rounded-xl border bg-card p-5 sm:p-6"
    >
      <h2 id={`${id}-title`} className="text-lg font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}
