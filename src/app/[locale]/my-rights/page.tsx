import { InfoIcon } from "lucide-react";
import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { Suspense, use } from "react";

import { PageIntro } from "@/components/layout/page-intro";
import { LandlordLetter } from "@/components/letter/landlord-letter";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { Container } from "@/components/layout/container";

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

/** A titled section with a bullet list. */
function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <ul className="list-disc space-y-3 pl-5 marker:text-primary">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

const linkClass = "underline underline-offset-4";

export default function MyRightsPage({
  params,
}: PageProps<"/[locale]/my-rights">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("MyRightsPage");

  return (
    <Container className="py-10 sm:py-14 print:p-0">
      <div
        // Reading comfort: text lines limited to about 68 characters.
        className="max-w-4xl space-y-12 leading-relaxed sm:text-[1.0625rem] [&_li]:max-w-[68ch] [&_p]:max-w-[68ch]"
      >
        {/* Only the letter is printed (see the letter section). */}
        <div className="space-y-12 print:hidden">
          <PageIntro title={t("title")} description={t("description")} />

          <aside
            aria-labelledby="disclaimer-title"
            className="flex gap-3 rounded-xl bg-muted p-5"
          >
            <InfoIcon
              aria-hidden
              className="mt-1 size-5 shrink-0 text-primary"
            />
            <div>
              <h2 id="disclaimer-title" className="font-semibold">
                {t("disclaimer.title")}
              </h2>
              <p className="mt-1">{t("disclaimer.text")}</p>
            </div>
          </aside>

          <Section
            title={t("tenant.title")}
            items={[
              t("tenant.noRight"),
              t("tenant.consent"),
              t("tenant.inWriting"),
            ]}
          />
          <Section
            title={t("condo.title")}
            items={[
              t("condo.closedBox"),
              t("condo.sharedGarage"),
              t("condo.majorities"),
              t("condo.inPractice"),
            ]}
          />
          <Section
            title={t("future.title")}
            items={[
              t("future.project"),
              t("future.basicInstallation"),
              t("future.conditions"),
              t("future.costs"),
            ]}
          />

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight">
              {t("steps.title")}
            </h2>
            <ol className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-primary">
              <li>{t("steps.readLease")}</li>
              <li>
                {t.rich("steps.calculate", {
                  link: (chunks: ReactNode) => (
                    <Link href="/simulator" className={linkClass}>
                      {chunks}
                    </Link>
                  ),
                })}
              </li>
              <li>
                {t.rich("steps.write", {
                  link: (chunks: ReactNode) => (
                    <a href="#letter" className={linkClass}>
                      {chunks}
                    </a>
                  ),
                })}
              </li>
              <li>{t("steps.together")}</li>
            </ol>
          </section>
        </div>

        {/* Reads the simulator figures from the URL in the browser. */}
        <div id="letter" className="scroll-mt-4">
          <Suspense fallback={null}>
            <LandlordLetter />
          </Suspense>
        </div>

        <section className="space-y-3 print:hidden">
          <h2 className="text-2xl font-semibold tracking-tight">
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
        </section>
      </div>
    </Container>
  );
}
