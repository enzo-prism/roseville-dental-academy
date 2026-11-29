"use client";

import { useState } from "react";

import { SeasonalHeroSnow } from "@/components/site/seasonal-hero-snow";
import { SeasonalMotionToggle } from "@/components/site/seasonal-motion-toggle";
import { BulbDefs, GarlandBulbs, GraduationOrnament, NewYearSparkles } from "@/components/site/seasonal/christmas-lights";
import { valanceBulbs } from "@/components/site/seasonal/garland-layout";

const VALANCE_SPARKLES: ReadonlyArray<readonly [number, number, number]> = [
  [196, 46, 4],
  [262, 30, 3],
  [386, 34, 3.5],
  [448, 50, 4],
];

/**
 * Hero-wide seasonal layer: snowfall behind the content, the phone valance
 * (an evergreen swag strung with lit bulbs along the hero's top edge, with the
 * graduation ornament hanging from its centre bow; phones only, where the
 * photo card sits below the first screen) and the "Pause holiday animations"
 * control in the hero's top-right corner.
 */
export function SeasonalHeroSky() {
  const [swing, setSwing] = useState(0);
  const [pluck, setPluck] = useState(0);

  return (
    <>
      <SeasonalHeroSnow />
      <div
        aria-hidden="true"
        className="rda-seasonal-valance"
        data-rda-pluck={pluck > 0 ? (pluck % 2 ? "odd" : "even") : undefined}
        data-rda-seasonal="valance"
      >
        <span className="rda-valance-greens" />
        <svg className="rda-valance-lights" focusable="false" viewBox="0 0 640 92">
          <defs>
            <BulbDefs id="rda-valance" />
          </defs>
          <GarlandBulbs bulbs={valanceBulbs} haloRadius={18} id="rda-valance" />
          <NewYearSparkles points={VALANCE_SPARKLES} />
        </svg>
        <span
          className="rda-valance-hit"
          onPointerDown={() => {
            setPluck((value) => value + 1);
            setSwing((value) => value + 1);
          }}
        />
        <span
          className="rda-valance-ornament"
          data-rda-swing={swing > 0 ? (swing % 2 ? "odd" : "even") : undefined}
          onPointerDown={() => setSwing((value) => value + 1)}
        >
          <GraduationOrnament className="rda-garland-ornament-art" id="rda-valance-ornament" />
        </span>
      </div>
      <SeasonalMotionToggle className="rda-seasonal-motion-toggle-hero" />
    </>
  );
}
