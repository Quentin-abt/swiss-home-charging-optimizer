# 0012. CSS-only motion, content visible by default

- **Status:** Accepted (2026-12-04)
- **Context:** The site should feel livelier (sections appearing on scroll, card hover, an animated main figure) without a new dependency, without hurting performance (Lighthouse ≥ 90) and without ever hiding content from users whose browser or settings do not run the animation.
- **Decision:** Use CSS only. Reveal on scroll uses scroll-driven animations (`animation-timeline: view()`), applied only inside `@media (prefers-reduced-motion: no-preference)` and `@supports (animation-timeline: view())`, so the default state is the visible one. Hover effects are CSS transitions. The only script is a small `requestAnimationFrame` count-up of the savings figure, which shows the final value at once with reduced motion and is hidden from screen readers (they read the final sentence).
- **Consequences:** No JavaScript runs for the reveal and no library is added. Browsers without scroll-driven animations (Firefox today) simply show the sections without the effect. Motion is limited to what CSS can express; anything richer would need a new decision.
