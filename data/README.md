# data/

Static datasets used by the app. They are **generated at build time** by the
scripts in [`scripts/`](../scripts/README.md) and committed as plain files
(e.g. JSON), so the deployed site needs no backend or database.

This folder is empty for now. No value is ever typed in by hand: every file
will be produced by a script from a documented public source.

## Planned datasets

| Dataset                              | Source                                                                                 | Used for                                                         |
| ------------------------------------ | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Electricity tariffs per municipality | [ElCom](https://www.strompreis.elcom.admin.ch/) (Swiss Federal Electricity Commission) | Cost of charging at home (standard and off-peak tariffs)         |
| Public charging prices               | TCS (Touring Club Switzerland), 2026 price survey                                      | Cost of the "current situation" scenario (public charging share) |

## Rules

- Each dataset documents its source, retrieval date and licence in the
  methodology page of the app.
- Files here are outputs: to change them, change and re-run the script, never
  edit them manually.
