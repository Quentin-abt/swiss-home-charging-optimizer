import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * A lucide icon in a round colored badge: accent on light green, or amber
 * for things that are estimated. Decorative (hidden from screen readers).
 */
export function IconBadge({
  icon: Icon,
  tone = "accent",
  size = "md",
  className,
}: {
  icon: LucideIcon;
  tone?: "accent" | "estimate";
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        size === "md" ? "size-11" : "size-14",
        tone === "accent"
          ? "bg-badge text-primary"
          : "bg-estimate text-estimate-foreground",
        className,
      )}
    >
      <Icon className={size === "md" ? "size-5" : "size-6"} />
    </span>
  );
}
