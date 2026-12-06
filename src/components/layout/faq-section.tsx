import type { ReactNode } from "react";

import { PageSection } from "@/components/layout/container";
import { cn } from "@/lib/utils";

/** One visible question and its answer (rich text, may hold links). */
export interface FaqItem {
  key: string;
  question: string;
  answer: ReactNode;
}

/**
 * A "Frequently asked questions" band: every answer stays visible (no
 * accordion), as the FAQPage JSON-LD of the page must match visible text.
 * The page renders that JSON-LD from the same messages.
 */
export function FaqSection({
  id,
  title,
  items,
  tone,
  className,
}: {
  id: string;
  title: string;
  items: FaqItem[];
  tone?: "default" | "tinted";
  className?: string;
}) {
  const titleId = `${id}-title`;
  return (
    <PageSection
      id={id}
      tone={tone}
      aria-labelledby={titleId}
      className={cn("reveal", className)}
    >
      <h2
        id={titleId}
        className="text-2xl font-bold tracking-tight sm:text-3xl"
      >
        {title}
      </h2>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {items.map(({ key, question, answer }) => (
          <div key={key} className="space-y-2 rounded-2xl border bg-card p-6">
            <h3 className="text-lg font-semibold text-balance">{question}</h3>
            <p className="leading-relaxed text-muted-foreground">{answer}</p>
          </div>
        ))}
      </div>
    </PageSection>
  );
}
