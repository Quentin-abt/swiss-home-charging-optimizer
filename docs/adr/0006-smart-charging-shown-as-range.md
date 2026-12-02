# 0006. Smart charging shown as a range when the price is unknown

- **Status:** Accepted (2026-12-02)
- **Context:** Scenario S3 (home charger with smart charging) depends on an off-peak or dynamic price. ElCom open data has no high/low tariff per municipality, and tariff structures differ by utility (e.g. CKW removed day/night tariffs in 2025), so a single reliable default does not exist.
- **Decision:** If the user knows their off-peak or dynamic price, S3 uses it and shows a single value. Otherwise S3 is shown as a range between the standard home price and the standard home price −20% (project assumption), clearly labelled as an estimate. Like S2, S3 includes the surcharge `12 × F`.
- **Consequences:** We never present an invented price as a fact; the user sees the possible gain of smart charging and is invited to enter their real price. The −20% bound is a project assumption, documented in the [calculation model](../calculation-model.md) and to be revisited if better data becomes available. Results and tests for S3 need two values (low and high) when the price is unknown.
