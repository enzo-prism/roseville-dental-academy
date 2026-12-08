import type { CSSProperties } from "react";

import type { GarlandBulb, GarlandBulbColor } from "@/components/site/seasonal/garland-layout";

// Lit C7 bulbs and the graduation ornament for the premium Christmas layer.
// One light direction everywhere: a warm key light from the upper left, plus
// the bulbs themselves. Each bulb has a coloured glass body, a hot filament
// core, a specular glint and a pre-rendered additive halo (a radial gradient,
// never a live blur), so glowing costs nothing to animate (opacity only).

const BULB_GLASS: Record<GarlandBulbColor, readonly [string, string, string]> = {
  berry: ["#FFB3B3", "#E0444E", "#9B1F2B"],
  gold: ["#FFF1C2", "#F6C453", "#C98A1C"],
  sky: ["#E2F4FF", "#7CC4F0", "#2B7FB8"],
  warm: ["#FFFBEA", "#FFE6A8", "#D7A64A"],
};

const BULB_HALO: Record<GarlandBulbColor, string> = {
  berry: "#FF5A63",
  gold: "#FFC857",
  sky: "#8ED3FF",
  warm: "#FFE9B0",
};

const COLORS = Object.keys(BULB_GLASS) as GarlandBulbColor[];

// Bulb hanging from (0 0), pointing down: 6 wide, 12.4 long.
const BULB_SHAPE = "M0 2.2C2.9 3 3.4 6.6 2 9.6C1.3 11.1 .6 11.9 0 12.4C-.6 11.9 -1.3 11.1 -2 9.6C-3.4 6.6 -2.9 3 0 2.2Z";

/** Gradients for every bulb colour, namespaced by `id` (one set per inline SVG). */
export function BulbDefs({ id }: { id: string }) {
  return (
    <>
      <path d={BULB_SHAPE} id={`${id}-bulb`} />
      {COLORS.map((color) => (
        <radialGradient cx=".38" cy=".3" id={`${id}-glass-${color}`} key={`glass-${color}`} r=".8">
          <stop offset="0" stopColor={BULB_GLASS[color][0]} />
          <stop offset=".45" stopColor={BULB_GLASS[color][1]} />
          <stop offset="1" stopColor={BULB_GLASS[color][2]} />
        </radialGradient>
      ))}
      {COLORS.map((color) => (
        <radialGradient id={`${id}-halo-${color}`} key={`halo-${color}`}>
          <stop offset="0" stopColor="#FFF8E1" stopOpacity=".95" />
          <stop offset=".2" stopColor={BULB_HALO[color]} stopOpacity=".6" />
          <stop offset=".55" stopColor={BULB_HALO[color]} stopOpacity=".18" />
          <stop offset="1" stopColor={BULB_HALO[color]} stopOpacity="0" />
        </radialGradient>
      ))}
    </>
  );
}

/**
 * A string of bulbs. CSS drives the light: `.rda-bulb-halo` and
 * `.rda-bulb-core` follow the daypart glow, `.rda-bulb-off` darkens the glass
 * until the lights come on, and `--rda-bulb` staggers twinkles and chases.
 */
export function GarlandBulbs({
  bulbs,
  haloRadius = 20,
  id,
  scale = 1,
}: {
  bulbs: readonly GarlandBulb[];
  haloRadius?: number;
  id: string;
  scale?: number;
}) {
  return (
    <g className="rda-bulbs">
      {bulbs.map((bulb, index) => (
        <g
          className="rda-bulb"
          key={`${bulb.x}-${bulb.y}`}
          style={{ "--rda-bulb": index } as CSSProperties}
          transform={`translate(${bulb.x} ${bulb.y}) rotate(${bulb.rotate}) scale(${scale})`}
        >
          <circle className="rda-bulb-halo" cy="7.6" fill={`url(#${id}-halo-${bulb.color})`} r={haloRadius} />
          <rect fill="#24302A" height="3.4" rx=".7" width="3.2" x="-1.6" y="-.6" />
          <use fill={`url(#${id}-glass-${bulb.color})`} href={`#${id}-bulb`} />
          <use className="rda-bulb-off" fill="#1D2620" href={`#${id}-bulb`} />
          <ellipse className="rda-bulb-core" cy="7.6" fill="#FFFDF2" rx="1.15" ry="2.3" />
          <ellipse cx="-1.05" cy="5" fill="#FFFFFF" opacity=".9" rx=".55" ry="1.3" />
        </g>
      ))}
    </g>
  );
}

