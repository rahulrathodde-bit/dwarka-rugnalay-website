"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Brings `data-reveal` elements in as the visitor scrolls to them. Nothing is hidden until the
 * first scroll, and then only what is still below the screen, so the page is always complete
 * without JavaScript, in print and for visitors who turn animations off.
 */
export function Motion() {
  const path = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    document.getElementById("main")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.removeAttribute("data-out");
          observer.unobserve(target);
        }
      },
      // Everything above the screen counts as seen, for jumps down the page.
      { root: document, rootMargin: "100000px 0px -10% 0px" },
    );
    const start = () => {
      for (const element of document.querySelectorAll("[data-reveal]")) {
        if (element.getBoundingClientRect().top < innerHeight) continue;
        element.setAttribute("data-out", "");
        observer.observe(element);
      }
    };
    addEventListener("scroll", start, { once: true, passive: true });
    return () => {
      removeEventListener("scroll", start);
      observer.disconnect();
      document.querySelectorAll("[data-out]").forEach((element) => element.removeAttribute("data-out"));
    };
  }, [path]);

  return null;
}
