# 0008. All prices used by the engine include VAT

- **Status:** Accepted (2026-12-02)
- **Context:** The model compares home charging with public charging. TCS public charging prices are consumer prices including VAT, while ElCom publishes home electricity tariffs (and the official 26.5 Rp/kWh median) excluding VAT. Mixing both would make home charging look about 8% cheaper than it is.
- **Decision:** Every price passed to the engine includes VAT (Swiss standard rate 8.1% since 2024, `VAT_RATE`). `data/tariffs-<year>.json` keeps ElCom prices as published (excl. VAT, stated in its metadata); `src/lib/data/tariffs.ts` adds VAT when reading them. `FALLBACK_HOME_PRICE` is 26.5 Rp/kWh × 1.081. The engine itself is unchanged.
- **Consequences:** Home and public prices are compared on the same basis, and results match what users actually pay. The data file stays identical to the source, which keeps it easy to check. If the VAT rate changes, only `VAT_RATE` needs updating; a price entered by the user must be the price including VAT.
