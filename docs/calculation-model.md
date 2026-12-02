# Calculation model

> Status: specification of the V1 calculation engine, implemented in
> `src/lib/engine` (`calculate.ts`; default values in `constants.ts`). This
> document is the reference: the engine and its tests must follow it. The
> public methodology page (`/fr/methodology`) explains it in plain French;
> its figures and its worked example (case A) are read from the code.

## Purpose

Answer the core question of the app: _"I live in an apartment in Switzerland:
how much does charging my EV really cost me, and which option saves me the
most?"_

The model estimates the annual charging cost of three scenarios (see
[Scenarios](#scenarios)) and expresses each one in CHF/year and CHF/100 km. It
also tells the user how much they save compared with their current situation,
and the highest monthly surcharge for which a home charger still pays off.

## Notation

| Symbol | Meaning                                                                               | Unit       |
| ------ | ------------------------------------------------------------------------------------- | ---------- |
| `D`    | Distance driven per year                                                              | km/year    |
| `C`    | Vehicle consumption as displayed by the car (battery side)                            | kWh/100 km |
| `i`    | Charging location: home, work, public AC, public DC                                   | –          |
| `s_i`  | Share of charging at location `i`; `Σ s_i = 1`                                        | –          |
| `p_i`  | Price per kWh at location `i`                                                         | CHF/kWh    |
| `η_i`  | Charging efficiency at location `i`: 0.89 for AC (home, work, public AC), 0.95 for DC | –          |
| `F`    | Monthly surcharge for an equipped parking space                                       | CHF/month  |
| `E`    | Energy needed per year, battery side                                                  | kWh/year   |

## Formulas

```text
(1) E                      = D / 100 × C
(2) Cost_i                 = E × s_i × p_i / η_i
(3) AnnualCost             = Σ Cost_i + 12 × F        (F only in scenarios with a home charger)
(4) CostPer100km           = AnnualCost / (D / 100)
(5) Savings                = AnnualCost(S1) − AnnualCost(scenario)
(6) MaxWorthwhileSurcharge = (AnnualCost(S1) − EnergyCost(S2)) / 12
```

`EnergyCost = Σ Cost_i` is the energy part of formula (3), without the
surcharge. Formula (6) uses it for S2.

Dividing by `η_i` in (2) converts the energy stored in the battery (what the
car displays) into the energy billed at the meter, which includes the charging
losses (see [ADR 0005](adr/0005-charging-losses-by-charging-type.md)).

A positive `Savings` means the scenario is cheaper than the current situation.
If `F` is above `MaxWorthwhileSurcharge`, the home charger costs more than the
current situation.

### Rounding

- The engine computes every value in full precision. There is no
  intermediate rounding: `Savings`, `CostPer100km` and
  `MaxWorthwhileSurcharge` are derived from the unrounded costs.
- Values are rounded only for display, in the UI (`src/lib/format/display.ts`):
  - CHF/year and CHF/month: to the franc (e.g. 1'478 CHF);
  - CHF/100 km: two decimals (e.g. 9,85 CHF/100 km);
  - the main results sentence ("you would save about X CHF per year"): to the
    nearest 10 CHF.
- Numbers follow the Swiss locale of the UI language (`fr-CH` for French):
  apostrophe as thousands separator and comma as decimal separator
  (1'478 CHF, 9,85 CHF/100 km), as defined by current locale data (CLDR 48).
  Older locale data in some browsers uses a narrow space instead, so
  `src/lib/format/display.ts` forces the apostrophe: the same number looks
  the same in every browser.
- Tests compare engine outputs with the reference values with a tolerance of
  0.01 CHF.

Why: rounding only at the end avoids accumulating rounding errors and keeps
the engine free of presentation concerns. Consequence: a displayed `Savings`
can differ slightly from the difference of the two displayed annual costs
(e.g. case A in CHF: 1,477.91 − 773.60 = 704.31, while the engine's savings
are 704.32).

## Scenarios

| ID  | Name                             | Charging shares                                                                                                      | Home price                                                                   | Surcharge `F`  |
| --- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------- |
| S1  | Current situation                | The user's shares                                                                                                    | Standard home price                                                          | No             |
| S2  | Home charger, standard tariff    | Work share unchanged; all public charging (AC and DC) moves to home: `s_home(S2) = s_home + s_publicAC + s_publicDC` | Standard home price                                                          | Yes (`12 × F`) |
| S3  | Home charger with smart charging | Same as S2                                                                                                           | The user's off-peak or dynamic price if known; otherwise a range (see below) | Yes (`12 × F`) |

S3 when the user's off-peak or dynamic price is unknown: the result is a range
computed with two home prices, the standard home price and the standard home
price −20%, and is clearly labelled as an estimate (see
[ADR 0006](adr/0006-smart-charging-shown-as-range.md)).

## Assumptions

Default values. All of them can be edited by the user.

### Prices include VAT

Every price used by the engine includes VAT, because the TCS public charging
prices are consumer prices including VAT: comparing them with a home price
excluding VAT would favour home charging. ElCom publishes home tariffs
excluding VAT; `data/tariffs-2027.json` keeps them as published, and
`src/lib/data/tariffs.ts` adds VAT (`VAT_RATE` = 0.081) when reading them. See
[ADR 0008](adr/0008-all-prices-include-vat.md).

### Fixed costs are not included

ElCom also publishes fixed costs (yearly basic fee). They are left out on
purpose: the model computes the additional cost of charging the car, and the
fixed subscription is paid with or without an electric car. Only the price
per kWh changes with charging.

| Parameter                      | Default value                                                                    | Source                                                                                                                                                                        | Rationale                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| km per year (`D`)              | 15,000                                                                           | TCS reference value (TCS charging-loss study, Dec 2025)                                                                                                                       | Reference mileage used by TCS.                                                                                                                                                                                                                                                                                                                                                        |
| Home price (`p_home`)          | 2027 tariff of the user's municipality and grid operator, profile H4, + 8.1% VAT | ElCom open data (`data/tariffs-2027.json`, prices excl. VAT)                                                                                                                  | Regulated tariff of the local grid operator. A municipality can have several operators: the user picks theirs. ElCom publishes prices excl. VAT; VAT is added when the price is read (`src/lib/data/tariffs.ts`).                                                                                                                                                                     |
| Home price fallback            | 26.5 Rp/kWh excl. VAT × 1.081 = 28.6465 Rp/kWh incl. VAT (0.286465 CHF/kWh)      | [Swiss Confederation press release](https://www.admin.ch/de/newnsb/1miE201yRzoA): 2027 median, profile H4                                                                     | Used when the municipality is not found. Same profile (H4) as the municipality tariff.                                                                                                                                                                                                                                                                                                |
| AC efficiency (`η_AC`)         | 0.89                                                                             | TCS, 26 vehicles measured (Dec 2025)                                                                                                                                          | ~7% AC→DC conversion + ~4% battery losses.                                                                                                                                                                                                                                                                                                                                            |
| DC efficiency (`η_DC`)         | 0.95                                                                             | Derived from the TCS breakdown; consistent with ADAC in-vehicle DC losses of 1–10%                                                                                            | With DC, the AC→DC conversion is paid by the operator and the meter is before the car.                                                                                                                                                                                                                                                                                                |
| Public AC price (`p_publicAC`) | 0.50 CHF/kWh (range 0.40–0.55)                                                   | TCS reference prices 2026                                                                                                                                                     | Reference price for public AC charging.                                                                                                                                                                                                                                                                                                                                               |
| Public DC price (`p_publicDC`) | 0.59 CHF/kWh (up to 0.65)                                                        | TCS reference prices 2026                                                                                                                                                     | Reference price for public DC fast charging.                                                                                                                                                                                                                                                                                                                                          |
| VAT rate                       | 8.1%                                                                             | Swiss standard VAT rate since 1 January 2024 (Federal Tax Administration)                                                                                                     | Applied to ElCom home prices, which are published excl. VAT (see [Prices include VAT](#prices-include-vat)).                                                                                                                                                                                                                                                                          |
| Work price (`p_work`)          | 0 CHF/kWh                                                                        | Project decision                                                                                                                                                              | Default; the user can enter their employer's price.                                                                                                                                                                                                                                                                                                                                   |
| Surcharge (`F`)                | 0 CHF/month                                                                      | Project decision                                                                                                                                                              | Default; the user enters the surcharge asked by their landlord or condo association.                                                                                                                                                                                                                                                                                                  |
| Smart-charging reduction       | −20% vs standard home price (S3 lower bound)                                     | [SRF on EKZ dynamic tariffs](https://www.srf.ch/news/schweiz/dynamische-stromtarife-ekz-bieten-dynamische-tarife-an-viele-andere-firmen-noch-nicht)                           | Order of magnitude announced for EKZ dynamic tariffs: savings of up to about one fifth when charging in the right time slots. An announced maximum, not a measured value. Only used when the user's price is unknown; shown as an estimate.                                                                                                                                           |
| Consumption (`C`)              | 17 kWh/100 km                                                                    | [ADAC tests 2026](https://www.adac.de/rund-ums-fahrzeug/elektromobilitaet/elektroauto/stromverbrauch-elektroautos-adac-test/): 13.4 to 29.7 kWh/100 km depending on the model | Defined as the consumption shown by the on-board computer (battery side, without charging losses). There is no official Swiss average in kWh: the SFOE publishes it in petrol equivalent ([source](https://www.admin.ch/de/newnsb/Fr7Zcz8GPtKzQ6snXZAXU)). 17 kWh/100 km is consistent with the ADAC range. A starting value: the user should replace it with their own car's figure. |

### Charging shares from simple answers

The simulator first asks two simple questions instead of four percentages.
Their answers are converted into the current shares `s_i` (scenario S1) by
`src/lib/form/charging-shares.ts`. This mapping is a modelling assumption:

| Question                        | Answer                    | Effect on the shares                             |
| ------------------------------- | ------------------------- | ------------------------------------------------ |
| "Do you charge at work?"        | Never / Sometimes / Often | `s_work` = 0% / 30% / 60%                        |
| "In public, you rather charge…" | Slow (AC)                 | the rest (`1 − s_work`) goes to public AC        |
|                                 | Fast (DC)                 | the rest goes to public DC                       |
|                                 | Both                      | the rest is split 50/50 between public AC and DC |

`s_home` is 0 in this mode: the question describes the situation today,
without a home charger. Users who already charge at home (e.g. on a regular
socket) or know their split can enter the four percentages directly
("precise split"); they must add up to 100%.

## Known limitations

- Long-trip fast charging is not separated from daily charging in V1.
- ElCom open data has no high/low (day/night) tariff data per municipality,
  and tariff structures differ by utility (e.g. CKW removed day/night tariffs
  in 2025). This is why S3 uses the user's price or a range.
- Charger purchase and installation costs are not modelled; tenants usually
  pay a monthly surcharge (`F`) instead.

## Reference test cases

These cases will be the first unit tests of the engine. The home price
0.27 CHF/kWh is an example value (including VAT) used for testing only. Expected values were
computed in full precision and then rounded to 0.01 CHF; engine outputs must
match them within a tolerance of 0.01 CHF (see [Rounding](#rounding)).

### Common inputs (all cases)

| Parameter                 | Value        |
| ------------------------- | ------------ |
| `p_home`                  | 0.27 CHF/kWh |
| `p_work`                  | 0 CHF/kWh    |
| `p_publicAC`              | 0.50 CHF/kWh |
| `p_publicDC`              | 0.59 CHF/kWh |
| `η` home, work, public AC | 0.89         |
| `η` public DC             | 0.95         |

### Case A — tenant, public charging only

| Input       | Value                                          |
| ----------- | ---------------------------------------------- |
| `D`         | 15,000 km                                      |
| `C`         | 17 kWh/100 km                                  |
| Shares (S1) | home 0, work 0, public AC 0.70, public DC 0.30 |
| Shares (S2) | home 1.00, work 0, public AC 0, public DC 0    |
| `F`         | 0 CHF/month                                    |

| Expected output          | Value             |
| ------------------------ | ----------------- |
| `E`                      | 2,550 kWh/year    |
| `AnnualCost(S1)`         | 1,477.91 CHF/year |
| `CostPer100km(S1)`       | 9.85 CHF/100 km   |
| `EnergyCost(S2)`         | 773.60 CHF/year   |
| `AnnualCost(S2)`         | 773.60 CHF/year   |
| `CostPer100km(S2)`       | 5.16 CHF/100 km   |
| `Savings(S2)`            | 704.32 CHF/year   |
| `MaxWorthwhileSurcharge` | 58.69 CHF/month   |

### Case B — tenant, mostly at work

| Input       | Value                                             |
| ----------- | ------------------------------------------------- |
| `D`         | 12,000 km                                         |
| `C`         | 17 kWh/100 km                                     |
| Shares (S1) | home 0, work 0.60, public AC 0.30, public DC 0.10 |
| Shares (S2) | home 0.40, work 0.60, public AC 0, public DC 0    |
| `F`         | 0 CHF/month                                       |

| Expected output          | Value           |
| ------------------------ | --------------- |
| `E`                      | 2,040 kWh/year  |
| `AnnualCost(S1)`         | 470.51 CHF/year |
| `CostPer100km(S1)`       | 3.92 CHF/100 km |
| `EnergyCost(S2)`         | 247.55 CHF/year |
| `AnnualCost(S2)`         | 247.55 CHF/year |
| `CostPer100km(S2)`       | 2.06 CHF/100 km |
| `Savings(S2)`            | 222.96 CHF/year |
| `MaxWorthwhileSurcharge` | 18.58 CHF/month |

### Case C — charger not worth it

Same inputs as case A, except `F` = 80 CHF/month.

| Expected output          | Value             |
| ------------------------ | ----------------- |
| `E`                      | 2,550 kWh/year    |
| `AnnualCost(S1)`         | 1,477.91 CHF/year |
| `CostPer100km(S1)`       | 9.85 CHF/100 km   |
| `EnergyCost(S2)`         | 773.60 CHF/year   |
| `AnnualCost(S2)`         | 1,733.60 CHF/year |
| `CostPer100km(S2)`       | 11.56 CHF/100 km  |
| `Savings(S2)`            | −255.68 CHF/year  |
| `MaxWorthwhileSurcharge` | 58.69 CHF/month   |

`F` (80) is above `MaxWorthwhileSurcharge` (58.69), so the negative savings are
expected.

### Case A-S3 — smart charging, price unknown (range)

Same inputs as case A (`F` = 0 CHF/month, standard home price 0.27 CHF/kWh),
no `smartChargingPrice`. S3 is a range: `min` uses the standard home price
−20%, `max` uses the standard home price.

| Expected output    | Min             | Max             |
| ------------------ | --------------- | --------------- |
| `AnnualCost(S3)`   | 618.88 CHF/year | 773.60 CHF/year |
| `CostPer100km(S3)` | 4.13 CHF/100 km | 5.16 CHF/100 km |
| `Savings(S3)`      | 704.32 CHF/year | 859.04 CHF/year |

The lowest cost gives the highest savings: savings `max` (859.04) corresponds
to cost `min` (618.88).

### Case A-S3 — smart charging, price known

Same inputs as case A (`F` = 0 CHF/month), with `smartChargingPrice` =
0.20 CHF/kWh. S3 is a single value.

| Expected output    | Value           |
| ------------------ | --------------- |
| `AnnualCost(S3)`   | 573.03 CHF/year |
| `CostPer100km(S3)` | 3.82 CHF/100 km |
| `Savings(S3)`      | 904.88 CHF/year |

The expected values of both S3 cases were computed independently of the
engine code by the project owner.
