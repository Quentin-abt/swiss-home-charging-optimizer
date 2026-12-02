import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // The engine is pure TypeScript: a Node environment is enough,
    // no browser/DOM emulation needed.
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
