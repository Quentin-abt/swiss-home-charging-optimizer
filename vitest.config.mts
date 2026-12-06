import { defineConfig } from "vitest/config";

// .mts: an ES module config, as expected by Vite's native config loader.
export default defineConfig({
  test: {
    // The engine is pure TypeScript: a Node environment is enough,
    // no browser/DOM emulation needed.
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: [
        "src/lib/engine/**/*.ts",
        "src/lib/data/**/*.ts",
        "src/lib/form/**/*.ts",
        "src/lib/format/**/*.ts",
        "src/lib/letter/**/*.ts",
        "src/lib/methodology/**/*.ts",
        "src/lib/analytics/**/*.ts",
        "src/lib/seo/**/*.ts",
        "src/lib/sources/**/*.ts",
        "src/lib/faq/**/*.ts",
        "src/lib/site.ts",
      ],
      // Tests, test helpers and type-only files contain no logic to cover.
      exclude: [
        "src/lib/**/*.test.ts",
        "src/lib/engine/test-helpers.ts",
        "src/lib/data/test-fixture.ts",
        "src/lib/**/types.ts",
      ],
      reporter: ["text", "html"],
      // `pnpm test:coverage` fails if src/lib code drops below 80%.
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
