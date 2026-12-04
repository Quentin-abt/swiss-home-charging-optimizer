# Design

Personality: reliable, independent, clear — a good Swiss public service, not
an advertisement. Airy and warm without being loud: light green surfaces,
round icon badges and a few soft movements give life; the figures stay the
heroes.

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
| Section surface    | `--surface-tint`                                                     | `#eef5f0`                                     | Every other page section (alternating with white)                                           |
| Icon badge         | `--badge`                                                            | `#d9ebdf`                                     | Round background of icons, step numbers, "Example" label, decorative shapes                 |
| Text on accent     | `--on-primary-muted`                                                 | `#d4e7da`                                     | Secondary text on the fir-green call-to-action band                                         |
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

Added on 2026-12-04 with the section surface, icon badges and call-to-action
band (same script):

| Pair                                                   | Ratio                  |
| ------------------------------------------------------ | ---------------------- |
| Text / secondary text on section surface               | 15.95:1 / 6.04:1       |
| Accent text, amber text, error text on section surface | 7.03:1, 6.19:1, 5.93:1 |
| Accent icon on badge / text on badge                   | 6.27:1 / 14.22:1       |
| Amber icon on amber badge                              | 6.32:1                 |
| White / `--on-primary-muted` text on the band          | 7.79:1 / 6.03:1        |
| Accent text on the band's white button                 | 7.79:1                 |
| Focus ring on section surface / white ring on band     | 7.03:1 / 7.79:1        |
| Field border on section surface                        | 3.42:1                 |

The smart-charging bar and the amber range have a similar lightness, so they
are separated by a white line and the range has its own legend; every chart
figure is also in a table for screen readers.

## Layout and components

- Pages are full-width bands (`PageSection`): white and `--surface-tint`
  alternate, with the content in a `Container` (64 rem max).
- Home and My rights end with the fir-green call-to-action band
  (`CallToActionBand`), the only large accent surface.
- Cards: 16 px radius, thin border; clickable or featured cards lift by
  2 px with a soft shadow on hover (`card-lift`).
- Icons: lucide, decorative (`aria-hidden`), in a round `IconBadge`:
  accent on `--badge`, or amber for estimates.
- Long sections fold away in a native `<details>` (`CollapsibleCard`): the
  title, and a one-sentence summary on My rights, stay visible.
  `OpenDetailsOnHash` opens the card a link anchor points to.
- Illustrations are inline SVG with the theme tokens, decorative only.
- Extra classes on a shadcn button go through `cn(buttonVariants(...),
"...")`: `buttonVariants({ className })` does not resolve conflicting
  Tailwind classes.

## Typography

One family, **Source Sans 3**, loaded with `next/font` (downloaded at build
time, served from our domain: no request to Google from the browser).
All amounts use tabular figures (`tabular-nums`) so digits line up. Long
texts (My rights, methodology) are limited to about 68 characters per line
with a generous line height.

## Motion

Short and quiet, in CSS only (no animation library), see
[ADR 0012](adr/0012-css-only-motion.md):

- Sections fade and rise slightly when they enter the screen (`.reveal`,
  scroll-driven animation). Content is visible by default: where the
  browser does not support it, or with reduced motion, nothing is hidden.
- Cards lift on hover (180 ms); the wallbox bolt of the home illustration
  pulses slowly.
- The savings figure of the results counts up in 0.8 s; screen readers
  only get the final sentence.
- `prefers-reduced-motion: reduce` turns all of it off.

## Focus and interaction

One visible keyboard focus style everywhere: a 3 px accent outline, offset
by 2 px. Choice buttons and main buttons are at least 44 px high on mobile. A
selected choice has the accent border doubled by a ring and the accent tint.

## Performance notes

The results page loads Recharts (the heaviest library) only when the chart
enters the screen, in a fixed-height box, and reserves the screen height
while results are computed, so nothing shifts (layout shift 0).
