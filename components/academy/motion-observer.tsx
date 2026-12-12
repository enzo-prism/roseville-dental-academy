"use client";

import { useEffect } from "react";

const REVEAL_SELECTOR = "[data-reveal]:not([data-revealed])";
const COUNT_SELECTOR = "[data-count-to]:not([data-counted])";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function formatCount(value: number, decimals: number) {
  return value.toLocaleString("en-US", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  });
}

function runCount(element: HTMLElement) {
  element.dataset.counted = "true";
  const target = Number(element.dataset.countTo);
  const decimals = Number(element.dataset.countDecimals ?? 0);

  if (!Number.isFinite(target) || prefersReducedMotion()) {
    return;
  }

  const duration = 1400;
  const start = performance.now();

  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    // easeOutExpo keeps the last digits from crawling.
    const eased = progress === 1 ? 1 : 1 - 2 ** (-10 * progress);
    element.textContent = formatCount(target * eased, decimals);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = formatCount(target, decimals);
    }
  };

  element.textContent = formatCount(0, decimals);
  requestAnimationFrame(tick);
}

/**
 * One document-level observer for scroll reveals (`data-reveal`) and number
 * count-ups (`data-count-to`). Content is fully visible without JavaScript:
 * motion styles only apply once `html.rda-motion` is set here, and anything
 * already on screen is marked revealed first so nothing flashes.
 */
export function MotionObserver() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("rda-enhanced");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = motion.matches;

    const reveal = (element: Element) => {
      if (element instanceof HTMLElement) {
        element.dataset.revealed = "true";
        element.querySelectorAll<HTMLElement>(COUNT_SELECTOR).forEach(runCount);
        if (element.matches(COUNT_SELECTOR)) {
          runCount(element);
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px 40px 0px", threshold: 0 },
    );

    const scan = () => {
      document.querySelectorAll(`${REVEAL_SELECTOR}, ${COUNT_SELECTOR}`).forEach((element) => {
        if (element.hasAttribute("data-revealed") && !element.matches(COUNT_SELECTOR)) {
          return;
        }

        if (motion.matches) {
          (element as HTMLElement).dataset.revealed = "true";
          (element as HTMLElement).dataset.counted = "true";
          return;
        }

        observer.observe(element);
      });
    };

    if (!reduced) {
      // Anything already in view is revealed before motion styles apply.
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((element) => {
        if (element.getBoundingClientRect().top < window.innerHeight * 0.92) {
          element.dataset.revealed = "instant";
        }
      });
      root.classList.add("rda-motion");
    }

    // Marquees only run near the viewport; an endless animation keeps its wide
    // track layer alive in GPU memory even after it scrolls off screen.
    const marquees = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute("data-marquee-active", entry.isIntersecting);
        }
      },
      { rootMargin: "200px 0px" },
    );
    const observeMarquees = () => {
      if (motion.matches) return;
      // Observing an element twice is a no-op.
      document.querySelectorAll(".ac-marquee").forEach((element) => marquees.observe(element));
    };

    const syncMotion = () => {
      root.classList.toggle("rda-motion", !motion.matches);
      if (motion.matches) {
        marquees.disconnect();
        document.querySelectorAll("[data-marquee-active]").forEach(node => node.removeAttribute("data-marquee-active"));
        document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach(node => { node.dataset.revealed = "instant"; });
      } else {
        observeMarquees();
      }
    };
    motion.addEventListener("change", syncMotion);
    scan();
    observeMarquees();
    const mutations = new MutationObserver(() => {
      scan();
      observeMarquees();
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      marquees.disconnect();
      mutations.disconnect();
      motion.removeEventListener("change", syncMotion);
      root.classList.remove("rda-motion", "rda-enhanced");
    };
  }, []);

  return null;
}
