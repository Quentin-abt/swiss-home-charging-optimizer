import type { ReactNode } from "react";

// The real root layout (with <html lang>) lives in app/[locale]/layout.tsx,
// because the `lang` attribute depends on the locale. This file only exists
// because Next.js requires a root layout; it passes children through.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
