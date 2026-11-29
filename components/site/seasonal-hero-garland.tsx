"use client";

import { useEffect, useRef, useState } from "react";

import { BulbDefs, EveStar, GarlandBulbs, GraduationOrnament, LightPools, NewYearSparkles } from "@/components/site/seasonal/christmas-lights";
import { CARD_GARLAND_HOOK, cardGarlandBulbs } from "@/components/site/seasonal/garland-layout";
import {
  SEASONAL_MOTION_ATTRIBUTE,
  SEASONAL_PHASE_ATTRIBUTE,
  SEASONAL_REVEAL_ATTRIBUTE,
  SEASONAL_THEME_ATTRIBUTE,
  activeSeasonalTheme,
  getSeasonalEveStorageKey,
  getSeasonalRevealStorageKey,
} from "@/lib/site-seasonal";
import { activeSitePromo, isSitePromoActive } from "@/lib/site-promo";

// Lights-on reveal (garland settles, bulbs cascade on, the ornament drops in
// and swings to rest), at most 5 seconds and once per session.
export const GARLAND_REVEAL_MS = 4_400;
// Christmas Eve/Day: the star topper ignites and every bulb chases once.
const EVE_MOMENT_MS = 2_600;
// First visit on desktop: hold the reveal while the promo dialog covers the
// page, then play it; never wait longer than this.
const PROMO_HOLD_MAX_MS = 8_000;
// The dialog opens 1.5 s after load; if it has not opened by now, play anyway.
const PROMO_OPEN_GRACE_MS = 2_600;
const PROMO_OPEN_CLASS = "rda-promo-dialog-open";
const PROMO_PHONE_QUERY = "(max-width: 760px)";

const SPARKLES: ReadonlyArray<readonly [number, number, number]> = [
  [128, -8, 10],
  [318, 30, 8],
  [392, -6, 11],
  [486, 74, 7],
  [552, -10, 9],
  [70, 92, 7],
  [214, 104, 6],
];

type Reveal = "play" | undefined;

function promoMayCoverReveal() {
  try {
    if (window.matchMedia(PROMO_PHONE_QUERY).matches) return false;
    if (!isSitePromoActive(activeSitePromo, Date.now())) return false;
    return window.localStorage.getItem(activeSitePromo.storageKey) !== "dismissed";
  } catch {
    return false;
  }
}

/**
 * The hero's signature piece: an evergreen garland draped across the photo
 * card, strung with lit bulbs that cast faint pools of light on the photo, and
 * the graduation ornament hanging from its bow. Tap the ornament to swing it,
 * tap the garland to pluck the strand. Decorative only: aria-hidden, never
 * focusable, and hidden by CSS unless <html data-rda-season="christmas">.
 */
