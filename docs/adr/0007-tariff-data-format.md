# 0007. Tariff data format and multiple grid operators

- **Status:** Accepted (2026-12-02)
- **Context:** ElCom publishes one tariff per municipality and grid operator; 125 municipalities have 2 to 4 operators, with different prices. The file is committed, bundled in the app and refreshed every year, so it must stay small, faithful to the source and easy to review.
- **Decision:** One JSON file per year: a `meta` block (sources, retrieval date, profile, product, unit, VAT excluded), an `operators` table (ElCom id → name, so names are not repeated) and one line per municipality listing **all** its operators and prices. Prices are stored as published (CHF/kWh excl. VAT); VAT is added when reading ([ADR 0008](0008-all-prices-include-vat.md)). The file is excluded from Prettier to keep the one-line-per-municipality layout.
- **Consequences:** No operator is silently dropped (unlike averaging or keeping the first one): the UI will let users of multi-operator municipalities pick theirs. Yearly diffs are readable line by line. The file (~250 KB, uncompressed) has to be loaded by the browser for the municipality search.
