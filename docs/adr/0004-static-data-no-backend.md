# 0004. Static data pre-computed at build time (no backend)

- **Status:** Accepted (2026-12-02)
- **Context:** Tariffs (ElCom) and public charging prices (TCS) change at most a few times a year. The app is free and must cost nothing to run.
- **Decision:** No backend, database or user accounts. Scripts in `scripts/` fetch public sources and write normalised files to `data/`, which are committed and bundled at build time. Data is fetched and prepared only at build time; only the calculations run in the browser, on the bundled data.
- **Consequences:** Free static hosting, no runtime API to secure or keep alive, privacy by design (user inputs never leave the browser). Updating data requires re-running a script and redeploying. Real-time dynamic prices are out of scope (V2).
