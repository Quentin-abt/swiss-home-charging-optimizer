/**
 * Calculation engine: pure TypeScript, no UI or framework dependency.
 * Specification: docs/calculation-model.md.
 */
export { calculate } from "./calculate";
export * from "./constants";
export type * from "./types";
export {
  EngineValidationError,
  validateInputs,
  type ValidationCode,
  type ValidationIssue,
} from "./validation";
