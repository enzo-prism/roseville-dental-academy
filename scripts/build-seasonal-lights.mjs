#!/usr/bin/env node
// Builds the Christmas 2026 "premium pass" artwork (see DESIGN.md "Seasonal Layer"):
//   public/assets/seasonal/christmas-2026/garland-card.svg     evergreen swag over the hero photo card
//   public/assets/seasonal/christmas-2026/garland-valance.svg  phone valance along the hero's top edge
//   public/assets/seasonal/christmas-2026/lights-lit.svg       lit string-light tile (banner, ink band, footer)
//   public/assets/seasonal/christmas-2026/lights-halo-a.svg    halos for bulbs 1 and 3 of the tile
//   public/assets/seasonal/christmas-2026/lights-halo-b.svg    halos for bulbs 2 and 4 of the tile
//   public/assets/seasonal/christmas-2026/wreath-lit.svg       footer call-to-action wreath
//   public/assets/seasonal/christmas-2026/favicon.svg          seasonal favicon
//   components/site/seasonal/garland-layout.ts                 bulb and bow positions for the inline layers
// Seeded, so re-running produces identical files. Assets are served immutable:
// change a file name (not the file in place) once a version has shipped.
// Run: node scripts/build-seasonal-lights.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assetDir = resolve(root, "public/assets/seasonal/christmas-2026");
mkdirSync(assetDir, { recursive: true });

// Seasonal tokens (DESIGN.md) plus the greens' light and shadow tones.
const C = {
  berry: "#C8363F",
  berryDeep: "#8E2231",
  gold: "#EDB547",
  goldDeep: "#A8741E",
  snow: "#F7FBFE",
  // Muted, natural greens taken from the hero photo's shaded oaks.
  needleDeep: "#0F291B",
  needleDark: "#1D462D",
  needleMid: "#356640",
  needleLight: "#6B925C",
  needleTip: "#A2BF85",
  blue: "#2472A9",
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (value) => Math.round(value * 10) / 10;

function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

function cubicTangent(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const x = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const y = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length];
}

/** Evenly spaced (by arc length) samples along one cubic segment. */
function sampleSegment(segment, step) {
  const fine = [];
  let length = 0;
  let previous = cubic(...segment, 0);
  for (let index = 0; index <= 400; index += 1) {
    const t = index / 400;
    const point = cubic(...segment, t);
    length += Math.hypot(point[0] - previous[0], point[1] - previous[1]);
    fine.push({ length, t });
    previous = point;
  }
  const samples = [];
  for (let at = step / 2; at < length; at += step) {
    const hit = fine.find((entry) => entry.length >= at) ?? fine[fine.length - 1];
    const point = cubic(...segment, hit.t);
    let tangent = cubicTangent(...segment, hit.t);
    // Normals point "down" (screen +y), so the top of the rope is -normal.
    let normal = [-tangent[1], tangent[0]];
    if (normal[1] < 0) normal = [-normal[0], -normal[1]];
    samples.push({ at, normal, point, t: hit.t, tangent, total: length });
  }
  return { length, samples };
}

const segPath = (segment) =>
  `M${r1(segment[0][0])} ${r1(segment[0][1])}C${segment
    .slice(1)
    .map((p) => `${r1(p[0])} ${r1(p[1])}`)
    .join(" ")}`;

/**
 * Evergreen rope, lit from above: a rounded body in stacked tones (deep
 * underside, dark, mid, a light top where the light and the snow catch), then
 * short needles fringing the body in matching tones, then a dusting of snow
 * along the top edge. Returns SVG markup (no wrapper).
 */
/**
 * Snow on the needles: dots drawn as zero-length round-capped strokes, one
 * path per size (radius rounded to the nearest 0.5).
 */
function snowDots(flakes) {
  if (!flakes.length) return "";
  const sizes = new Map();
  for (const [x, y, rr] of flakes) {
    const size = Math.max(0.5, Math.round(rr * 2) / 2);
    sizes.set(size, `${sizes.get(size) ?? ""}M${x}${y < 0 ? "" : " "}${y}h0`);
  }
  return `<g fill="none" stroke="${C.snow}" stroke-linecap="round" opacity=".92">${[...sizes]
    .sort(([a], [b]) => a - b)
    .map(([size, d]) => `<path d="${d}" stroke-width="${r1(size * 2)}"/>`)
    .join("")}</g>`;
}