export function SeasonalHeroGarland() {
  const [reveal, setReveal] = useState<Reveal>();
  const [eveMoment, setEveMoment] = useState(false);
  const [swing, setSwing] = useState(0);
  const [pluck, setPluck] = useState(0);
  const timers = useRef(new Set<number>());
  const root = useRef<HTMLDivElement>(null);
  const plan = useRef<{ eveDue: boolean; revealSeen: boolean } | null>(null);

  function later(callback: () => void, delay: number) {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      callback();
    }, delay);
    timers.current.add(id);
  }

  // The <head> script kept the bulbs dark for the reveal; once the reveal is
  // on screen (or not coming) hand the lights back to the garland.
  useEffect(() => {
    if (reveal === "play") document.documentElement.removeAttribute(SEASONAL_REVEAL_ATTRIBUTE);
  }, [reveal]);

  useEffect(() => {
    const pending = timers.current;
    const html = document.documentElement;
    if (!activeSeasonalTheme || html.getAttribute(SEASONAL_THEME_ATTRIBUTE) !== "christmas") return;
    if (html.getAttribute(SEASONAL_MOTION_ATTRIBUTE) === "still") return;

    // Decided once per mount, so a re-run of this effect (React Strict Mode in
    // development) replays the same plan instead of reading its own marks.
    if (!plan.current) {
      let revealSeen = true;
      try {
        const key = getSeasonalRevealStorageKey(activeSeasonalTheme);
        revealSeen = window.sessionStorage.getItem(key) === "1";
        window.sessionStorage.setItem(key, "1");
      } catch {}

      let eveDue = false;
      if (html.getAttribute(SEASONAL_PHASE_ATTRIBUTE) === "eve") {
        try {
          const key = getSeasonalEveStorageKey(activeSeasonalTheme);
          eveDue = window.sessionStorage.getItem(key) !== "1";
          window.sessionStorage.setItem(key, "1");
        } catch {}
      }
      plan.current = { eveDue, revealSeen };
    }
    const { eveDue, revealSeen } = plan.current;

    function playEve(delay: number) {
      if (!eveDue) return;
      later(() => {
        setEveMoment(true);
        later(() => setEveMoment(false), EVE_MOMENT_MS);
      }, delay);
    }

    let observer: MutationObserver | undefined;
    function play() {
      observer?.disconnect();
      observer = undefined;
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
      setReveal("play");
      later(() => setReveal(undefined), GARLAND_REVEAL_MS);
      playEve(2_000);
    }

    if (revealSeen) {
      document.documentElement.removeAttribute(SEASONAL_REVEAL_ATTRIBUTE);
      playEve(300);
    } else if (promoMayCoverReveal()) {
      // Bulbs wait, unlit, until the promo dialog has come and gone. Set on
      // the element directly (no extra render); "play" replaces it.
      root.current?.setAttribute("data-rda-reveal", "hold");
      let opened = false;
      observer = new MutationObserver(() => {
        const open = document.body.classList.contains(PROMO_OPEN_CLASS);
        if (open) opened = true;
        else if (opened) later(play, 250);
      });
      observer.observe(document.body, { attributeFilter: ["class"], attributes: true });
      later(() => {
        if (!opened) play();
      }, PROMO_OPEN_GRACE_MS);
      later(play, PROMO_HOLD_MAX_MS);
    } else {
      play();
    }

    return () => {
      observer?.disconnect();
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="rda-seasonal-garland"
      data-rda-eve-moment={eveMoment ? "true" : undefined}
      // Alternates per tap so the animation replays on every tap.
      data-rda-pluck={pluck > 0 ? (pluck % 2 ? "odd" : "even") : undefined}
      data-rda-reveal={reveal}
      data-rda-seasonal="garland"
      ref={root}
    >
      <svg className="rda-garland-pools" focusable="false" preserveAspectRatio="none" viewBox="0 -20 600 300">
        <defs>
          <clipPath id="rda-card-pool-clip">
            <rect height="290" rx="34" width="566" x="17" y="10" />
          </clipPath>
        </defs>
        <g clipPath="url(#rda-card-pool-clip)">
          <LightPools bulbs={cardGarlandBulbs} drop={34} id="rda-card" radius={58} />
        </g>
      </svg>
      <div className="rda-garland-swag">
        <span className="rda-garland-greens" />
        <svg className="rda-garland-lights" focusable="false" preserveAspectRatio="none" viewBox="0 -20 600 150">
          <defs>
            <BulbDefs id="rda-card" />
          </defs>
          <GarlandBulbs bulbs={cardGarlandBulbs} haloRadius={17} id="rda-card" scale={1.75} />
          <NewYearSparkles points={SPARKLES} />
          <g transform={`translate(${CARD_GARLAND_HOOK.x} ${CARD_GARLAND_HOOK.y - 13})`}>
            <EveStar id="rda-card" />
          </g>
        </svg>
        <span
          className="rda-garland-hit"
          onPointerDown={() => {
            setPluck((value) => value + 1);
            setSwing((value) => value + 1);
          }}
        />
      </div>
      <span
        className="rda-garland-ornament"
        data-rda-swing={swing > 0 ? (swing % 2 ? "odd" : "even") : undefined}
        onPointerDown={() => setSwing((value) => value + 1)}
      >
        <GraduationOrnament className="rda-garland-ornament-art" id="rda-card-ornament" />
      </span>
    </div>
  );
}
