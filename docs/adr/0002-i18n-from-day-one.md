# 0002. Internationalisation from day one

- **Status:** Accepted (2026-12-02)
- **Context:** Switzerland is multilingual. The MVP is French only, but German is planned. Retro-fitting i18n means touching every component.
- **Decision:** Use next-intl with locale-prefixed routes (`/fr/...`). All UI text lives in `messages/<locale>.json`; no hardcoded string in components. Messages are typed, so a missing key fails `pnpm typecheck`.
- **Consequences:** Adding German = add `"de"` in `src/i18n/routing.ts` and a `messages/de.json`. Small cost now: every page reads its text through `useTranslations`. For non-localized 404s we use a pass-through root layout + root `not-found.tsx` (stable) rather than `global-not-found.js` (still experimental in Next.js 16).
