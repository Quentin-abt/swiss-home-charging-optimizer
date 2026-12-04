import {
  Building2Icon,
  ChevronDownIcon,
  InfoIcon,
  KeyRoundIcon,
  type LucideIcon,
  ScaleIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { Suspense, use } from "react";

import { Container, PageSection } from "@/components/layout/container";
import { CallToActionBand } from "@/components/layout/cta-band";
import { IconBadge } from "@/components/layout/icon-badge";
import { PageIntro } from "@/components/layout/page-intro";
import { LandlordLetter } from "@/components/letter/landlord-letter";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo/page-metadata";

import { SOURCES } from "./sources";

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
    path: `/${locale}/my-rights`,
    siteName: tSite("title"),
    title: t("title"),
    description: t("metaDescription"),
  });
}

/**
 * One situation (tenant, condo owner, upcoming law): the title and a
 * one-sentence summary stay visible, the detailed points fold away in a
 * native <details>. The heading stays outside <summary>, so screen readers
 * keep it in the page outline (a heading inside <summary> is flattened).
 */
function RightsCard({
  icon,
  title,
  summary,
  items,
  showLabel,
  hideLabel,
}: {
  icon: LucideIcon;
  title: string;
  summary: string;
  items: string[];
  showLabel: string;
  hideLabel: string;
}) {
  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-7">
      <div className="flex gap-4">
        <IconBadge icon={icon} />
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {title}
          </h2>
          <p className="text-muted-foreground">{summary}</p>
        </div>
      </div>
      <details className="group mt-4 sm:pl-15">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-sm font-medium text-primary underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">{showLabel}</span>
          <span className="hidden group-open:inline">{hideLabel}</span>
          {/* Tells screen readers which section the button opens. */}
          <span className="sr-only"> : {title}</span>
          <ChevronDownIcon
            aria-hidden
            className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <ul className="mt-4 list-disc space-y-3 pl-5 marker:text-primary">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}

const linkClass = "underline underline-offset-4";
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
  const detailLabels = {
    showLabel: t("details.show"),
    hideLabel: t("details.hide"),
  };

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

  // Only the letter is printed: every other block is print:hidden.
  return (
    <div className={readingClass}>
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
        // The section has no visible title: each card has its own heading.
        aria-label={t("title")}
      >
        <RightsCard
          icon={KeyRoundIcon}
          title={t("tenant.title")}
          summary={t("tenant.summary")}
          items={[
            t("tenant.noRight"),
            t("tenant.consent"),
            t("tenant.inWriting"),
          ]}
          {...detailLabels}
        />
        <RightsCard
          icon={Building2Icon}
          title={t("condo.title")}
          summary={t("condo.summary")}
          items={[
            t("condo.closedBox"),
            t("condo.sharedGarage"),
            t("condo.majorities"),
            t("condo.inPractice"),
          ]}
          {...detailLabels}
        />
        <RightsCard
          icon={ScaleIcon}
          title={t("future.title")}
          summary={t("future.summary")}
          items={[
            t("future.project"),
            t("future.basicInstallation"),
            t("future.conditions"),
            t("future.costs"),
          ]}
          {...detailLabels}
        />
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
          {SOURCES.map((source) => (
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
