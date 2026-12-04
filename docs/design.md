# Design

Personality: reliable, independent, clear — a good Swiss public service, not
an advertisement. Sober and airy; the figures are the heroes.

## Colors

Tokens live in `src/app/globals.css` (shadcn theme). Light mode only
([ADR 0010](adr/0010-light-mode-only.md)).

| Role               | Token                                                                | Value                                         | Used for                                                                                    |
| ------------------ | -------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Background         | `--background`                                                       | `#ffffff`                                     | Page                                                                                        |
| Surface            | `--muted`                                                            | `#f4f6f4`                                     | Footer, info boxes, table header                                                            |
| Text               | `--foreground`                                                       | `#15191d`                                     | All body text                                                                               |
| Secondary text     | `--muted-foreground`                                                 | `#555d65`                                     | Help texts, descriptions                                                                    |
| Accent (fir green) | `--primary`                                                          | `#1f5d3f`                                     | Main buttons, savings, the "home charger" scenario, focus ring                              |
| Accent tint        | `--accent`                                                           | `#e8f2ec`                                     | Hover, selected option, highlighted card                                                    |
| Estimate (amber)   | `--estimate-*`                                                       | `#8a4a00` on `#fff5dc`                        | **Only** estimates and ranges (smart charging, fallback price)                              |
| Error (red)        | `--destructive`                                                      | `#b42318`                                     | **Only** errors                                                                             |
| Field border       | `--input`                                                            | `#7c848c`                                     | Form fields (3:1 for interface components)                                                  |
| Chart              | `--chart-today` / `--chart-home` / `--chart-smart` / `--chart-range` | `#7c848c` / `#1f5d3f` / `#5f9c7b` / `#c9840f` | Today (grey), home charger (accent), smart charging (light accent), estimated range (amber) |

Rules: one accent only; amber never decorates, it always means "estimate";
red never decorates, it always means "error".

## Contrast (WCAG AA)

Text needs 4.5:1, interface components and chart marks 3:1. Checked with a
contrast script (WCAG relative luminance) on 2026-12-03:

| Pair                                           | Ratio                          |
| ---------------------------------------------- | ------------------------------ |
| Text on background / on surface                | 17.67:1 / 16.27:1              |
| Secondary text on background / on surface      | 6.69:1 / 6.16:1                |
| Button text on accent                          | 7.79:1                         |
| Accent text on background / on accent tint     | 7.79:1 / 6.80:1                |
| Error text on background                       | 6.57:1                         |
| Amber text on amber background / on background | 6.32:1 / 6.86:1                |
| Focus ring, field border on background         | 7.79:1, 3.79:1                 |
| Chart: today, home, smart, range on background | 3.79:1, 7.79:1, 3.22:1, 3.09:1 |

The smart-charging bar and the amber range have a similar lightness, so they
are separated by a white line and the range has its own legend; every chart
figure is also in a table for screen readers.

## Typography

One family, **Source Sans 3**, loaded with `next/font` (downloaded at build
time, served from our domain: no request to Google from the browser).
All amounts use tabular figures (`tabular-nums`) so digits line up. Long
texts (My rights, methodology) are limited to about 68 characters per line
with a generous line height.

## Focus and interaction

One visible keyboard focus style everywhere: a 3 px accent outline, offset
by 2 px. Choice buttons and main buttons are at least 44 px high on mobile.

## Performance notes

The results page loads Recharts (the heaviest library) only when the chart
enters the screen, in a fixed-height box, and reserves the screen height
while results are computed, so nothing shifts (layout shift 0).
