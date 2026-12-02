# scripts/

Build-time scripts that fetch public data and write normalised files into
[`data/`](../data/README.md). None exist yet.

## Planned scripts

- **ElCom tariffs**: download electricity tariffs per municipality and keep
  only the fields the calculation engine needs.
- **TCS public charging prices**: turn the TCS 2026 price survey into a
  structured file.

## Principles

- Plain TypeScript run with Node, no extra service.
- Deterministic: same input, same output, so diffs in `data/` are reviewable.
- Each script prints its source URL and retrieval date, which are then cited
  on the methodology page.
- Scripts run manually or at build time; the app itself never calls external
  APIs at runtime.
