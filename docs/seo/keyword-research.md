# Keyword research (December 2026)

What people in Switzerland type into Google about charging an electric car
when they live in an apartment, and which page of the site answers it. It
guides page titles, descriptions, headings and the FAQ sections. It adds no
page and no fact: every answer on the site stays backed by a source already
cited on the site or in `docs/`.

## Method

- Source: Google autocomplete suggestions with Swiss settings (google.ch,
  German, French and English), collected in December 2026.
- Seed queries around the core question: charging cost, home charger
  (Wallbox / Ladestation / borne), tenant and condominium rights, public
  charging prices.
- No search volumes: autocomplete shows what people ask, not how often. The
  ranking of intentions below is qualitative.
- To review with Google Search Console data (real queries, impressions,
  clicks) in **January 2027**, once the site has a few weeks of traffic on
  www.homecharging.ch.

## Intentions and example queries

### 1. "Is an electric car worth it without a charger at home?"

- lohnt sich ein Elektroauto wenn man nicht zuhause laden kann
- Elektroauto ohne eigene Ladestation / ohne Wallbox
- lohnt sich ein Elektroauto für mich / Rechner
- est-ce rentable une voiture électrique
- is an electric car worth it calculator

Note: the site answers the charging part only (cost of charging without a
home charger), never the total cost of owning a car (purchase, insurance).
Titles and descriptions must not suggest otherwise.

### 2. "Is a charger at home worth it?"

- lohnt sich eine Wallbox zuhause
- Wallbox Mietwohnung (Kosten)
- Wallbox Mieterhöhung
- borne de recharge à domicile prix / comparatif

### 3. "How much does it cost?"

- was kostet Elektroauto laden zuhause / in der Schweiz
- Elektroauto Kosten pro 100 km Schweiz / Rechner
- Elektroauto nur öffentlich laden
- coût recharge voiture électrique à la maison / borne publique
- prix kWh recharge domicile
- EV charging prices Switzerland

### 4. "My rights: who pays?"

- Ladestation Mieter Gesetz / Anspruch
- wer zahlt Ladestation Mieter oder Vermieter
- Mieterverband Ladestation
- Recht auf Laden Schweiz / Vernehmlassung
- Ladestation Tiefgarage Mietwohnung
- Ladestation Stockwerkeigentum
- borne de recharge locataire ou propriétaire
- installation borne locataire
- borne de recharge copropriété obligation

### 5. Not covered (possible future topic, needs sources)

- Elektroauto laden zuhause Steckdose
- recharger sur prise domestique

Charging from a household socket is not part of the calculation model
(`docs/calculation-model.md`). Covering it would need its own sources
(charging power, losses, safety rules) before any text is written.

## Page / keyword mapping

German speakers mostly say "Wallbox"; the site's body text says
"Ladestation". German titles and descriptions use both.

| Page                         | Intentions                   | Main keywords                                                                                                                                                |
| ---------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Home (`/`)                   | 1, 3 (overview), FAQ for 1–4 | de: E-Auto ohne eigene Wallbox, Ladekosten; fr: voiture électrique sans borne, coût de la recharge; en: EV charging cost, rented apartment                   |
| Calculator (`/simulator`)    | 1, 2, 3                      | de: Ladekosten-Rechner, Elektroauto pro 100 km; fr: calculateur, recharge à la maison ou borne publique; en: EV charging cost calculator Switzerland         |
| My rights (`/my-rights`)     | 4                            | de: Wallbox als Mieter, Ladestation Stockwerkeigentum, Recht auf Laden; fr: borne de recharge locataire, copropriété; en: home EV charger tenant Switzerland |
| Methodology (`/methodology`) | 3 (trust)                    | de: Ladekosten berechnen; fr: calcul du coût de recharge; en: how to calculate EV charging costs                                                             |

The results page (`/results`) is not indexed (`noindex`): its content
depends on the visitor's inputs.

## Out of scope

- Supermarket and other retail charging stations (individual offers).
- Company cars and fleet charging.
- Purchase and installation price of a Wallbox (the site counts a monthly
  surcharge for the equipped space, not the price of the charger).
- Germany and Austria (other tariffs, other law).

## Follow-up

- January 2027: compare these intentions with Search Console queries;
  adjust titles, descriptions and FAQ wording; drop or add questions.
- Intention 5 (household socket) only with checked sources.
