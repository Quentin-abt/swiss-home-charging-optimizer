import { notFound } from "next/navigation";

// Catches every unknown path under a locale (e.g. /fr/unknown) so that the
// localized app/[locale]/not-found.tsx is shown instead of the global one.
export default function CatchAllPage() {
  notFound();
}
