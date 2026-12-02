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
 messages/fr.json ────────────────────────────┤                         │
 src/lib/engine (pure TS) ────────────────────┘                         ▼
                                              user inputs ──▶ engine ──▶ results
```

## Layers

| Layer   | Location                             | Responsibility                                                                  |
| ------- | ------------------------------------ | ------------------------------------------------------------------------------- |
| Routing | `src/app/[locale]/`                  | One folder per page; the `[locale]` segment comes first (`/fr/...`).            |
| UI      | `src/components/`                    | `ui/`: shadcn/ui primitives. `layout/`: header, navigation, footer.             |
| i18n    | `src/i18n/`, `messages/`             | Locale list, message loading, locale-aware links. All UI text is in `messages`. |
| Engine  | `src/lib/engine/`                    | Pure TypeScript calculations, no React/Next.js import, unit-tested with Vitest. |
| Data    | `data/`, `scripts/`, `src/lib/data/` | Static datasets generated from public sources by scripts, plus typed lookups.   |

## Request flow

1. A visitor opens `/`. `src/proxy.ts` (next-intl) redirects to `/fr`.
2. `app/[locale]/layout.tsx` validates the locale, sets `<html lang>`, and
   renders the header, `<main>` and footer.
3. The page reads its text with `useTranslations`, from `messages/fr.json`.
4. Unknown paths under `/fr/...` hit a catch-all route that renders the
   localized 404 page.

## Data flow (planned)

The work is split in two moments:

- **Before build (scripts, run manually):** scripts in `scripts/` fetch the public sources
  (ElCom, TCS), clean and normalise them, and write files to `data/`. These
  files are bundled into the static site. No data is fetched at runtime.
- **Runtime (browser):** only the calculations run here. Inputs from the
  simulator form (municipality, km/year, consumption, charging mix) are
  passed, together with the bundled datasets, to the engine. The engine
  returns the cost of each scenario; the results page only displays them.
  User inputs never leave the browser.

The engine never fetches data itself, which keeps it deterministic and
testable.

## Related documents

- [`calculation-model.md`](./calculation-model.md): formulas, scenarios,
  assumptions and reference test cases of the engine.
- [`docs/adr/`](./adr/): architecture decision records.
