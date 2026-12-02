# 0001. Stack choice

- **Status:** Accepted (2026-12-02)
- **Context:** Solo portfolio project, static content, must be fast on mobile, easy to host for free and fully explainable.
- **Decision:** Next.js 16 (App Router) + React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui (Radix), pnpm, Node 24 LTS. ESLint + Prettier, Vitest.
- **Versions:** TypeScript 6.0 (not 7) and ESLint 9 (not 10): the newest majors supported by typescript-eslint and eslint-plugin-react. Node 24 (Maintenance LTS) instead of 26 for broad support on Vercel and CI.
- **Consequences:** Mainstream, well-documented tools. shadcn/ui copies component source into `src/components/ui`, so we own and can read every component. Some packages lag behind the latest majors; revisit when the ecosystem catches up.
