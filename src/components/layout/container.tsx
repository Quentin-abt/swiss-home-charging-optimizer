import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** The content column: centred, max 64 rem wide, with side padding. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-5xl px-4 sm:px-6", className)}
      {...props}
    />
  );
}

/**
 * A full-width band of the page with its content in a Container. `tinted`
 * gives the very light green surface, used to alternate sections.
 */
export function PageSection({
  tone = "default",
  className,
  children,
  ...props
}: ComponentProps<"section"> & { tone?: "default" | "tinted" }) {
  return (
    <section
      className={cn(
        "py-12 sm:py-16 print:p-0",
        tone === "tinted" && "bg-surface-tint print:bg-transparent",
      )}
      {...props}
    >
      <Container className={className}>{children}</Container>
    </section>
  );
}
