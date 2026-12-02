# scripts/

Scripts that fetch public data and write normalised files into
[`data/`](../data/README.md). They run manually (they need the network), and
their output is committed. CI never runs them: it uses the committed files.

Scripts are plain TypeScript run directly by Node 24 (native type stripping),
without extra dependencies.

## `fetch-elcom-tariffs.ts`: electricity tariffs per municipality

```bash
pnpm data:tariffs
```

It queries the LINDAS SPARQL endpoint for ElCom tariffs and the FSO register
of municipalities, joins them on the municipality id, keeps every grid operator
of each municipality, and writes `data/tariffs-<YEAR>.json`.

It stops with a clear error if:

- fewer than 2,000 municipalities are found;
- a price is outside 0.10–0.80 CHF/kWh (excl. VAT);
- the national median (unweighted, over all municipality/operator prices)
  is more than 0.5 Rp/kWh away from the official median;
- an ElCom municipality is not valid in the FSO register (e.g. a merger).

It also prints a plausibility check (CKW price in Emmen compared with CKW's
announced price), the observations skipped without a price, and the
municipalities without a tariff.

**Behind an HTTPS proxy**, Node's `fetch` needs `NODE_USE_ENV_PROXY=1`:

```bash
NODE_USE_ENV_PROXY=1 pnpm data:tariffs
```

### Yearly update (tariffs are published each September)

1. In `fetch-elcom-tariffs.ts`, update the configuration block: `YEAR`,
   `OFFICIAL_MEDIAN_RP` (from the ElCom/Confederation press release, with its
   link) and, if relevant, `CKW_CHECK`.
2. Run `pnpm data:tariffs` and read the summary. If a check fails, investigate
   the cause; never loosen a check to make it pass.
3. Update `FALLBACK_HOME_PRICE_EXCL_VAT` in `src/lib/engine/constants.ts`,
   `TARIFFS_YEAR` in `src/lib/data/tariffs.ts`, the data file imported by
   `src/components/simulator/simulator-form.tsx`, and the sources in
   `docs/calculation-model.md` and `data/README.md`.
4. Commit the new file with the summary in the commit message, and review
   the diff (one line per municipality).

## Planned

- **TCS public charging prices:** turn the TCS 2026 price survey into a
  structured file.