/** Faint pools of coloured light the bulbs cast on the photo below them. */
export function LightPools({ bulbs, id, radius = 46, drop = 22 }: { bulbs: readonly GarlandBulb[]; drop?: number; id: string; radius?: number }) {
  return (
    <>
      <defs>
        {COLORS.map((color) => (
          <radialGradient id={`${id}-pool-${color}`} key={color}>
            <stop offset="0" stopColor={BULB_HALO[color]} stopOpacity=".85" />
            <stop offset=".45" stopColor={BULB_HALO[color]} stopOpacity=".28" />
            <stop offset="1" stopColor={BULB_HALO[color]} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {bulbs.map((bulb) => (
        <ellipse
          cx={bulb.x}
          cy={bulb.y + drop}
          fill={`url(#${id}-pool-${bulb.color})`}
          key={`${bulb.x}-${bulb.y}`}
          rx={radius}
          ry={radius * 0.82}
        />
      ))}
    </>
  );
}

/** Gold four-point sparkles for the New Year hand-off. Positions in the host SVG's units. */
export function NewYearSparkles({ points }: { points: ReadonlyArray<readonly [number, number, number]> }) {
  return (
    <g className="rda-sparkles">
      {points.map(([x, y, size], index) => (
        <path
          className="rda-sparkle"
          d={`M${x} ${y - size}C${x + size * 0.14} ${y - size * 0.14} ${x + size * 0.14} ${y - size * 0.14} ${x + size} ${y}C${x + size * 0.14} ${y + size * 0.14} ${x + size * 0.14} ${y + size * 0.14} ${x} ${y + size}C${x - size * 0.14} ${y + size * 0.14} ${x - size * 0.14} ${y + size * 0.14} ${x - size} ${y}C${x - size * 0.14} ${y - size * 0.14} ${x - size * 0.14} ${y - size * 0.14} ${x} ${y - size}Z`}
          fill={index % 3 === 1 ? "#FFF4CF" : "#F2C14E"}
          key={`${x}-${y}`}
          style={{ "--rda-bulb": index, transformOrigin: `${x}px ${y}px` } as CSSProperties}
        />
      ))}
    </g>
  );
}

/** The Christmas Eve/Day star topper with its burst of rays. Centred on (0 0), ~28 units across. */
export function EveStar({ id }: { id: string }) {
  const rays = Array.from({ length: 8 }, (_, index) => index * 45);
  const star = Array.from({ length: 10 }, (_, index) => {
    const angle = ((index * 36 - 90) * Math.PI) / 180;
    const radius = index % 2 ? 5.2 : 12.5;
    return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
  }).join("L");

  return (
    <g className="rda-eve-star">
      <defs>
        <radialGradient id={`${id}-star-glow`}>
          <stop offset="0" stopColor="#FFF6D6" stopOpacity=".95" />
          <stop offset=".35" stopColor="#FFC857" stopOpacity=".45" />
          <stop offset="1" stopColor="#FFC857" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-star-foil`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFF2C4" />
          <stop offset=".45" stopColor="#EDB547" />
          <stop offset="1" stopColor="#A8741E" />
        </linearGradient>
      </defs>
      <circle className="rda-eve-star-glow" fill={`url(#${id}-star-glow)`} r="34" />
      <g className="rda-eve-star-rays" stroke="#FFE3A0" strokeLinecap="round" strokeWidth="1.4">
        {rays.map((angle) => (
          <path d="M0 -17V-27" key={angle} transform={`rotate(${angle})`} />
        ))}
      </g>
      <path d={`M${star}Z`} fill={`url(#${id}-star-foil)`} stroke="#8A5A14" strokeLinejoin="round" strokeWidth=".7" />
      <path d="M-1.6 -8.6L-.2 -3.2" stroke="#FFFFFF" strokeLinecap="round" strokeOpacity=".85" strokeWidth="1.2" />
    </g>
  );
}

/**
 * The graduation ornament: a brand-blue glass bauble with a gold foil band,
 * wearing a mortarboard with a gold tassel, on a velvet ribbon. Lit from the
 * upper left (specular there, warm rim light on the right from the bulbs, a
 * soft reflection of the garland below) with a cast shadow on whatever it
 * hangs over. viewBox 0 0 64 104, hung from (32 0).
 */
export function GraduationOrnament({ className, id }: { className?: string; id: string }) {
  return (
    <svg aria-hidden="true" className={className} focusable="false" viewBox="0 0 64 104" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient cx=".36" cy=".3" id={`${id}-glass`} r=".78">
          <stop offset="0" stopColor="#7DBEEB" />
          <stop offset=".38" stopColor="#2472A9" />
          <stop offset=".82" stopColor="#0E3A5C" />
          <stop offset="1" stopColor="#082236" />
        </radialGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor="#06121C" stopOpacity=".34" />
          <stop offset="1" stopColor="#06121C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-foil`} x1="0" x2="1" y1="0" y2=".25">
          <stop offset="0" stopColor="#A8741E" />
          <stop offset=".3" stopColor="#F6D27A" />
          <stop offset=".5" stopColor="#FFF4CF" />
          <stop offset=".7" stopColor="#EDB547" />
          <stop offset="1" stopColor="#8A5A14" />
        </linearGradient>
        <linearGradient id={`${id}-board`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2F6A99" />
          <stop offset="1" stopColor="#0B2D48" />
        </linearGradient>
        <radialGradient cx=".5" cy=".9" id={`${id}-reflect`} r=".6">
          <stop offset="0" stopColor="#FFC857" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFC857" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-ball`}>
          <circle cx="32" cy="62" r="21.5" />
        </clipPath>
      </defs>
      {/* Cast shadow, down and to the right of the key light. */}
      <ellipse cx="37.5" cy="70" fill={`url(#${id}-shadow)`} rx="25" ry="24" />
      {/* Velvet ribbon. */}
      <path d="M32 0V30" stroke="#8E2231" strokeWidth="2.6" />
      <path d="M31.4 0V30" stroke="#E0646B" strokeOpacity=".7" strokeWidth=".7" />
      <g className="rda-ornament-ball">
        <circle cx="32" cy="62" fill={`url(#${id}-glass)`} r="21.5" />
        <g clipPath={`url(#${id}-ball)`}>
          {/* Gold foil band with a highlight sweep (the band follows the curve). */}
          <path d="M9 58.5Q32 69 55 58.5V65Q32 75.5 9 65Z" fill={`url(#${id}-foil)`} />
          <path d="M9 58.5Q32 69 55 58.5" fill="none" stroke="#8A5A14" strokeOpacity=".55" strokeWidth=".6" />
          <path d="M9 65Q32 75.5 55 65" fill="none" stroke="#8A5A14" strokeOpacity=".55" strokeWidth=".6" />
          <rect className="rda-ornament-sheen" fill="#FFFFFF" height="40" opacity=".55" transform="skewX(-24)" width="5" x="14" y="44" />
          {/* Warm reflection of the lights and greens below. */}
          <ellipse cx="33" cy="81" fill={`url(#${id}-reflect)`} rx="18" ry="8" />
          <ellipse cx="22" cy="78" fill="#2B6B44" opacity=".22" rx="8" ry="4" />
        </g>
        {/* Rim light from the bulbs, right edge. */}
        <path d="M47.5 47.5A21 21 0 0 1 50.5 74" fill="none" stroke="#FFE3A0" strokeLinecap="round" strokeOpacity=".75" strokeWidth="1.4" />
        {/* Specular highlight, upper left. */}
        <ellipse cx="23.5" cy="52" fill="#FFFFFF" opacity=".78" rx="6.2" ry="3.4" transform="rotate(-38 23.5 52)" />
        <circle cx="29.5" cy="47.4" fill="#FFFFFF" opacity=".85" r="1" />
      </g>
      {/* Mortarboard (worn at a jaunty angle) with its gold tassel. */}
      <g transform="rotate(-7 32 34)">
        <path d="M21.5 36.5H42.5L41 44.5Q32 48.5 23 44.5Z" fill="#0B2D48" />
        <path d="M23 44.5Q32 48.5 41 44.5" fill="none" stroke="#2F6A99" strokeOpacity=".7" strokeWidth=".8" />
        <path d="M32 25L54 32.5L32 40L10 32.5Z" fill={`url(#${id}-board)`} stroke="#EDB547" strokeLinejoin="round" strokeWidth=".9" />
        <path d="M10.8 32.4L32 25.3L53.2 32.4" fill="none" stroke="#8EC5E8" strokeOpacity=".55" strokeWidth=".7" />
        <g className="rda-ornament-tassel">
          <path d="M32 32.5Q44 31.6 51.6 33.4Q52.6 37 52 44" fill="none" stroke="#EDB547" strokeLinecap="round" strokeWidth="1.1" />
          <path d="M50.4 44H53.6L53.2 47H50.8Z" fill="#C98A1C" />
          <path
            d="M51 47L49.6 57M51.6 47L51.2 57.6M52.4 47L52.8 57.4M53 47L54.2 56.6"
            stroke="#F6C453"
            strokeLinecap="round"
            strokeWidth=".9"
          />
        </g>
        <circle cx="32" cy="32.5" fill="#F6C453" r="1.8" stroke="#A8741E" strokeWidth=".5" />
      </g>
    </svg>
  );
}
