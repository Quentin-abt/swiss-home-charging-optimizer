# 0003. Isolated pure-TypeScript calculation engine

- **Status:** Accepted (2026-12-02)
- **Context:** The cost calculation is the core of the app and must be correct, explainable and easy to verify.
- **Decision:** Keep it in `src/lib/engine` as pure functions: plain inputs in, plain results out. No React, Next.js, fetch or file access. Each function is covered by Vitest unit tests.
- **Consequences:** The engine can be tested in milliseconds without a browser and reused elsewhere (e.g. a CLI or another UI). The UI stays thin: it collects inputs and displays outputs. Data must be passed in explicitly.
