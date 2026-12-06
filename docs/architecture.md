# Architecture

## Overview

A static, frontend-only Next.js application. There is no backend, database or
user account: every page is pre-rendered at build time and served as static
files (target host: Vercel).

```
 build time                                    runtime (browser)
 ──────────                                    ─────────────────
 public sources ──▶ scripts/ ──▶ data/*.json ─┐
 (ElCom, TCS)                                 ├─▶ Next.js build ──▶ static pages
 messages/*.json ─────────────────────────────┤                         │
 src/lib/engine (pure TS) ────────────────────┘                         ▼
                                              user inputs ──▶ engine ──▶ results
```

## Layers

| Layer   | Location                             | Responsibility                                                                  |
| ------- | ------------------------------------ | ------------------------------------------------------------------------------- |
| Routing | `src/app/[locale]/`                  | One folder per page; the `[locale]` segment comes first (`/fr`, `/de`, `/en`).  |
| UI      | `src/components/`                    | `ui/`: shadcn/ui primitives. `layout/`: header, footer, page bands, cards.      |
| i18n    | `src/i18n/`, `messages/`             | Locale list, message loading, locale-aware links. All UI text is in `messages`. |
| Engine  | `src/lib/engine/`                    | Pure TypeScript calculations, no React/Next.js import, unit-tested with Vitest. |
| Data    | `data/`, `scripts/`, `src/lib/data/` | Static datasets generated from public sources by scripts, plus typed lookups.   |

## Request flow

1. A visitor opens `/`. `src/proxy.ts` (next-intl) redirects to the
   language of the `NEXT_LOCALE` cookie if set, else of the browser
   (`Accept-Language`), else `/de` (ADR 0013).
2. `app/[locale]/layout.tsx` validates the locale, sets `<html lang>`, and
   renders the header, `<main>` and footer.
3. The page reads its text with `useTranslations`, from `messages/<locale>.json`.
4. Unknown paths under `/fr/...` hit a catch-all route that renders the
   localized 404 page.

## Data flow

The work is split in two moments:

- **Before build (scripts, run manually):** scripts in `scripts/` fetch the public sources
  (ElCom, TCS), clean and normalise them, and write files to `data/`. These
  files are bundled into the static site. No data is fetched at runtime.
- **Runtime (browser):** only the calculations run here.
  1. `/fr/simulator` loads the tariffs file on demand (separate chunk) and
     collects the inputs (municipality and operator, km/year, consumption,
     charging mix, surcharge, assumptions). `src/lib/form` converts the
     answers into charging shares.
  2. The inputs are written to the query string of `/fr/results`.
  3. `/fr/results` reads them, runs the engine (`calculate`) and displays the
     scenarios, rounded only for display (`src/lib/format`).

  4. From the results, the "My rights" link passes only the municipality and
     the estimated annual savings to `/fr/my-rights`, which prefills the
     letter to the property manager (`src/lib/letter`). The maximum
     worthwhile surcharge is never passed: it is the user's negotiation
     limit.

  No server processes the inputs; they are only in the URL, which the static
  host receives when the page is loaded (ADR 0009).

## Analytics and search engines

- **Analytics:** Vercel Web Analytics counts page views without cookies.
  Its `beforeSend` filter strips query strings and hashes, so the
  statistics only see paths like `/fr/results`, never the inputs
  (ADR 0011).
- **Search engines:** each page has a full title (at most 60 characters)
  and a description (120 to 160 characters) in its language, worded from
  the keyword research (`docs/seo/keyword-research.md`) and checked by
  `src/lib/seo/meta-lengths.test.ts`; a canonical URL, hreflang links to
  the other languages and a generated share image (`opengraph-image.tsx`).
  The home page has WebSite (name and `HomeCharging.ch` alternate name),
  WebApplication and FAQPage JSON-LD; the my-rights page has FAQPage
  JSON-LD. FAQ answers only repeat sourced facts; the home FAQ figures come
  from `src/lib/faq/home-faq.ts` (TCS test, ElCom tariff spread computed at
  build time). `sitemap.xml` lists the public pages; the results page is
  `noindex`. The site address comes from `NEXT_PUBLIC_SITE_URL`
  (production: https://www.homecharging.ch), else Vercel's production URL
  (`src/lib/site.ts`).

The engine never fetches data itself, which keeps it deterministic and
testable.

## Related documents

- [`calculation-model.md`](./calculation-model.md): formulas, scenarios,
  assumptions and reference test cases of the engine.
- [`docs/adr/`](./adr/): architecture decision records.
