"use client";

import { useEffect } from "react";

/**
 * Adds a subtle reveal-on-scroll to elements marked `data-reveal`.
 * – Content is visible by default; the page only opts in once JS runs (no flash for no-JS users).
 * – Elements added later (client navigation, language switch) are picked up by a MutationObserver,
 *   so nothing can stay hidden.
 * – prefers-reduced-motion disables the effect entirely (see globals.css).
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    const track = (scope: ParentNode) => {
      const vh = window.innerHeight;
      for (const el of Array.from(scope.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)"))) {
        if (el.getBoundingClientRect().top < vh * 0.92) el.classList.add("is-visible");
        else io.observe(el);
      }
    };
    track(document);
    document.documentElement.classList.add("reveal-ready");
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        // React may rewrite a class attribute on re-render; never leave such an element hidden.
        if (m.type === "attributes" && m.target instanceof HTMLElement && m.target.matches("[data-reveal]:not(.is-visible)")) {
          m.target.classList.add("is-visible");
          continue;
        }
        for (const n of Array.from(m.addedNodes)) if (n instanceof HTMLElement) {
          if (n.matches("[data-reveal]") && !n.classList.contains("is-visible")) io.observe(n);
          track(n);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    return () => {
      io.disconnect();
      mo.disconnect();
      document.documentElement.classList.remove("reveal-ready");
    };
  }, []);
  return null;
}
