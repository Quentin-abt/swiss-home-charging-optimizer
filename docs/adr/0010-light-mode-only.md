# 0010. Light mode only for the MVP

- **Status:** Accepted (2026-12-03)
- **Context:** The design uses one fir-green accent, amber only for estimates and red only for errors, all checked for WCAG AA contrast (text ≥ 4.5:1, graphics ≥ 3:1). A dark theme would need a second palette, checked and tested the same way, before the 31 December 2026 launch.
- **Decision:** Ship a single light theme. The tokens live in `src/app/globals.css`; the shadcn dark tokens are removed, and the `dark:` variant is bound to a `.dark` class that is never set, so the OS dark setting cannot partly restyle components.
- **Consequences:** One palette to maintain and verify. Users with a dark OS theme see the light site. A dark theme can be added later by defining the same tokens under `.dark` and re-checking every contrast ratio.
