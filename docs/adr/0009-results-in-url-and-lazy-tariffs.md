# 0009. Results state in the URL, tariffs loaded only by the simulator

- **Status:** Accepted (2026-12-02)
- **Context:** There is no backend or database (ADR 0004). A result must survive a reload and be shareable, and the 2027 tariffs file (~250 KB, ~35 KB gzipped) must not slow down the first visit.
- **Decision:** The simulator writes every input to the query string of `/fr/results` (`src/lib/form/url-params.ts`); the results page reads it and runs the engine in the browser. The home price is stored as a snapshot (price, municipality, operator, source), so the results page never needs the tariffs file. The simulator loads that file with a dynamic `import()`, which Next.js puts in a separate chunk downloaded only on `/fr/simulator`.
- **Consequences:** Results are shareable links, work on reload and keep the static pages fast. A shared link freezes the price of the day (the page shows "ElCom 2027"). Inputs are visible in the URL and reach the static host's access logs when the page is loaded, although no server processes them. URLs can be edited by hand, so the results page validates them and shows translated errors.
