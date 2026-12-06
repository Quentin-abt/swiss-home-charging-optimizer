import { Building2Icon, InfoIcon, KeyRoundIcon, ScaleIcon } from "lucide-react";
import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { Suspense, use } from "react";

import { Container, PageSection } from "@/components/layout/container";
import { CollapsibleCard } from "@/components/layout/collapsible-card";
import { CallToActionBand } from "@/components/layout/cta-band";
import { FaqSection } from "@/components/layout/faq-section";
import { PageIntro } from "@/components/layout/page-intro";
import { LandlordLetter } from "@/components/letter/landlord-letter";
import { LOCALE_SETTINGS } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { faqPageJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";

import { sources } from "./sources";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/my-rights">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "MyRightsPage",
  });
  const tSite = await getTranslations({
    locale: locale as Locale,
    namespace: "Metadata",
  });
  return pageMetadata({
    locale: locale as Locale,
    path: "/my-rights",
    siteName: tSite("title"),
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

/** The detailed points of a situation. */
function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-3 pl-5 marker:text-primary">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const linkClass = "underline underline-offset-4";

/**
 * FAQ questions, in display order (MyRightsPage.faq.items). The answers
 * only repeat facts of this page and its sources.
 */
const FAQ_KEYS = [
  "tenantRight",
  "whoPays",
  "condo",
  "underground",
  "rightToCharge",
] as const;
/** Reading comfort: text lines limited to about 68 characters. */
const readingClass =
  "leading-relaxed sm:text-[1.0625rem] [&_li]:max-w-[68ch] [&_p]:max-w-[68ch]";

export default function MyRightsPage({
  params,
}: PageProps<"/[locale]/my-rights">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("MyRightsPage");

  const steps: ReactNode[] = [
    t("steps.readLease"),
    t.rich("steps.calculate", {
      link: (chunks: ReactNode) => (
        <Link href="/simulator" className={linkClass}>
          {chunks}
        </Link>
      ),
    }),
    t.rich("steps.write", {
      link: (chunks: ReactNode) => (
        <a href="#letter" className={linkClass}>
          {chunks}
        </a>
      ),
    }),
    t("steps.together"),
  ];

  const faqItems = FAQ_KEYS.map((key) => ({
    key,
    question: t(`faq.items.${key}.question`),
    answer: t(`faq.items.${key}.answer`),
  }));
  const faqJsonLd = faqPageJsonLd(
    faqItems,
    LOCALE_SETTINGS[locale as Locale].tag,
  );

  // Only the letter is printed: every other block is print:hidden.
  return (
    <div className={readingClass}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
      />
      <Container className="space-y-8 py-10 sm:py-14 print:hidden">
        <PageIntro title={t("title")} description={t("description")} />
        <aside
          aria-labelledby="disclaimer-title"
          className="flex max-w-4xl gap-3 rounded-xl bg-muted p-5"
        >
          <InfoIcon aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
          <div>
            <h2 id="disclaimer-title" className="font-semibold">
              {t("disclaimer.title")}
            </h2>
            <p className="mt-1">{t("disclaimer.text")}</p>
          </div>
        </aside>
      </Container>

      <PageSection
        tone="tinted"
        className="space-y-5 print:hidden [&>*]:max-w-4xl"
      >
        <CollapsibleCard
          icon={KeyRoundIcon}
          title={t("tenant.title")}
          summary={t("tenant.summary")}
        >
          <BulletList
            items={[
              t("tenant.noRight"),
              t("tenant.consent"),
              t("tenant.inWriting"),
            ]}
          />
        </CollapsibleCard>
        <CollapsibleCard
          icon={Building2Icon}
          title={t("condo.title")}
          summary={t("condo.summary")}
        >
          <BulletList
            items={[
              t("condo.closedBox"),
              t("condo.sharedGarage"),
              t("condo.majorities"),
              t("condo.inPractice"),
            ]}
          />
        </CollapsibleCard>
        <CollapsibleCard
          icon={ScaleIcon}
          title={t("future.title")}
          summary={t("future.summary")}
        >
          <BulletList
            items={[
              t("future.project"),
              t("future.basicInstallation"),
              t("future.conditions"),
              t("future.costs"),
            ]}
          />
        </CollapsibleCard>
      </PageSection>

      {/* Next steps as a numbered timeline. */}
      <PageSection
        aria-labelledby="steps-title"
        className="reveal print:hidden [&>*]:max-w-4xl"
      >
        <h2
          id="steps-title"
          className="text-2xl font-bold tracking-tight sm:text-3xl"
        >
          {t("steps.title")}
        </h2>
        <ol className="relative mt-8 space-y-7">
          <span
            aria-hidden
            className="absolute top-3 bottom-3 left-[1.1875rem] w-0.5 bg-badge"
          />
          {steps.map((step, index) => (
            <li key={index} className="relative flex items-start gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-badge font-semibold text-primary ring-4 ring-background">
                {index + 1}
              </span>
              <p className="pt-1.5">{step}</p>
            </li>
          ))}
        </ol>
      </PageSection>

      {/* Reads the simulator figures from the URL in the browser. */}
      <PageSection id="letter" tone="tinted" className="[&>*]:max-w-4xl">
        <Suspense fallback={null}>
          <LandlordLetter />
        </Suspense>
      </PageSection>

      <FaqSection
        id="faq"
        title={t("faq.title")}
        items={faqItems}
        className="print:hidden [&>*]:max-w-4xl"
      />

      <PageSection
        aria-labelledby="sources-title"
        className="space-y-3 print:hidden [&>*]:max-w-4xl"
      >
        <h2
          id="sources-title"
          className="text-2xl font-semibold tracking-tight"
        >
          {t("sources.title")}
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          {sources(locale).map((source) => (
            <li key={source.href}>
              <a href={source.href} className={linkClass} rel="noreferrer">
                {t(`sources.${source.labelKey}`)}
              </a>
            </li>
          ))}
        </ul>
      </PageSection>

      <CallToActionBand />
    </div>
  );
}
