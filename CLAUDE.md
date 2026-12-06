# CLAUDE.md

## Project

Swiss Home Charging Optimizer: a free, independent web app that helps people
living in apartments in Switzerland (tenants and condo owners) understand and
reduce the cost of charging their EV.

Core question: "I live in an apartment in Switzerland: how much does charging
my EV really cost me, and which option saves me the most?"

Portfolio project of an energy engineering student targeting e-mobility
internships. Code must be clean, simple and fully explainable.
MVP launch target: December 31, 2026.

## Decisions

- Free, no backend, no user accounts, no database.
- Static data pre-computed at build time into `/data` (ElCom tariffs per
  municipality, TCS 2026 public charging prices).
- Stack: Next.js (App Router), TypeScript strict, Tailwind CSS, shadcn/ui, pnpm.
- i18n with next-intl: French, German and English (`/fr`, `/de`, `/en`;
  `/` follows the browser, default `/de`); Italian next (ADR 0013).
  No hardcoded UI strings: all text lives in `messages/*.json`, the same
  keys in every file (checked by `src/i18n/messages.test.ts`).
- Calculation engine in `src/lib/engine`: pure TypeScript, no UI or framework
  dependency, covered by Vitest tests.
- Charts: Recharts (later). Hosting: Vercel (later).

## MVP scope

In: input form (municipality, km/year, vehicle consumption, charging mix),
3 compared scenarios (current situation, home charger standard tariff,
home charger with smart/off-peak charging), results in CHF/year and
CHF/100 km, "My rights & next steps" page, methodology & sources page,
mobile-first, analytics.
Out (V2): shared solar (ZEV/LEG via PVGIS), real dynamic
prices via API, building manager mode.

## Working rules

- Always propose a plan and wait for approval before coding.
- Work in small steps, one commit per step, using Conventional Commits
  (feat:, fix:, chore:, docs:, test:, ci:, refactor:).
- Work on a branch and open a pull request to `main`. Never push to `main`.
- Explain non-obvious choices briefly (trade-off in 2-4 lines).
- Never invent formulas, tariffs or data: the calculation model is designed
  by me. Ask when something is ambiguous.
- Do not add dependencies without asking.
- Record significant technical decisions as short ADRs in `docs/adr/`.

## Language

- Code, comments, docs, commit messages, README, pull request descriptions:
  English.
- UI content: French, German (Swiss Standard German: ss, formal "Sie") and
  English; Italian next. A new or changed text goes into every
  `messages/*.json`.
- Chat with the project owner: always reply in French.

## Commands

Node 24 (`.nvmrc`) and pnpm 12 (`packageManager` in `package.json`).

- `pnpm dev`: start the dev server (http://localhost:3000, redirects to the
  browser language, `/de` by default)
- `pnpm build`: production build
- `pnpm lint`: ESLint
- `pnpm format` / `pnpm format:check`: Prettier (write / check only)
- `pnpm typecheck`: generate Next.js route types, then `tsc --noEmit`
- `pnpm test` / `pnpm test:watch`: Vitest
- `pnpm test:coverage`: Vitest with coverage; fails below 80% on `src/lib`
  (engine, data, form, format, letter, methodology, analytics, seo, sources,
  faq)
- `pnpm data:tariffs`: fetch ElCom tariffs into `data/` (manual, needs the
  network; never run in CI). Yearly update: `scripts/README.md`

CI (`.github/workflows/ci.yml`) runs install, lint, format:check, typecheck,
test:coverage and build. Run them locally before pushing.

## Project structure

- `src/app/[locale]/`: pages (`/fr/...`, `/de/...`, `/en/...`); `layout.tsx` renders `<html lang>`,
  header, main and footer. `src/app/layout.tsx` is a pass-through.
- `src/components/ui/`: shadcn/ui components (add with `pnpm exec shadcn add <name>`).
- `src/components/layout/`: header, navigation (`nav-items.ts`), footer,
  page bands (`Container`, `PageSection`), `IconBadge`, `CollapsibleCard`,
  `CallToActionBand`. `src/components/home/`: home illustration (SVG).
- `src/components/simulator/`, `src/components/results/`,
  `src/components/letter/`: simulator form, results view and the letter to
  the property manager (client components).
- `src/i18n/`: next-intl routing (locale list, default locale, cookie),
  `locales.ts` (per-language settings: switcher label, `lang`/hreflang tag,
  Open Graph locale), request config, navigation, catalogue test.
- `src/proxy.ts`: next-intl locale redirect (Next.js 16 name for middleware).
- `messages/{fr,de,en}.json`: all UI strings; `fr.json` is the reference
  typed via `src/global.d.ts`.
- `src/lib/engine/`: pure TypeScript calculation engine + Vitest tests.
  `calculate.ts` (formulas), `validation.ts` (error codes, no text),
  `constants.ts` (defaults with sources), `types.ts`.
- `src/lib/data/`: pure lookups over `data/` (municipality search, home
  prices incl. VAT).
- `src/lib/form/`: simple answers -> charging shares, form parsing, results
  URL query parameters, my-rights link parameters. `src/lib/format/`:
  display rounding, fr-CH numbers. `src/lib/letter/`: letter generation.
- `src/app/[locale]/my-rights/sources.ts`,
  `src/app/[locale]/methodology/sources.ts`: checked sources of those pages
  (re-check them when updating the pages); links per language through
  `src/lib/sources/links.ts` (Fedlex, admin.ch).
- Methodology page: every figure is read from the code (`constants.ts`,
  `TARIFFS_YEAR`, `VAT_RATE`, `WORK_SHARES`) or computed by
  `src/lib/methodology/worked-example.ts`; never copy a value into
  `messages/*.json`. Texts, sources and `METHODOLOGY_UPDATED_AT` are
  updated by hand.
- `src/lib/engine/reference-cases.ts`: inputs of the documented reference
  cases, shared by the tests and the methodology page.
- `.github/ISSUE_TEMPLATE/`: French error report template.
- `src/lib/analytics/`: the analytics `beforeSend` filter. Analytics must
  never receive user inputs: keep stripping query strings and hashes, and
  never add values to events (ADR 0011). Page views only (Vercel Hobby).
- `src/lib/seo/`, `src/app/sitemap.ts`, `src/app/robots.ts`,
  `src/app/[locale]/opengraph-image.tsx`: page metadata, sitemap, robots,
  share image, JSON-LD. Site address: `siteUrl()` in `src/lib/site.ts`
  (`NEXT_PUBLIC_SITE_URL`, https://www.homecharging.ch in production).
  Titles, descriptions and FAQ wording follow `docs/seo/keyword-research.md`;
  lengths are tested (`meta-lengths.test.ts`).
- `src/lib/faq/`: figures of the home page FAQ (TCS test, tariff spread
  from `data/`); FAQ texts hold placeholders only. FAQ answers repeat facts
  already sourced on the site, never new ones.
- `data/`, `scripts/`: generated static datasets (committed) and the scripts
  producing them.
- `docs/architecture.md`, `docs/adr/`: architecture overview and ADRs.
- `docs/design.md`: palette, color rules (one fir-green accent, amber only
  for estimates, red only for errors), contrast ratios, typography. Check
  WCAG AA contrast before adding a color.
- `docs/calculation-model.md`: the calculation model (formulas, scenarios,
  assumptions, reference test cases). The engine must follow it exactly.
- Next.js docs matching the installed version: `node_modules/next/dist/docs/`.
