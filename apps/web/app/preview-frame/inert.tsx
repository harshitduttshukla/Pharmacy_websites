"use client";

import { useEffect } from "react";

/** The preview is a picture of a website, not a website: stop every link and form inside the frame. */
export function InertFrame() {
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest("a, button[type='submit'], [data-testid='site-menu-button'], [data-testid='filter-drawer-button']");
      if (el) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const submit = (e: Event) => e.preventDefault();
    document.addEventListener("click", click, true);
    document.addEventListener("submit", submit, true);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("submit", submit, true);
    };
  }, []);
  return null;
}
