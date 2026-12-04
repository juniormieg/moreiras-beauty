"use client";

import { useEffect } from "react";

const REVEAL_ATTRIBUTE = "data-reveal";
const REVEALED_CLASS = "is-revealed";
const READY_CLASS = "reveal-ready";

function getRevealElements() {
  return Array.from(
    document.querySelectorAll<HTMLElement>(`[${REVEAL_ATTRIBUTE}]`),
  );
}

/**
 * Adds a subtle fade-up animation the first time an element marked with
 * `data-reveal` enters the viewport. The hidden state is only enabled after
 * this effect runs, so the page remains readable without JavaScript.
 */
export function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const reveal = (element: Element) => {
      element.classList.add(REVEALED_CLASS);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      getRevealElements().forEach(reveal);
      return;
    }

    // Reveal whatever is already on screen before enabling the hidden state,
    // avoiding a flash for users who load the page mid-scroll.
    for (const element of getRevealElements()) {
      const rect = element.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        reveal(element);
      }
    }

    root.classList.add(READY_CLASS);

    if (typeof IntersectionObserver === "undefined") {
      getRevealElements().forEach(reveal);
      return () => root.classList.remove(READY_CLASS);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const observePending = () => {
      for (const element of getRevealElements()) {
        if (!element.classList.contains(REVEALED_CLASS)) {
          observer.observe(element);
        }
      }
    };

    let frame = 0;
    const scheduleObservation = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        observePending();
      });
    };

    observePending();

    // Pick up elements mounted later, such as the lazily loaded booking form
    // or a portfolio grid that remounts when a filter changes.
    const mutation = new MutationObserver(scheduleObservation);
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }

      observer.disconnect();
      mutation.disconnect();
      root.classList.remove(READY_CLASS);
    };
  }, []);

  return null;
}
