import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { Container } from "./container";

/**
 * Full-width fir-green band with white text and the main call to action
 * ("Calculer mon coût"), at the bottom of the home and My rights pages.
 */
export function CallToActionBand() {
  const t = useTranslations("CallToAction");

  return (
    <section
      aria-labelledby="cta-title"
      className="on-accent bg-primary py-14 text-primary-foreground sm:py-16 print:hidden"
    >
      <Container className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <h2
            id="cta-title"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {t("title")}
          </h2>
          <p className="text-lg text-on-primary-muted">{t("text")}</p>
        </div>
        <Link
          href="/simulator"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-12 w-full bg-white px-6 text-base text-primary hover:bg-white/90 sm:w-auto",
          )}
        >
          {t("button")}
          <ArrowRightIcon aria-hidden />
        </Link>
      </Container>
    </section>
  );
}
