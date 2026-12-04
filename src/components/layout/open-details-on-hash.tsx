"use client";

import { useEffect } from "react";

/**
 * Opens the folded section a link points to (e.g. /fr/methodology#donnees):
 * when the hash names an element, every <details> inside it or around it is
 * opened, then the element is scrolled into view. Runs on load and on every
 * hash change. Without JavaScript the heading is still reached; only the
 * details stay folded.
 */
export function OpenDetailsOnHash() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      let opened = false;
      for (const details of target.querySelectorAll("details")) {
        opened ||= !details.open;
        details.open = true;
      }
      for (
        let parent = target.closest("details");
        parent;
        parent = parent.parentElement?.closest("details") ?? null
      ) {
        opened ||= !parent.open;
        parent.open = true;
      }
      // Opening changes the layout: scroll again to the target.
      if (opened) target.scrollIntoView();
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  return null;
}
