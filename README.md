# Swiss Home Charging Optimizer

> **Status: work in progress.** MVP planned for the end of December 2026.

A free, independent web app that helps people living in apartments in
Switzerland (tenants and condo owners) understand and reduce the cost of
charging their electric vehicle.

**Core question:** _"I live in an apartment in Switzerland: how much does
charging my EV really cost me, and which option saves me the most?"_

The MVP compares three scenarios (current situation, home charger with the
standard tariff, home charger with smart/off-peak charging) and shows the
result in CHF/year and CHF/100 km, based on public data (ElCom electricity
tariffs, TCS public charging prices). The interface is in French, German and English (`/fr`, `/de`, `/en`);
Italian will follow.

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router) and React 19
- TypeScript (strict mode)
- [Tailwind CSS](https://tailwindcss.com/) v4 and [shadcn/ui](https://ui.shadcn.com/)
- [next-intl](https://next-intl.dev/) for internationalisation (`/fr`, `/de`, `/en`)
- [Vitest](https://vitest.dev/) for unit tests, ESLint and Prettier
- pnpm, Node.js 24 LTS, GitHub Actions CI

No backend, no database, no user accounts: data is pre-computed at build time
(see [`docs/adr/`](docs/adr/)).

## Getting started

Prerequisites: Node.js 24 (see `.nvmrc`) and pnpm 12. The easiest way to get
the exact pnpm version is [Corepack](https://nodejs.org/api/corepack.html):

```bash
corepack enable
```

```bash
pnpm install
```

```bash
pnpm dev
```

Then open <http://localhost:3000> (redirects to the browser language, `/de` by default).

### Scripts

| Command              | What it does                                             |
| -------------------- | -------------------------------------------------------- |
| `pnpm dev`           | Start the development server                             |
| `pnpm build`         | Production build (pre-renders all pages)                 |
| `pnpm start`         | Serve the production build                               |
| `pnpm lint`          | Lint with ESLint                                         |
| `pnpm format`        | Format all files with Prettier                           |
| `pnpm format:check`  | Check formatting without writing (used in CI)            |
| `pnpm typecheck`     | Generate route types and run `tsc --noEmit`              |
| `pnpm test`          | Run unit tests once with Vitest                          |
| `pnpm test:watch`    | Run unit tests in watch mode                             |
| `pnpm test:coverage` | Run unit tests with coverage (engine ≥ 80%, used in CI)  |
| `pnpm data:tariffs`  | Fetch ElCom tariffs into `data/` (manual, needs network) |

## Project structure

```
src/
  app/
    layout.tsx, not-found.tsx  # Pass-through root layout, global 404
    [locale]/                  # All pages live under /fr/...
      layout.tsx               # <html lang>, header, main, footer
      page.tsx                 # Home
      simulator/ results/ my-rights/ methodology/
      not-found.tsx            # Localized 404
      [...rest]/page.tsx       # Sends unknown paths to the localized 404
  components/
    ui/                        # shadcn/ui components
    layout/                    # Header, Navigation, Footer, PageIntro
  i18n/                        # next-intl routing, request config, navigation
  lib/engine/                  # Pure TypeScript calculation engine (+ tests)
  lib/data/                    # Typed lookups over data/ (municipality tariffs)
  lib/form/                    # Form answers -> shares, URL query parameters
  lib/format/                  # Display rounding and fr-CH number format
  lib/letter/                  # Letter generation (pure, tested)
  lib/methodology/             # Worked example of the methodology page (engine-computed)
  components/simulator/        # Simulator form (municipality combobox, fields)
  components/results/          # Results view and chart
  components/letter/           # Letter to the property manager (My rights page)
  proxy.ts                     # Locale redirect (Next.js 16 "proxy")
messages/{fr,de,en}.json       # Every UI string, one file per language
data/                          # Generated datasets, e.g. tariffs-2027.json (see README)
scripts/                       # Data-fetch scripts, run manually (see README)
docs/                          # Architecture, design system, calculation model, ADRs
.github/workflows/ci.yml       # Lint, format, typecheck, test with coverage, build
```

More detail in [`docs/architecture.md`](docs/architecture.md).

### Environment variables

| Variable               | Purpose                                                                                                                                                                                |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Optional. Public address of the site (e.g. a custom domain), used for canonical URLs, the sitemap and share images. Defaults to Vercel's production URL, then `http://localhost:3000`. |

## License

[MIT](LICENSE)