function evergreen(segments, { needles = 3, radius, seed, shadow = 0.16, snow = true, step = 3 }) {
  const random = rng(seed);
  const tones = { dark: [], deep: [], light: [], mid: [], tip: [] };
  const flakes = [];
  for (const { segment, scale = 1 } of segments) {
    const { samples } = sampleSegment(segment, step * scale);
    for (const sample of samples) {
      const r = radius * scale;
      for (let index = 0; index < needles; index += 1) {
        // Mostly the fringe (|u| near 1), some across the body for texture.
        const edge = random() < 0.72;
        const side = random() < 0.56 ? -1 : 1; // -1 top, +1 bottom
        const u = edge ? side * (0.55 + random() * 0.4) : random() * 1.2 - 0.6;
        const along = (random() - 0.5) * step * scale * 1.6;
        const bx = sample.point[0] + sample.normal[0] * u * r * 0.72 + sample.tangent[0] * along;
        const by = sample.point[1] + sample.normal[1] * u * r * 0.72 + sample.tangent[1] * along;
        const back = random() < 0.5 ? -1 : 1;
        const out = edge ? side * (0.9 + random() * 0.5) : (random() - 0.5) * 0.6;
        let dx = sample.tangent[0] * back * 0.8 + sample.normal[0] * out;
        let dy = sample.tangent[1] * back * 0.8 + sample.normal[1] * out;
        const d = Math.hypot(dx, dy) || 1;
        const length = (edge ? 0.5 + random() * 0.38 : 0.34 + random() * 0.26) * r;
        dx = (dx / d) * length;
        dy = (dy / d) * length;
        const shade = u + (random() - 0.5) * 0.45;
        const tone = shade < -0.6 ? "light" : shade < -0.1 ? "mid" : shade < 0.5 ? "dark" : "deep";
        tones[tone].push([bx, by, dx, dy].map(Math.round));
        if (tone === "light" && random() < 0.3) {
          tones.tip.push([bx + dx * 0.45, by + dy * 0.45, dx * 0.55, dy * 0.55].map(Math.round));
        }
      }
      if (snow && random() < 0.34) {
        const lift = r * (0.55 + random() * 0.25);
        flakes.push([
          r1(sample.point[0] - sample.normal[0] * lift + (random() - 0.5) * 2),
          r1(sample.point[1] - sample.normal[1] * lift),
          r1((0.6 + random() * 0.7) * Math.max(1, radius / 11)),
        ]);
      }
    }
  }
  const band = (color, width, lift, opacity = 1) =>
    `<g fill="none" stroke="${color}" stroke-linecap="round"${opacity < 1 ? ` opacity="${opacity}"` : ""}${lift ? ` transform="translate(0 ${r1(lift)})"` : ""}>${segments
      .map(({ segment, scale = 1 }) => `<path d="${segPath(segment)}" stroke-width="${r1(width * scale)}"/>`)
      .join("")}</g>`;
  const needleWidth = r1(Math.max(1, radius * 0.13));
  // Needles as one path of short strokes, each moved to relative to the last
  // one's end (smaller numbers, no separator before a minus sign).
  const pair = (a, b) => `${a}${b < 0 ? "" : " "}${b}`;
  const group = (color, list, width = needleWidth) => {
    if (!list.length) return "";
    let x = 0;
    let y = 0;
    const d = list
      .map(([bx, by, dx, dy], index) => {
        const move = index ? `m${pair(bx - x, by - y)}` : `M${pair(bx, by)}`;
        x = bx + dx;
        y = by + dy;
        return `${move}l${pair(dx, dy)}`;
      })
      .join("");
    return `<path d="${d}" stroke="${color}" stroke-width="${width}"/>`;
  };
  return (
    (shadow ? band("#06140C", radius * 1.9, radius * 0.38, shadow) : "") +
    band(C.needleDeep, radius * 1.3, radius * 0.12) +
    band(C.needleDark, radius * 1.02, -radius * 0.02) +
    band(C.needleMid, radius * 0.56, -radius * 0.26) +
    band(C.needleLight, radius * 0.2, -radius * 0.48, 0.7) +
    `<g fill="none" stroke-linecap="round">` +
    group(C.needleDeep, tones.deep) +
    group(C.needleDark, tones.dark) +
    group(C.needleMid, tones.mid) +
    group(C.needleLight, tones.light) +
    group(C.needleTip, tones.tip, r1(needleWidth * 0.85)) +
    `</g>` +
    snowDots(flakes)
  );
}

