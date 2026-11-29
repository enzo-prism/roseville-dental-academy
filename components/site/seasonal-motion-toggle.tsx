"use client";

import { useEffect, useState } from "react";

import {
  SEASONAL_MOTION_ATTRIBUTE,
  SEASONAL_MOTION_PAUSED,
  SEASONAL_MOTION_STORAGE_KEY,
} from "@/lib/site-seasonal";

/**
 * "Pause holiday animations": the visitor's switch for every looping seasonal
 * animation (twinkling lights, snowfall, the footer's drifting flakes and the
 * mascot's bop), as WCAG 2.2.2 asks for motion that lasts over five seconds.
 * The choice is kept in localStorage and mirrored on
 * <html data-rda-season-motion>, so every toggle on the page stays in sync.
 * Hidden (CSS) under reduced motion or Save-Data, where nothing loops.
 */
export function SeasonalMotionToggle({ className = "" }: { className?: string }) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setPaused(html.getAttribute(SEASONAL_MOTION_ATTRIBUTE) === "paused");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(html, { attributeFilter: [SEASONAL_MOTION_ATTRIBUTE], attributes: true });
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const html = document.documentElement;
    const current = html.getAttribute(SEASONAL_MOTION_ATTRIBUTE);
    if (current !== "full" && current !== "paused") return;
    const next = current === "paused" ? "full" : "paused";
    html.setAttribute(SEASONAL_MOTION_ATTRIBUTE, next);
    try {
      if (next === "paused") window.localStorage.setItem(SEASONAL_MOTION_STORAGE_KEY, SEASONAL_MOTION_PAUSED);
      else window.localStorage.removeItem(SEASONAL_MOTION_STORAGE_KEY);
    } catch {}
  }

  return (
    <button
      aria-label="Pause holiday animations"
      aria-pressed={paused}
      className={`rda-seasonal-motion-toggle ${className}`.trim()}
      data-rda-seasonal="motion-toggle"
      onClick={toggle}
      title={paused ? "Play holiday animations" : "Pause holiday animations"}
      type="button"
    >
      <svg aria-hidden="true" className="rda-motion-toggle-flake" focusable="false" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6">
          <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5" />
          <path d="M9.6 4.2 12 6.4l2.4-2.2M9.6 19.8 12 17.6l2.4 2.2M4.4 10.1l3.2.6-1 3.1M19.6 13.9l-3.2-.6 1-3.1M4.4 13.9l3.2-.6-1-3.1M19.6 10.1l-3.2.6 1 3.1" />
        </g>
      </svg>
      <span aria-hidden="true" className="rda-motion-toggle-badge">
        {paused ? (
          <svg focusable="false" viewBox="0 0 10 10">
            <path d="M3.2 2.2v5.6L7.8 5Z" fill="currentColor" />
          </svg>
        ) : (
          <svg focusable="false" viewBox="0 0 10 10">
            <path d="M3.3 2.4v5.2M6.7 2.4v5.2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
          </svg>
        )}
      </span>
    </button>
  );
}
