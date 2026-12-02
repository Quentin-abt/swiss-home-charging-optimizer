# 0005. Charging losses by charging type

- **Status:** Accepted (2026-12-02)
- **Context:** The car displays consumption on the battery side, but the user pays for the energy measured at the meter, which includes charging losses. These losses differ between AC and DC charging: with AC, the AC→DC conversion happens in the car, after the meter; with DC, it happens in the charging station, before the meter, and is paid by the operator.
- **Decision:** Use one efficiency per charging type, applied per location: `η = 0.89` for AC (home, work, public AC) and `η = 0.95` for DC. The billed energy is `E × s_i / η_i` (see [calculation model](../calculation-model.md)). Sources: TCS measurements on 26 vehicles (Dec 2025): ~7% AC→DC conversion + ~4% battery; the DC value is derived from the same breakdown and is consistent with ADAC in-vehicle DC losses of 1–10%.
- **Consequences:** Costs are not underestimated by ignoring losses, and moving charging from public DC to home AC correctly includes the higher AC losses. Two editable constants instead of one; per-vehicle or per-charger losses are not modelled.
