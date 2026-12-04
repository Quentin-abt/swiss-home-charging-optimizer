/**
 * Home page illustration: an apartment building, its car park and an
 * electric car charging at a wallbox, in a flat style with the theme colors.
 * Decorative only (aria-hidden): the page text says everything.
 * The lightning bolt pulses gently (CSS), except with reduced motion.
 */
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 400"
      aria-hidden
      focusable="false"
      className={className}
    >
      {/* Decorative shapes behind the scene (very light green). */}
      <circle cx="330" cy="150" r="140" fill="var(--surface-tint)" />
      <circle cx="90" cy="300" r="70" fill="var(--badge)" opacity="0.7" />
      <path
        d="M20 372 C 140 330, 300 400, 460 352"
        fill="none"
        stroke="var(--badge)"
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* Apartment building. */}
      <rect x="196" y="64" width="176" height="252" rx="10" fill="#ffffff" />
      <rect
        x="196"
        y="64"
        width="176"
        height="252"
        rx="10"
        fill="none"
        stroke="var(--foreground)"
        strokeWidth="4"
      />
      <rect
        x="196"
        y="64"
        width="176"
        height="30"
        rx="10"
        fill="var(--primary)"
      />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={218 + col * 52}
            y={112 + row * 46}
            width="32"
            height="28"
            rx="4"
            fill={
              (row + col) % 3 === 0 ? "var(--badge)" : "var(--surface-tint)"
            }
            stroke="var(--foreground)"
            strokeWidth="2.5"
          />
        )),
      )}
      <rect
        x="266"
        y="276"
        width="36"
        height="40"
        rx="4"
        fill="var(--chart-smart)"
        stroke="var(--foreground)"
        strokeWidth="2.5"
      />

      {/* Ground and parking space. */}
      <rect
        x="40"
        y="316"
        width="400"
        height="8"
        rx="4"
        fill="var(--foreground)"
      />
      <path
        d="M70 324 v-4 M178 324 v-4"
        stroke="var(--foreground)"
        strokeWidth="3"
      />

      {/* Wallbox on its post. */}
      <rect
        x="168"
        y="236"
        width="10"
        height="80"
        rx="3"
        fill="var(--foreground)"
      />
      <rect
        x="150"
        y="196"
        width="46"
        height="60"
        rx="10"
        fill="var(--primary)"
        stroke="var(--foreground)"
        strokeWidth="3"
      />
      <path
        className="hero-bolt"
        d="M176 206 l-12 20 h10 l-6 18 l16 -24 h-10 l6 -14 z"
        fill="#ffffff"
      />

      {/* Charging cable. */}
      <path
        d="M162 256 C 150 290, 130 282, 126 270"
        fill="none"
        stroke="var(--foreground)"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Electric car. */}
      <path
        d="M44 300 v-20 c0-10 6-16 16-18 l18-26 c4-6 10-9 17-9 h44 c8 0 14 4 18 10 l14 24 c10 2 16 8 16 18 v21 z"
        fill="var(--chart-smart)"
        stroke="var(--foreground)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M86 236 h28 v26 h-44 z M122 236 h18 c4 0 7 2 9 5 l12 21 h-39 z"
        fill="#ffffff"
        stroke="var(--foreground)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="82" cy="302" r="16" fill="var(--foreground)" />
      <circle cx="82" cy="302" r="6" fill="#ffffff" />
      <circle cx="164" cy="302" r="16" fill="var(--foreground)" />
      <circle cx="164" cy="302" r="6" fill="#ffffff" />
      <circle cx="126" cy="270" r="6" fill="var(--primary)" />
    </svg>
  );
}
