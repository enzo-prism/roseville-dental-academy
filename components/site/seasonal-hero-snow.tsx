"use client";

import { useEffect, useRef } from "react";

import { SEASONAL_MOTION_ATTRIBUTE, SEASONAL_PHASE_ATTRIBUTE, SEASONAL_THEME_ATTRIBUTE } from "@/lib/site-seasonal";

// Three depths of snow: far (tiny, slow, faint), mid (some are little
// six-armed crystals that turn), near (large, soft-edged, faster, drifting).
// In the New Year phase some mid flakes become tumbling flecks of gold foil.
// [share of flakes, min size, max size, min speed px/s, max speed, alpha, sway px]
const LAYERS = [
  [0.45, 2, 3.4, 11, 18, 0.5, 6],
  [0.35, 4, 6.5, 22, 34, 0.72, 12],
  [0.2, 9, 14, 42, 60, 0.55, 22],
] as const;
const DESKTOP_FLAKES = 40;
const PHONE_FLAKES = 20;

type Flake = { a: number; c: boolean; g: boolean; l: number; p: number; r: number; s: number; sp: number; sw: number; v: number; x: number; y: number };

function sprite(size: number, soft: number, dark: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  // On the light paper ground a white core needs a soft ice-blue body to read.
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(soft, dark ? "rgba(236,244,252,0.85)" : "rgba(196,224,244,0.9)");
  g.addColorStop(1, dark ? "rgba(214,232,248,0)" : "rgba(142,197,232,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function foil(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, "#F7DC8A");
  g.addColorStop(0.5, "#D4A23A");
  g.addColorStop(1, "#FBEBB5");
  ctx.fillStyle = g;
  ctx.fillRect(size * 0.3, 0, size * 0.4, size);
  return canvas;
}

function crystal(size: number, dark: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.translate(size / 2, size / 2);
  ctx.strokeStyle = dark ? "rgba(240,247,253,0.95)" : "rgba(120,180,222,0.95)";
  ctx.lineCap = "round";
  ctx.lineWidth = size / 14;
  for (let arm = 0; arm < 6; arm += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size * 0.44);
    ctx.moveTo(0, -size * 0.24);
    ctx.lineTo(size * 0.1, -size * 0.33);
    ctx.moveTo(0, -size * 0.24);
    ctx.lineTo(-size * 0.1, -size * 0.33);
    ctx.stroke();
  }
  return canvas;
}

/**
 * Gentle snowfall behind the hero content: one small canvas, at most 40
 * flakes (20 on phones), drawn only while the hero is on screen, the tab is
 * visible and the holiday animations are running. Under reduced motion,
 * Save-Data or "Pause holiday animations" the loop stops.
 */
export function SeasonalHeroSnow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const html = document.documentElement;
    if (!canvas || !ctx || html.getAttribute(SEASONAL_THEME_ATTRIBUTE) !== "christmas") return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let onScreen = false;
    let sprites: HTMLCanvasElement[] = [];
    const newYear = html.getAttribute(SEASONAL_PHASE_ATTRIBUTE) === "newyear";
    const flakes: Flake[] = [];

    function paint() {
      const dark = html.classList.contains("dark");
      sprites = [sprite(32, 0.38, dark), sprite(48, 0.16, dark), crystal(40, dark), foil(20)];
    }

    function spawn(flake: Partial<Flake>, top: boolean): Flake {
      let pick = Math.random();
      let layer = 0;
      while (layer < LAYERS.length - 1 && pick > LAYERS[layer][0]) pick -= LAYERS[layer++][0];
      const [, min, max, slow, fast, alpha, sway] = LAYERS[layer];
      const twist = layer === 1 && Math.random() < 0.4;
      return Object.assign(flake, {
        a: alpha * (0.7 + Math.random() * 0.3),
        c: twist && !newYear,
        g: twist && newYear,
        l: layer,
        p: Math.random() * Math.PI * 2,
        r: Math.random() * Math.PI,
        s: min + Math.random() * (max - min),
        sp: 0.4 + Math.random() * 0.8,
        sw: sway * (0.6 + Math.random() * 0.4),
        v: slow + Math.random() * (fast - slow),
        x: Math.random() * width,
        y: top ? -20 - Math.random() * 40 : Math.random() * height,
      }) as Flake;
    }

    function resize() {
      const box = canvas!.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = box.width;
      height = box.height;
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = width < 640 ? PHONE_FLAKES : DESKTOP_FLAKES;
      flakes.length = Math.min(flakes.length, count);
      while (flakes.length < count) flakes.push(spawn({}, false));
    }

    function draw(time: number) {
      const dt = Math.min(0.05, last ? (time - last) / 1000 : 0);
      last = time;
      ctx!.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.v * dt;
        flake.p += flake.sp * dt;
        flake.r += dt * (flake.g ? 2.4 : flake.l === 1 ? 0.6 : 0.2);
        const x = flake.x + Math.sin(flake.p) * flake.sw;
        if (flake.y > height + 20) spawn(flake, true);
        ctx!.globalAlpha = flake.g ? 0.9 : flake.a;
        const art = flake.g ? sprites[3] : flake.c ? sprites[2] : sprites[flake.l === 2 ? 1 : 0];
        const size = flake.c || flake.g ? flake.s * 1.6 : flake.s;
        if (flake.c || flake.g) {
          ctx!.save();
          ctx!.translate(x, flake.y);
          ctx!.rotate(flake.r);
          // Foil flips as it tumbles: squash it along one axis.
          if (flake.g) ctx!.scale(1, Math.cos(flake.r * 1.7));
          ctx!.drawImage(art, -size / 2, -size / 2, size, size);
          ctx!.restore();
        } else {
          ctx!.drawImage(art, x - size / 2, flake.y - size / 2, size, size);
        }
      }
      frame = window.requestAnimationFrame(draw);
    }

    function update() {
      const run = onScreen && !document.hidden && html.getAttribute(SEASONAL_MOTION_ATTRIBUTE) === "full";
      if (run && !frame) {
        last = 0;
        frame = window.requestAnimationFrame(draw);
      } else if (!run && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      // Still or paused: no snow left hanging in the air.
      if (!run && html.getAttribute(SEASONAL_MOTION_ATTRIBUTE) !== "full") ctx!.clearRect(0, 0, width, height);
    }

    paint();
    resize();
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    visibility.observe(canvas);
    const attributes = new MutationObserver(() => {
      paint();
      update();
    });
    attributes.observe(html, { attributeFilter: [SEASONAL_MOTION_ATTRIBUTE, "class"], attributes: true });
    const sizes = new ResizeObserver(() => resize());
    sizes.observe(canvas);
    document.addEventListener("visibilitychange", update);

    return () => {
      window.cancelAnimationFrame(frame);
      visibility.disconnect();
      attributes.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return <canvas aria-hidden="true" className="rda-seasonal-snow" data-rda-seasonal="snow" ref={ref} />;
}
