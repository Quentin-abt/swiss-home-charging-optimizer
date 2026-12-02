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

| Layer   | Location                 | Responsibility                                                                  |
| ------- | ------------------------ | ------------------------------------------------------------------------------- |
| Routing | `src/app/[locale]/`      | One folder per page; the `[locale]` segment comes first (`/fr/...`).            |
| UI      | `src/components/`        | `ui/`: shadcn/ui primitives. `layout/`: header, navigation, footer.             |
| i18n    | `src/i18n/`, `messages/` | Locale list, message loading, locale-aware links. All UI text is in `messages`. |
| Engine  | `src/lib/engine/`        | Pure TypeScript calculations, no React/Next.js import, unit-tested with Vitest. |
| Data    | `data/`, `scripts/`      | Static datasets generated at build time from public sources.                    |

## Request flow

1. A visitor opens `/`. `src/proxy.ts` (next-intl) redirects to `/fr`.
2. `app/[locale]/layout.tsx` validates the locale, sets `<html lang>`, and
   renders the header, `<main>` and footer.
3. The page reads its text with `useTranslations`, from `messages/fr.json`.
4. Unknown paths under `/fr/...` hit a catch-all route that renders the
   localized 404 page.

## Data flow (planned)

Inputs from the simulator form (municipality, km/year, consumption, charging
mix) are passed, together with the static datasets, to the engine. The engine
returns the cost of each scenario; the results page only displays them. The
engine never fetches data itself, which keeps it deterministic and testable.

## Related decisions

See [`docs/adr/`](./adr/).
