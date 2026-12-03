"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { navItems } from "./nav-items";

// Client Component: it needs the current path (to highlight the active page)
// and local state (to open/close the mobile menu).
export function Navigation() {
  const t = useTranslations("Navigation");
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const links = navItems.map(({ href, labelKey }) => {
    const isActive = pathname === href;
    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={isActive ? "page" : undefined}
          onClick={() => setIsOpen(false)}
          className={cn(
            "block rounded-md px-3 py-2 text-[0.95rem] font-medium text-foreground hover:bg-accent",
            isActive &&
              "font-semibold text-primary underline decoration-2 underline-offset-[6px]",
          )}
        >
          {t(labelKey)}
        </Link>
      </li>
    );
  });

  return (
    <nav aria-label={t("label")}>
      {/* Mobile: toggle button + collapsible list */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        aria-label={isOpen ? t("closeMenu") : t("openMenu")}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <XIcon aria-hidden /> : <MenuIcon aria-hidden />}
      </Button>
      <ul
        id="mobile-menu"
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-20 border-b bg-background px-4 py-2 shadow-sm md:hidden"
      >
        {links}
      </ul>

      {/* Desktop: always-visible horizontal list */}
      <ul className="hidden gap-1 md:flex">{links}</ul>
    </nav>
  );
}
