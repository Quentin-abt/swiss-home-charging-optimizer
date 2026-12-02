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
- i18n with next-intl from day one. MVP in French only; German comes later.
  No hardcoded UI strings: all text lives in `messages/*.json`.
- Calculation engine in `src/lib/engine`: pure TypeScript, no UI or framework
  dependency, covered by Vitest tests.
- Charts: Recharts (later). Hosting: Vercel (later).

## MVP scope

In: input form (municipality, km/year, vehicle consumption, charging mix),
3 compared scenarios (current situation, home charger standard tariff,
home charger with smart/off-peak charging), results in CHF/year and
CHF/100 km, "My rights & next steps" page, methodology & sources page,
mobile-first, analytics.
Out (V2): shared solar (ZEV/LEG via PVGIS), German version, real dynamic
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

- Code, comments, docs, commit messages, README: English.
- UI content: French (German later).
