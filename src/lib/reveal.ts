import type { CSSProperties } from "react";

// Runs in <head> before the first paint. Only with JavaScript and without the "reduce motion" preference,
// it sets data-motion on <html>, which hides every [data-reveal] element (see globals.css), and marks each
// one with data-shown once it scrolls into view. Elements added later, such as the books a search shows or
// the content of a page opened from a link, are picked up by the MutationObserver.
export const revealInitScript = `(function(){var d=document.documentElement;if(!("IntersectionObserver"in window)||!("MutationObserver"in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.setAttribute("data-motion","");var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.setAttribute("data-shown","");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:0.1});function scan(){document.querySelectorAll("[data-reveal]:not([data-shown])").forEach(function(el){io.observe(el)})}function start(){scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start()})();`;

// Waits before an element starts appearing, to stagger elements that enter the screen together.
export function revealDelay(ms: number): CSSProperties {
  return { "--delay": `${ms}ms` } as CSSProperties;
}