/** A small velvet bow (berry, with a darker fold and a gold knot). Centre at (x y). */
function bow(x, y, size) {
  const s = size / 10;
  const p = (dx, dy) => `${r1(x + dx * s)} ${r1(y + dy * s)}`;
  return (
    `<g stroke="${C.berryDeep}" stroke-linejoin="round" stroke-width="${r1(0.5 * s)}">` +
    `<path d="M${p(-1, 1)}L${p(-4, 9)}L${p(-2.2, 8)}L${p(-1.4, 10)}Z" fill="${C.berryDeep}"/>` +
    `<path d="M${p(1, 1)}L${p(4.4, 8.6)}L${p(2.4, 7.8)}L${p(1.8, 9.8)}Z" fill="${C.berryDeep}"/>` +
    `<path d="M${p(0, 0)}C${p(-3, -5)} ${p(-9, -4)} ${p(-8.4, 0)}C${p(-8, 3.4)} ${p(-3, 3)} ${p(0, 0)}Z" fill="${C.berry}"/>` +
    `<path d="M${p(0, 0)}C${p(3, -5)} ${p(9, -4)} ${p(8.4, 0)}C${p(8, 3.4)} ${p(3, 3)} ${p(0, 0)}Z" fill="${C.berry}"/>` +
    `</g>` +
    `<path d="M${p(-6.6, -1.6)}C${p(-5, -3)} ${p(-3, -2.6)} ${p(-1.6, -0.8)}M${p(6.6, -1.6)}C${p(5, -3)} ${p(3, -2.6)} ${p(1.6, -0.8)}" fill="none" stroke="#F08A8F" stroke-linecap="round" stroke-opacity=".7" stroke-width="${r1(0.7 * s)}"/>` +
    `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.9 * s)}" fill="${C.gold}" stroke="${C.goldDeep}" stroke-width="${r1(0.4 * s)}"/>`
  );
}

/** Pine cone and berries cluster used under the main bow. */
function berries(x, y, size, seed) {
  const random = rng(seed);
  let out = "";
  for (let index = 0; index < 3; index += 1) {
    const bx = x + (random() - 0.5) * size * 1.4;
    const by = y + random() * size * 0.6;
    const r = size * (0.32 + random() * 0.1);
    out += `<circle cx="${r1(bx)}" cy="${r1(by)}" r="${r1(r)}" fill="${C.berry}" stroke="${C.berryDeep}" stroke-width=".5"/>`;
    out += `<circle cx="${r1(bx - r * 0.35)}" cy="${r1(by - r * 0.35)}" r="${r1(r * 0.3)}" fill="#fff" opacity=".7"/>`;
  }
  return out;
}

