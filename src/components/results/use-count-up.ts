"use client";

import { useEffect, useState } from "react";

/**
 * Counts from 0 up to `target` in `durationMs` (ease-out), for the main
 * figure of the results. Returns the value to display: intermediate values
 * are rounded with `round`, and the last frame is exactly `target`. With
 * reduced motion, `target` is shown at once. Display only: screen readers
 * get the final value from a separate text.
 */
export function useCountUp(
  target: number,
  round: (value: number) => number,
  durationMs = 800,
): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const progress = reduced ? 1 : Math.min((now - start) / durationMs, 1);
      const eased = 1 - (1 - progress) ** 3;
      setValue(progress < 1 ? round(target * eased) : target);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, round, durationMs]);

  return value;
}
