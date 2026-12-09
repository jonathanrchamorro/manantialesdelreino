import type { CSSProperties } from "react";

// Runs in <head> before the first paint. Only with JavaScript and without the "reduce motion" preference,
// it sets data-motion on <html>, which hides every [data-reveal] element (see globals.css), and marks each
// one with data-shown once it scrolls into view. Elements added later, such as the books a search shows or
// the content of a page opened from a link, are picked up by the MutationObserver.
export const revealInitScript = `(function () {
  var root = document.documentElement;
  if (!("IntersectionObserver" in window) || !("MutationObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.setAttribute("data-motion", "");

  // An element counts as seen once 10% of it is inside the screen, ignoring the bottom 8%.
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute("data-shown", "");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
  );

  function watchNewElements() {
    document.querySelectorAll("[data-reveal]:not([data-shown])").forEach(function (el) {
      observer.observe(el);
    });
  }

  function start() {
    watchNewElements();
    new MutationObserver(watchNewElements).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();`;

// Waits before an element starts appearing, to stagger elements that enter the screen together.
export function revealDelay(ms: number): CSSProperties {
  return { "--delay": `${ms}ms` } as CSSProperties;
}