function svg(viewBox, body, extra = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${extra}>${body}</svg>\n`;
}

function write(name, content) {
  writeFileSync(resolve(assetDir, name), content);
  console.log(`${name}: ${content.length} bytes`);
}

/** Bulbs hung along the given segments, `spacing` apart, clear of the hooks. */
function hangBulbs(segments, { clear, colors, drop, seed, spacing }) {
  const random = rng(seed);
  const bulbs = [];
  let colorIndex = 0;
  for (const { segment } of segments) {
    const { length, samples } = sampleSegment(segment, 1);
    const count = Math.max(1, Math.round((length - clear * 2) / spacing) + 1);
    const gap = (length - clear * 2) / Math.max(1, count - 1);
    for (let index = 0; index < count; index += 1) {
      const at = count === 1 ? length / 2 : clear + gap * index;
      const sample = samples.reduce((best, entry) => (Math.abs(entry.at - at) < Math.abs(best.at - at) ? entry : best));
      const tilt = (Math.atan2(sample.normal[0], sample.normal[1]) * 180) / Math.PI;
      bulbs.push({
        color: colors[colorIndex % colors.length],
        rotate: r1(-tilt + (random() - 0.5) * 22),
        x: r1(sample.point[0] + sample.normal[0] * drop),
        y: r1(sample.point[1] + sample.normal[1] * drop),
      });
      colorIndex += 1;
    }
  }
  return bulbs;
}

// ---------------------------------------------------------------------------
// 1. Hero card garland. viewBox 0 -20 600 150; the photo card spans x 17..583
//    with its top edge at y 10 (the component positions the art to match).
const CARD_HOOK = [250, 6];
const cardRope = [
  { segment: [[20, 13], [84, 80], [186, 80], CARD_HOOK] },
  { segment: [CARD_HOOK, [340, 58], [496, 58], [580, 13]] },
];
const cardTails = [
  { scale: 0.7, segment: [[20, 13], [6, 28], [3, 56], [9, 88]] },
  { scale: 0.7, segment: [[580, 13], [595, 28], [598, 50], [592, 78]] },
];
const cardBody =
  evergreen([...cardTails, ...cardRope], { needles: 5, radius: 18, seed: 2026, shadow: 0.22, step: 4.4 }) +
  berries(CARD_HOOK[0], CARD_HOOK[1] + 9, 5, 7) +
  bow(20, 13, 13) +
  bow(580, 13, 12) +
  bow(CARD_HOOK[0], CARD_HOOK[1], 17);
write("garland-card.svg", svg("0 -20 600 150", cardBody, ' preserveAspectRatio="none"'));
const cardBulbs = hangBulbs(cardRope, {
  clear: 26,
  colors: ["gold", "berry", "sky", "warm"],
  drop: 11,
  seed: 12,
  spacing: 46,
});

// ---------------------------------------------------------------------------
// 2. Phone valance: 640×92 fixed box centred on the hero's top edge; at 360px
//    the visible window is x 140..500, at 430px x 105..535.
const VALANCE_HOOKS = [-40, 140, 320, 500, 680];
const valanceRope = VALANCE_HOOKS.slice(0, -1).map((x0, index) => {
  const x1 = VALANCE_HOOKS[index + 1];
  const w = x1 - x0;
  return { segment: [[x0, 4], [x0 + w * 0.3, 40], [x1 - w * 0.3, 40], [x1, 4]] };
});
const valanceBody =
  evergreen(valanceRope, { needles: 4, radius: 9.5, seed: 1225, shadow: 0.1, step: 3.8 }) +
  VALANCE_HOOKS.slice(1, -1)
    .map((x) => (x === 320 ? "" : bow(x, 5, 7)))
    .join("") +
  berries(320, 12, 4, 9) +
  bow(320, 5, 10);
write("garland-valance.svg", svg("0 0 640 92", valanceBody));
const valanceBulbs = hangBulbs(valanceRope, {
  clear: 26,
  colors: ["berry", "gold", "sky", "warm"],
  drop: 5.5,
  seed: 31,
  spacing: 42,
});

// ---------------------------------------------------------------------------
// 3. Lit string-light tile (120×30): a wire swag with four C7 bulbs. Each bulb
//    has a coloured glass body, a hot filament core and a specular glint; the
//    halos live in two separate tiles so they can breathe in turn.
const BULB = {
  gold: { body: ["#FFF1C2", "#F6C453", "#C98A1C"], halo: "#FFC857" },
  berry: { body: ["#FFB3B3", "#E0444E", "#9B1F2B"], halo: "#FF5A63" },
  sky: { body: ["#E2F4FF", "#7CC4F0", "#2B7FB8"], halo: "#8ED3FF" },
  warm: { body: ["#FFFBEA", "#FFE6A8", "#D7A64A"], halo: "#FFE9B0" },
};
const tileBulbs = [
  { color: "gold", rotate: -8, x: 15, y: 7.2 },
  { color: "berry", rotate: 9, x: 45, y: 7.2 },
  { color: "sky", rotate: -7, x: 75, y: 7.2 },
  { color: "warm", rotate: 8, x: 105, y: 7.2 },
];
function bulbDefs(prefix) {
  return Object.entries(BULB)
    .map(
      ([name, { body }]) =>
        `<radialGradient id="${prefix}${name}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${body[0]}"/><stop offset=".45" stop-color="${body[1]}"/><stop offset="1" stop-color="${body[2]}"/></radialGradient>`,
    )
    .join("");
}
function haloDefs(prefix) {
  return Object.entries(BULB)
    .map(
      ([name, { halo }]) =>
        `<radialGradient id="${prefix}${name}"><stop offset="0" stop-color="#FFF8E1" stop-opacity=".95"/><stop offset=".22" stop-color="${halo}" stop-opacity=".62"/><stop offset=".55" stop-color="${halo}" stop-opacity=".2"/><stop offset="1" stop-color="${halo}" stop-opacity="0"/></radialGradient>`,
    )
    .join("");
}
// Bulb drawn hanging from (0 0), pointing down, 6 wide × 10 long.
const BULB_SHAPE = "M0 2.2C2.9 3 3.4 6.6 2 9.6C1.3 11.1 .6 11.9 0 12.4C-.6 11.9 -1.3 11.1 -2 9.6C-3.4 6.6 -2.9 3 0 2.2Z";
function tileBulb({ color, rotate, x, y }, prefix) {
  return (
    `<g transform="translate(${x} ${y}) rotate(${rotate})">` +
    `<rect x="-1.5" y="-.4" width="3" height="3.2" rx=".6" fill="#2D3B2F"/>` +
    `<path d="${BULB_SHAPE}" fill="url(#${prefix}${color})"/>` +
    `<ellipse cx="0" cy="7.4" rx="1.1" ry="2.2" fill="#FFFDF2" opacity=".85"/>` +
    `<ellipse cx="-1.05" cy="5" rx=".55" ry="1.3" fill="#fff" opacity=".9"/>` +
    `</g>`
  );
}
const WIRE = "M-2 3.2Q30 10.6 60 3.2T122 3.2";
write(
  "lights-lit.svg",
  svg(
    "0 0 120 30",
    `<defs>${bulbDefs("b")}</defs><path d="${WIRE}" fill="none" stroke="#1F2B22" stroke-width="1.1"/>` +
      tileBulbs.map((bulb) => tileBulb(bulb, "b")).join(""),
  ),
);
function haloTile(indices) {
  return svg(
    "0 0 120 30",
    `<defs>${haloDefs("h")}</defs>` +
      indices
        .map((index) => {
          const bulb = tileBulbs[index];
          return `<circle cx="${bulb.x}" cy="${bulb.y + 8}" r="13" fill="url(#h${bulb.color})"/>`;
        })
        .join(""),
  );
}
write("lights-halo-a.svg", haloTile([0, 2]));
write("lights-halo-b.svg", haloTile([1, 3]));

// ---------------------------------------------------------------------------
// 4. Footer wreath (viewBox 0 0 200 200): a ring of evergreen, lit bulbs with
//    their halos, a velvet bow at the bottom.
const ring = [];
const R = 66;
for (let index = 0; index < 4; index += 1) {
  const a0 = (index / 4) * Math.PI * 2;
  const a1 = ((index + 1) / 4) * Math.PI * 2;
  const k = (4 / 3) * Math.tan((a1 - a0) / 4) * R;
  const p0 = [100 + R * Math.cos(a0), 100 + R * Math.sin(a0)];
  const p3 = [100 + R * Math.cos(a1), 100 + R * Math.sin(a1)];
  const p1 = [p0[0] - k * Math.sin(a0), p0[1] + k * Math.cos(a0)];
  const p2 = [p3[0] + k * Math.sin(a1), p3[1] - k * Math.cos(a1)];
  ring.push({ segment: [p0, p1, p2, p3] });
}
const wreathRandom = rng(77);
const wreathBulbs = Array.from({ length: 12 }, (_, index) => {
  const a = (index / 12) * Math.PI * 2 + 0.26;
  const rr = R + (index % 2 ? 9 : -9);
  return {
    color: ["gold", "berry", "sky", "warm"][index % 4],
    rotate: r1((a * 180) / Math.PI - 90 + (wreathRandom() - 0.5) * 30),
    x: r1(100 + rr * Math.cos(a)),
    y: r1(100 + rr * Math.sin(a)),
  };
}).filter((bulb) => !(bulb.y > 150 && Math.abs(bulb.x - 100) < 30));
write(
  "wreath-lit.svg",
  svg(
    "0 0 200 200",
    `<defs>${bulbDefs("b")}${haloDefs("h")}</defs>` +
      evergreen(ring, { needles: 5, radius: 17, seed: 31, shadow: 0.25, step: 4.3 }) +
      `<g opacity=".9">${wreathBulbs.map((bulb) => `<circle cx="${bulb.x}" cy="${bulb.y}" r="15" fill="url(#h${bulb.color})"/>`).join("")}</g>` +
      wreathBulbs.map((bulb) => tileBulb({ ...bulb, x: bulb.x, y: bulb.y - 5 }, "b")).join("") +
      berries(86, 158, 5, 3) +
      berries(116, 156, 5, 4) +
      bow(100, 166, 20),
  ),
);
write(
  "wreath-halo.svg",
  svg(
    "0 0 200 200",
    `<defs>${haloDefs("h")}</defs>` +
      wreathBulbs.map((bulb, index) => (index % 2 ? "" : `<circle cx="${bulb.x}" cy="${bulb.y}" r="22" fill="url(#h${bulb.color})"/>`)).join(""),
  ),
);

// ---------------------------------------------------------------------------
// 5. Favicon: the academy's blue-outline tooth, wearing a Santa hat, with a
//    gold sparkle. Reads at 16px.
const favicon = svg(
  "0 0 64 64",
  `<path d="M19 22c-7 0-11 6-11 13 0 8 3 12 5 18 2 5 3 8 6 8s4-4 5-9c1-4 2-6 5-6s4 2 5 6c1 5 2 9 5 9s4-3 6-8c2-6 5-10 5-18 0-7-4-13-11-13-4 0-6 2-10 2s-6-2-10-2Z" fill="#fff" stroke="${C.blue}" stroke-width="4.4" stroke-linejoin="round"/>` +
    `<path d="M12 25c2-9 9-17 20-19 7-1 12 3 14 9l2 5c-11-4-24-2-36 5Z" fill="${C.berry}" stroke="${C.berryDeep}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M44 12c5-1 9 2 10 7" fill="none" stroke="${C.berry}" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="54.5" cy="21" r="5" fill="#fff" stroke="#C9DCEB" stroke-width="1.2"/>` +
    `<path d="M10 26c12-8 26-10 39-5" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/>` +
    `<path d="M53 40l1.6 4.4 4.4 1.6-4.4 1.6L53 52l-1.6-4.4L47 46l4.4-1.6Z" fill="${C.gold}"/>`,
);
write("favicon.svg", favicon);

// ---------------------------------------------------------------------------
// Inline layout for the React layers (bulbs, halos, light pools, bows).
const layout = `// Generated by scripts/build-seasonal-lights.mjs. Do not edit by hand.
// Bulb positions match the greenery in garland-card.svg (viewBox 0 -20 600 150)
// and garland-valance.svg (viewBox 0 0 640 92).

export type GarlandBulbColor = "berry" | "gold" | "sky" | "warm";

export type GarlandBulb = {
  color: GarlandBulbColor;
  rotate: number;
  x: number;
  y: number;
};

export const CARD_GARLAND_HOOK = { x: ${CARD_HOOK[0]}, y: ${CARD_HOOK[1]} } as const;

export const cardGarlandBulbs: readonly GarlandBulb[] = ${JSON.stringify(cardBulbs)};

export const VALANCE_HOOK = { x: 320, y: 5 } as const;

export const valanceBulbs: readonly GarlandBulb[] = ${JSON.stringify(valanceBulbs)};
`;
writeFileSync(resolve(root, "components/site/seasonal/garland-layout.ts"), layout);
console.log(`garland-layout.ts: ${cardBulbs.length} card bulbs, ${valanceBulbs.length} valance bulbs`);
