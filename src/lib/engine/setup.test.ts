import { describe, expect, it } from "vitest";

// Smoke test: only proves that Vitest is wired up correctly.
// It contains no business logic.
describe("test setup", () => {
  it("runs Vitest", () => {
    expect(1 + 1).toBe(2);
  });
});
