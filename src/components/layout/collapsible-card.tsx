import type { LucideIcon } from "lucide-react";
import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { IconBadge } from "@/components/layout/icon-badge";
import { cn } from "@/lib/utils";

/**
 * A card whose title (and optional one-sentence summary) stays visible while
 * the details fold away in a native <details>: no JavaScript needed, and the
 * browser's find-in-page opens it. The heading stays outside <summary>, so
 * screen readers keep it in the page outline (a heading inside <summary> is
 * flattened). With an `id`, OpenDetailsOnHash opens it from a link anchor.
 */
export function CollapsibleCard({
  id,
  icon,
  title,
  summary,
  className,
  children,
}: {
  id?: string;
  icon: LucideIcon;
  title: string;
  summary?: string;
  className?: string;
  children: ReactNode;
}) {
  const t = useTranslations("Disclosure");
  const titleId = id ? `${id}-title` : undefined;

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn(
        "scroll-mt-4 rounded-2xl border bg-card p-5 sm:p-7",
        className,
      )}
    >
      <div className="flex gap-4">
        <IconBadge icon={icon} />
        <div className="space-y-1 self-center">
          <h2
            id={titleId}
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            {title}
          </h2>
          {summary && <p className="text-muted-foreground">{summary}</p>}
        </div>
      </div>
      <details className="group mt-4 sm:pl-15">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-sm font-medium text-primary underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">{t("show")}</span>
          <span className="hidden group-open:inline">{t("hide")}</span>
          {/* Tells screen readers which section the button opens. */}
          <span className="sr-only"> : {title}</span>
          <ChevronDownIcon
            aria-hidden
            className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <div className="mt-4 space-y-4">{children}</div>
      </details>
    </section>
  );
}
