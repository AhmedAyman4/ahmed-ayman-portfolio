"use client";

import { useEffect, useRef } from "react";

// Colorful fish of several kinds swimming behind the page content, drawn on a canvas.
// Each fish is drawn facing right around (0, 0); its length is L.

type Species =
  | "clownfish" | "angelfish" | "tetra" | "pufferfish" | "betta" | "tang"
  | "jellyfish" | "turtle" | "seahorse" | "shark" | "ray";

interface Palette {
  body: string;
  accent: string;
  fin: string;
}

// Website theme colors: the teal accent, the navy-blue primary, and white / slate neutrals
const THEME = {
  teal: "#4de9d2",
  tealMid: "#14b8a6",
  tealDark: "#0d9488",
  tealDeep: "#0f4c45",
  mint: "#99f6e4",
  navy: "#0e43a0",
  blue: "#3b82f6",
  sky: "#93c5fd",
  skyLight: "#bfdbfe",
  white: "#ffffff",
  slateLight: "#e2e8f0",
  slate: "#94a3b8",
  ink: "#0f172a",
};

const PALETTES: Record<Species, Palette[]> = {
  clownfish: [
    { body: THEME.tealMid, accent: THEME.white, fin: THEME.teal },
    { body: THEME.blue, accent: THEME.white, fin: THEME.sky },
  ],
  angelfish: [
    { body: THEME.teal, accent: THEME.navy, fin: THEME.mint },
    { body: THEME.slateLight, accent: THEME.tealDark, fin: THEME.white },
  ],
  tetra: [
    { body: THEME.slate, accent: THEME.teal, fin: THEME.blue },
    { body: THEME.slateLight, accent: THEME.blue, fin: THEME.tealMid },
  ],
  pufferfish: [
    { body: THEME.mint, accent: THEME.tealDark, fin: THEME.teal },
    { body: THEME.skyLight, accent: THEME.navy, fin: THEME.sky },
  ],
  betta: [
    { body: THEME.navy, accent: THEME.teal, fin: THEME.blue },
    { body: THEME.tealDark, accent: THEME.mint, fin: THEME.tealMid },
  ],
  tang: [
    { body: THEME.navy, accent: THEME.ink, fin: THEME.teal },
    { body: THEME.tealMid, accent: THEME.tealDeep, fin: THEME.mint },
  ],
  jellyfish: [
    { body: THEME.teal, accent: THEME.white, fin: THEME.mint },
    { body: THEME.sky, accent: THEME.white, fin: THEME.skyLight },
  ],
  turtle: [
    { body: THEME.tealDark, accent: THEME.tealDeep, fin: THEME.mint },
    { body: THEME.navy, accent: THEME.ink, fin: THEME.sky },
  ],
  seahorse: [
    { body: THEME.teal, accent: THEME.tealDark, fin: THEME.mint },
    { body: THEME.blue, accent: THEME.navy, fin: THEME.sky },
  ],
  shark: [
    { body: THEME.slate, accent: THEME.ink, fin: THEME.slateLight },
    { body: THEME.navy, accent: THEME.ink, fin: THEME.skyLight },
  ],
  ray: [
    { body: THEME.navy, accent: THEME.sky, fin: THEME.blue },
    { body: THEME.tealDark, accent: THEME.mint, fin: THEME.tealMid },
  ],
};

const SPECIES = Object.keys(PALETTES) as Species[];

// How each kind moves: speed, bobbing, size, tail-beat rate, and whether it tilts with its path
interface Traits {
  speed: number;
  bob: number;
  size: number;
  wag: number;
  tilts: boolean;
}

const DEFAULT_TRAITS: Traits = { speed: 1, bob: 1, size: 1, wag: 1, tilts: true };

const TRAITS: Partial<Record<Species, Partial<Traits>>> = {
  tetra: { size: 0.75 },
  jellyfish: { speed: 0.35, bob: 1.8, size: 0.9, wag: 0.35, tilts: false },
  seahorse: { speed: 0.35, bob: 1.4, size: 0.85, wag: 1.4, tilts: false },
  turtle: { speed: 0.6, bob: 0.8, size: 1.25, wag: 0.5 },
  shark: { speed: 1.3, bob: 0.5, size: 1.3, wag: 0.8 },
  ray: { speed: 0.8, bob: 1.2, size: 1.2, wag: 0.4 },
};

const traitsOf = (species: Species): Traits => ({ ...DEFAULT_TRAITS, ...TRAITS[species] });

// Fixed spot pattern for pufferfish, as fractions of L
const PUFFER_SPOTS: [number, number][] = [
  [0.05, -0.15], [-0.08, -0.1], [0.12, -0.02], [-0.15, 0.02], [0.0, 0.05],
  [-0.05, -0.2], [0.18, -0.12], [-0.18, -0.12], [0.08, 0.12], [-0.1, 0.14],
];

type Ctx = CanvasRenderingContext2D;

const fillEllipse = (ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
};

const drawEye = (ctx: Ctx, x: number, y: number, r: number) => {
  fillEllipse(ctx, x, y, r, r, "#ffffff");
  fillEllipse(ctx, x + r * 0.2, y, r * 0.55, r * 0.55, "#111827");
};

// Forked tail; wag (-1..1) swings the tips up and down
const drawTail = (
  ctx: Ctx, baseX: number, L: number, wag: number, color: string, spread = 0.16, length = 0.18
) => {
  const tipX = baseX - L * length;
  const swing = wag * L * 0.05;
  ctx.beginPath();
  ctx.moveTo(baseX, 0);
  ctx.lineTo(tipX, -L * spread + swing);
  ctx.quadraticCurveTo(tipX + L * length * 0.35, swing * 0.8, tipX, L * spread + swing);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
};

const DRAW: Record<Species, (ctx: Ctx, L: number, p: Palette, wag: number) => void> = {
  clownfish(ctx, L, p, wag) {
    drawTail(ctx, -0.3 * L, L, wag, p.fin, 0.15, 0.16);
    fillEllipse(ctx, 0, -0.17 * L, 0.15 * L, 0.07 * L, p.fin);
    fillEllipse(ctx, 0.02 * L, 0, 0.36 * L, 0.19 * L, p.body);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0.02 * L, 0, 0.36 * L, 0.19 * L, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = p.accent;
    ctx.strokeStyle = "rgba(17, 24, 39, 0.45)";
    ctx.lineWidth = Math.max(1, L * 0.012);
    for (const [x, w] of [[0.16, 0.07], [-0.06, 0.08], [-0.27, 0.05]]) {
      ctx.fillRect(x * L, -0.25 * L, w * L, 0.5 * L);
      ctx.strokeRect(x * L, -0.25 * L, w * L, 0.5 * L);
    }
    ctx.restore();

    drawEye(ctx, 0.27 * L, -0.04 * L, 0.035 * L);
  },

  angelfish(ctx, L, p, wag) {
    const swing = wag * L * 0.03;
    ctx.fillStyle = p.fin;
    ctx.globalAlpha *= 0.9;
    ctx.beginPath();
    ctx.moveTo(0.1 * L, -0.2 * L);
    ctx.quadraticCurveTo(-0.05 * L, -0.5 * L, -0.35 * L, -0.62 * L + swing);
    ctx.lineTo(-0.12 * L, -0.12 * L);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0.1 * L, 0.2 * L);
    ctx.quadraticCurveTo(-0.05 * L, 0.5 * L, -0.35 * L, 0.62 * L + swing);
    ctx.lineTo(-0.12 * L, 0.12 * L);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha /= 0.9;

    drawTail(ctx, -0.18 * L, L, wag, p.fin, 0.14, 0.16);
    fillEllipse(ctx, 0.05 * L, 0, 0.26 * L, 0.3 * L, p.body);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0.05 * L, 0, 0.26 * L, 0.3 * L, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = p.accent;
    ctx.globalAlpha *= 0.75;
    for (const x of [0.12, -0.02, -0.15]) {
      ctx.fillRect(x * L, -0.35 * L, 0.045 * L, 0.7 * L);
    }
    ctx.restore();

    drawEye(ctx, 0.2 * L, -0.05 * L, 0.035 * L);
  },

  tetra(ctx, L, p, wag) {
    drawTail(ctx, -0.34 * L, L, wag, p.body, 0.09, 0.12);
    fillEllipse(ctx, 0, 0, 0.4 * L, 0.11 * L, p.body);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.4 * L, 0.11 * L, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = p.fin;
    ctx.fillRect(-0.4 * L, 0.005 * L, 0.42 * L, 0.12 * L);
    ctx.shadowColor = p.accent;
    ctx.shadowBlur = L * 0.12;
    ctx.fillStyle = p.accent;
    ctx.fillRect(-0.3 * L, -0.04 * L, 0.6 * L, 0.04 * L);
    ctx.restore();

    drawEye(ctx, 0.3 * L, -0.02 * L, 0.03 * L);
  },

  pufferfish(ctx, L, p, wag) {
    drawTail(ctx, -0.26 * L, L, wag, p.fin, 0.1, 0.12);
    fillEllipse(ctx, -0.02 * L, 0.06 * L, 0.08 * L, 0.04 * L, p.fin);
    fillEllipse(ctx, 0, 0, 0.28 * L, 0.28 * L, p.body);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.28 * L, 0.28 * L, 0, 0, Math.PI * 2);
    ctx.clip();
    fillEllipse(ctx, 0, 0.14 * L, 0.24 * L, 0.13 * L, "rgba(255, 255, 255, 0.4)");
    for (const [x, y] of PUFFER_SPOTS) {
      fillEllipse(ctx, x * L, y * L, 0.022 * L, 0.022 * L, p.accent);
    }
    ctx.restore();

    drawEye(ctx, 0.14 * L, -0.08 * L, 0.05 * L);
  },

  betta(ctx, L, p, wag) {
    const w = wag * L * 0.06;
    const tail = ctx.createLinearGradient(-0.15 * L, 0, -0.65 * L, 0);
    tail.addColorStop(0, p.fin);
    tail.addColorStop(1, p.accent);
    ctx.fillStyle = tail;
    ctx.globalAlpha *= 0.9;
    ctx.beginPath();
    ctx.moveTo(-0.15 * L, 0);
    ctx.bezierCurveTo(-0.35 * L, -0.35 * L + w, -0.65 * L, -0.3 * L + w, -0.62 * L, w);
    ctx.bezierCurveTo(-0.65 * L, 0.3 * L + w, -0.35 * L, 0.35 * L + w, -0.15 * L, 0);
    ctx.fill();

    ctx.fillStyle = p.fin;
    ctx.beginPath();
    ctx.moveTo(0.05 * L, -0.1 * L);
    ctx.quadraticCurveTo(-0.15 * L, -0.34 * L + w * 0.5, -0.3 * L, -0.1 * L);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0.1 * L, 0.08 * L);
    ctx.quadraticCurveTo(-0.1 * L, 0.36 * L + w * 0.5, -0.28 * L, 0.08 * L);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha /= 0.9;

    fillEllipse(ctx, 0.05 * L, 0, 0.25 * L, 0.11 * L, p.body);
    drawEye(ctx, 0.22 * L, -0.02 * L, 0.03 * L);
  },

  tang(ctx, L, p, wag) {
    drawTail(ctx, -0.32 * L, L, wag, p.fin, 0.17, 0.15);
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.moveTo(0.2 * L, -0.2 * L);
    ctx.quadraticCurveTo(-0.05 * L, -0.33 * L, -0.3 * L, -0.16 * L);
    ctx.closePath();
    ctx.fill();
    fillEllipse(ctx, 0.02 * L, 0, 0.36 * L, 0.24 * L, p.body);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0.02 * L, 0, 0.36 * L, 0.24 * L, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.moveTo(0.18 * L, -0.14 * L);
    ctx.bezierCurveTo(0, -0.02 * L, -0.2 * L, -0.22 * L, -0.34 * L, -0.06 * L);
    ctx.bezierCurveTo(-0.2 * L, 0.02 * L, -0.05 * L, 0.06 * L, 0.18 * L, -0.06 * L);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawEye(ctx, 0.26 * L, -0.06 * L, 0.035 * L);
  },

  // Bell that pulses with the "wag", trailing wavy tentacles
  jellyfish(ctx, L, p, wag) {
    const pulse = 1 + wag * 0.08;
    ctx.strokeStyle = p.fin;
    ctx.lineWidth = Math.max(1, L * 0.015);
    ctx.lineCap = "round";
    ctx.globalAlpha *= 0.85;
    for (let i = 0; i < 5; i++) {
      const x0 = (-0.16 + i * 0.08) * L * pulse;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      for (let s = 1; s <= 6; s++) {
        const y = s * 0.075 * L;
        ctx.lineTo(x0 + Math.sin(s * 1.1 + wag * 2 + i) * 0.03 * L, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha /= 0.85;

    ctx.beginPath();
    ctx.ellipse(0, 0, 0.22 * L * pulse, 0.2 * L / pulse, 0, Math.PI, 0);
    ctx.quadraticCurveTo(0.11 * L, 0.04 * L, 0, 0.01 * L);
    ctx.quadraticCurveTo(-0.11 * L, 0.04 * L, -0.22 * L * pulse, 0);
    ctx.fillStyle = p.body;
    ctx.fill();
    ctx.globalAlpha *= 0.45;
    fillEllipse(ctx, -0.05 * L, -0.1 * L, 0.08 * L, 0.05 * L, p.accent);
    ctx.globalAlpha /= 0.45;
  },

  // Side view: domed shell, paddling flippers, head in front
  turtle(ctx, L, p, wag) {
    ctx.fillStyle = p.fin;
    ctx.beginPath();
    ctx.ellipse(-0.22 * L, 0.11 * L, 0.1 * L, 0.04 * L, 0.4 + wag * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0.12 * L, 0.13 * L, 0.17 * L, 0.05 * L, 0.5 + wag * 0.45, 0, Math.PI * 2);
    ctx.fill();
    fillEllipse(ctx, 0.34 * L, 0.02 * L, 0.09 * L, 0.065 * L, p.fin);

    fillEllipse(ctx, 0, 0.08 * L, 0.28 * L, 0.08 * L, p.fin);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0.02 * L, 0.3 * L, 0.2 * L, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.body;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = Math.max(1, L * 0.012);
    ctx.globalAlpha *= 0.6;
    for (const [x, y] of [[-0.14, -0.05], [0, -0.1], [0.14, -0.05]]) {
      ctx.beginPath();
      ctx.ellipse(x * L, y * L, 0.07 * L, 0.05 * L, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    drawEye(ctx, 0.37 * L, 0, 0.022 * L);
  },

  // Upright body with a curled tail, snout and a fluttering back fin
  seahorse(ctx, L, p, wag) {
    ctx.lineCap = "round";
    ctx.strokeStyle = p.body;
    ctx.lineWidth = 0.06 * L;
    ctx.beginPath();
    ctx.moveTo(0.02 * L, 0.1 * L);
    ctx.quadraticCurveTo(-0.08 * L, 0.3 * L, 0.02 * L, 0.38 * L);
    ctx.quadraticCurveTo(0.1 * L, 0.42 * L, 0.08 * L, 0.32 * L);
    ctx.stroke();

    ctx.globalAlpha *= 0.85;
    ctx.beginPath();
    ctx.ellipse(-0.1 * L, -0.02 * L, 0.04 * L * (1 + wag * 0.25), 0.08 * L, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.fin;
    ctx.fill();
    ctx.globalAlpha /= 0.85;

    fillEllipse(ctx, 0.01 * L, -0.02 * L, 0.1 * L, 0.16 * L, p.body);
    fillEllipse(ctx, 0.03 * L, 0, 0.05 * L, 0.1 * L, p.fin);
    fillEllipse(ctx, 0.01 * L, -0.27 * L, 0.08 * L, 0.07 * L, p.body);
    fillEllipse(ctx, 0.12 * L, -0.25 * L, 0.07 * L, 0.025 * L, p.body);

    ctx.fillStyle = p.accent;
    for (const x of [-0.04, 0.01, 0.06]) {
      ctx.beginPath();
      ctx.moveTo((x - 0.02) * L, -0.32 * L);
      ctx.lineTo(x * L, -0.38 * L);
      ctx.lineTo((x + 0.02) * L, -0.32 * L);
      ctx.closePath();
      ctx.fill();
    }

    drawEye(ctx, 0.03 * L, -0.28 * L, 0.025 * L);
  },

  // Torpedo body, tall tail, dorsal fin and a lighter belly
  shark(ctx, L, p, wag) {
    const w = wag * L * 0.05;
    ctx.fillStyle = p.body;
    ctx.beginPath();
    ctx.moveTo(-0.38 * L, 0);
    ctx.lineTo(-0.55 * L, -0.22 * L + w);
    ctx.lineTo(-0.47 * L, 0);
    ctx.lineTo(-0.52 * L, 0.12 * L + w);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0.02 * L, -0.1 * L);
    ctx.lineTo(-0.1 * L, -0.3 * L);
    ctx.lineTo(-0.14 * L, -0.08 * L);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0.12 * L, 0.06 * L);
    ctx.lineTo(0, 0.22 * L);
    ctx.lineTo(-0.02 * L, 0.07 * L);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0.45 * L, 0.02 * L);
    ctx.quadraticCurveTo(0.2 * L, -0.17 * L, -0.4 * L, -0.03 * L);
    ctx.lineTo(-0.4 * L, 0.04 * L);
    ctx.quadraticCurveTo(0.1 * L, 0.16 * L, 0.45 * L, 0.02 * L);
    ctx.closePath();
    ctx.fillStyle = p.body;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = p.fin;
    ctx.fillRect(-0.45 * L, 0.035 * L, 0.95 * L, 0.2 * L);
    ctx.restore();

    ctx.strokeStyle = p.accent;
    ctx.globalAlpha *= 0.5;
    ctx.lineWidth = Math.max(1, L * 0.01);
    for (const x of [0.17, 0.2, 0.23]) {
      ctx.beginPath();
      ctx.moveTo(x * L, -0.04 * L);
      ctx.lineTo((x - 0.01) * L, 0.03 * L);
      ctx.stroke();
    }
    ctx.globalAlpha /= 0.5;
    fillEllipse(ctx, 0.33 * L, -0.015 * L, 0.02 * L, 0.02 * L, p.accent);
  },

  // Seen from above: wide wings that flap, small horns in front, thin tail
  ray(ctx, L, p, wag) {
    const flap = 0.8 + wag * 0.2;
    ctx.strokeStyle = p.body;
    ctx.lineWidth = Math.max(1, L * 0.015);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.22 * L, 0);
    ctx.quadraticCurveTo(-0.42 * L, wag * 0.04 * L, -0.6 * L, wag * 0.06 * L);
    ctx.stroke();

    ctx.fillStyle = p.body;
    ctx.beginPath();
    ctx.moveTo(0.28 * L, 0);
    ctx.quadraticCurveTo(0.08 * L, -0.12 * L, -0.08 * L, -0.45 * L * flap);
    ctx.quadraticCurveTo(-0.12 * L, -0.12 * L, -0.25 * L, 0);
    ctx.quadraticCurveTo(-0.12 * L, 0.12 * L, -0.08 * L, 0.45 * L * flap);
    ctx.quadraticCurveTo(0.08 * L, 0.12 * L, 0.28 * L, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = p.fin;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(0.3 * L, side * 0.05 * L, 0.05 * L, 0.018 * L, side * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha *= 0.55;
    for (const [x, y] of [[0.05, -0.08], [0.05, 0.08], [-0.06, -0.16], [-0.06, 0.16]]) {
      fillEllipse(ctx, x * L, y * L, 0.025 * L, 0.025 * L, p.accent);
    }
    ctx.globalAlpha /= 0.55;
  },
};

// arrive: swimming in from a side when the fish are turned on
// leave: racing off to the nearest side when they're turned off
type FishMode = "swim" | "party" | "arrive" | "leave";

interface Fish {
  species: Species;
  palette: Palette;
  size: number;
  alpha: number;
  x: number;
  y: number;
  baseY: number;
  dir: 1 | -1;
  speed: number;
  bobAmp: number;
  bobFreq: number;
  wagSpeed: number;
  phase: number;
  // Facing and tilt, smoothed from the actual movement so turns look natural
  facing: 1 | -1;
  tilt: number;
  mode: FishMode;
  party: Party | null;
  slot: number; // position around the dance circle
  rushSpeed: number;
  arriveX: number; // where on screen an arriving fish settles into normal swimming
  arriveDelay: number; // seconds to wait before swimming in, so arrivals are staggered
  leaveDir: 1 | -1;
  leaveSpeed: number;
}

interface Party {
  x: number;
  y: number;
  members: number;
  startedAt: number;
  angle: number;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
}

interface Note {
  x: number;
  y: number;
  age: number;
  life: number;
  drift: number;
  glyph: string;
}

const PARTY_FRIENDS = 3;
const PARTY_GATHER_S = 1.4;
const PARTY_DANCE_S = 4.5;
const DANCE_SPIN = 2.4; // radians per second
const NOTE_GLYPHS = ["♪", "♫", "♬"];

// Links, buttons and form fields keep their normal clicks; fish only react to clicks on empty page areas
const INTERACTIVE_SELECTOR = "a, button, input, textarea, select, label, summary, [role='button'], [role='tab'], [contenteditable='true']";

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const makeFish = (species: Species, width: number, height: number, spreadAcross: boolean): Fish => {
  // Depth: far fish are smaller, slower and fainter, which gives a sense of space
  const depth = rand(0.45, 1);
  const traits = traitsOf(species);
  const size = rand(50, 95) * depth * traits.size;
  const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  const baseY = rand(height * 0.08, height * 0.92);
  return {
    species,
    palette: pick(PALETTES[species]),
    size,
    alpha: 0.45 + depth * 0.5,
    x: spreadAcross ? rand(0, width) : dir === 1 ? -size : width + size,
    y: baseY,
    baseY,
    dir,
    speed: rand(18, 45) * (0.6 + depth * 0.5) * traits.speed,
    bobAmp: rand(6, 18) * traits.bob,
    bobFreq: rand(0.4, 0.9),
    wagSpeed: rand(6, 10) * traits.wag,
    phase: rand(0, Math.PI * 2),
    facing: dir,
    tilt: 0,
    mode: "swim",
    party: null,
    slot: 0,
    rushSpeed: 0,
    arriveX: 0,
    arriveDelay: 0,
    leaveDir: dir,
    leaveSpeed: 0,
  };
};

const ARRIVE_MAX_SPEED = 340; // px/s while swimming in
const LEAVE_MAX_SPEED = 650; // px/s while racing off
const LEAVE_ACCELERATION = 1100; // px/s² so fish speed up as they flee

interface TankControls {
  enter: () => void;
  leave: () => void;
}

export default function FishTank({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<TankControls | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let fishes: Fish[] = [];
    const bubbles: Bubble[] = Array.from({ length: width < 768 ? 6 : 12 }, () => ({
      x: rand(0, width),
      y: rand(0, height),
      r: rand(1.5, 4),
      speed: rand(12, 30),
      phase: rand(0, Math.PI * 2),
    }));
    const notes: Note[] = [];

    let isOn = false;
    let bubbleAlpha = 0; // bubbles fade in and out with the fish
    let time = 0;
    let last = performance.now();
    let frameId = 0;
    let running = false;

    // ---------- Dance party ----------

    const startParty = (leader: Fish) => {
      // The clicked fish dashes off to a nearby open spot and its nearest friends join it there
      const angle = rand(0, Math.PI * 2);
      const distance = rand(110, 180);
      const party: Party = {
        x: clamp(leader.x + Math.cos(angle) * distance, 120, width - 120),
        y: clamp(leader.y + Math.sin(angle) * distance, 120, height - 120),
        members: 0,
        startedAt: time,
        angle: 0,
      };

      const friends = fishes
        .filter((f) => f !== leader && f.mode === "swim")
        .sort((a, b) => Math.hypot(a.x - leader.x, a.y - leader.y) - Math.hypot(b.x - leader.x, b.y - leader.y))
        .slice(0, PARTY_FRIENDS);

      [leader, ...friends].forEach((f, i) => {
        f.mode = "party";
        f.party = party;
        f.slot = i;
        f.rushSpeed = i === 0 ? 520 : rand(260, 340);
      });
      party.members = friends.length + 1;
    };

    // Switch a fish back to normal swimming from wherever it is, without a jump
    const resumeSwimming = (f: Fish) => {
      f.mode = "swim";
      f.party = null;
      f.baseY = clamp(f.y, height * 0.08, height * 0.92);
      f.phase = -time * f.bobFreq;
    };

    const endParty = (party: Party) => {
      for (const f of fishes) {
        if (f.party !== party) continue;
        f.dir = Math.random() < 0.5 ? 1 : -1;
        resumeSwimming(f);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reduceMotion || !isOn || event.button !== 0) return;
      const target = event.target as Element | null;
      if (target?.closest?.(INTERACTIVE_SELECTOR)) return;

      let hit: Fish | null = null;
      let best = Infinity;
      for (const f of fishes) {
        if (f.mode !== "swim") continue;
        const d = Math.hypot(event.clientX - f.x, event.clientY - f.y);
        if (d < f.size * 0.5 && d < best) {
          best = d;
          hit = f;
        }
      }
      if (hit) startParty(hit);
    };

    // ---------- Turning on and off ----------

    const createFishes = () => {
      // Cycle through the species in a shuffled order: every kind appears on large screens,
      // and small screens (fewer animals) get a different random mix each time
      const count = width < 768 ? 8 : 15;
      const order = [...SPECIES].sort(() => Math.random() - 0.5);
      return Array.from({ length: count }, (_, i) =>
        makeFish(order[i % order.length], width, height, false)
      ).sort((a, b) => a.size - b.size);
    };

    const sendIn = (f: Fish, delay: number) => {
      f.mode = "arrive";
      f.party = null;
      f.arriveX = rand(width * 0.08, width * 0.92);
      f.arriveDelay = delay;
      // Swim toward the settle spot, and keep that direction afterwards
      f.dir = f.arriveX >= f.x ? 1 : -1;
    };

    const enter = () => {
      isOn = true;
      if (reduceMotion) {
        fishes = createFishes();
        fishes.forEach((f) => {
          f.x = rand(width * 0.08, width * 0.92);
          f.y = f.baseY;
        });
        bubbleAlpha = 1;
        draw();
        return;
      }
      // Fish still racing off turn around and come back; otherwise a new school swims in
      const returning = fishes;
      returning.forEach((f) => sendIn(f, rand(0, 0.3)));
      // Top the school back up with new arrivals for any that already left
      const newcomers = createFishes().slice(returning.length);
      newcomers.forEach((f) => sendIn(f, rand(0, 1.1)));
      fishes = [...returning, ...newcomers].sort((a, b) => a.size - b.size);
      startLoop();
    };

    const leave = () => {
      isOn = false;
      if (reduceMotion) {
        fishes = [];
        notes.length = 0;
        bubbleAlpha = 0;
        ctx.clearRect(0, 0, width, height);
        return;
      }
      for (const f of fishes) {
        f.mode = "leave";
        f.party = null;
        f.leaveDir = f.x < width / 2 ? -1 : 1;
        f.leaveSpeed = Math.max(f.speed, 120);
      }
      startLoop();
    };

    // ---------- Simulation ----------

    const update = (dt: number) => {
      time += dt;
      bubbleAlpha = clamp(bubbleAlpha + (isOn ? dt : -dt * 1.5), 0, 1);
      const parties = new Set<Party>();

      for (let i = fishes.length - 1; i >= 0; i--) {
        const f = fishes[i];
        const prevX = f.x;
        const prevY = f.y;
        const bob = Math.sin(time * f.bobFreq + f.phase) * f.bobAmp;

        if (f.mode === "swim") {
          f.x += f.dir * f.speed * dt;
          f.y = f.baseY + bob;
          const margin = f.size;
          // Once a fish leaves the screen, a new one of the same kind enters from a random side
          if ((f.dir === 1 && f.x > width + margin) || (f.dir === -1 && f.x < -margin)) {
            fishes[i] = makeFish(f.species, width, height, false);
            continue;
          }
        } else if (f.mode === "arrive") {
          if (f.arriveDelay > 0) {
            f.arriveDelay -= dt;
            continue;
          }
          // Fast at first, easing out as it reaches its spot
          const dx = f.arriveX - f.x;
          const step = Math.max(f.speed, Math.min(ARRIVE_MAX_SPEED, Math.abs(dx) * 2.4)) * dt;
          f.x += Math.sign(dx) * Math.min(step, Math.abs(dx));
          f.y += (f.baseY + bob - f.y) * Math.min(1, dt * 4);
          if (Math.abs(f.arriveX - f.x) < 1) resumeSwimming(f);
        } else if (f.mode === "leave") {
          f.leaveSpeed = Math.min(LEAVE_MAX_SPEED, f.leaveSpeed + LEAVE_ACCELERATION * dt);
          f.x += f.leaveDir * f.leaveSpeed * dt;
          f.y += Math.sin(time * 6 + f.phase) * 20 * dt;
          if (f.x < -f.size * 1.5 || f.x > width + f.size * 1.5) {
            fishes.splice(i, 1);
            continue;
          }
        } else if (f.party) {
          const party = f.party;
          parties.add(party);
          // Spots around a circle that slowly spins and breathes in and out
          const radius = 55 + 12 * Math.sin(time * 3) + party.members * 6;
          const slotAngle = party.angle + (f.slot / party.members) * Math.PI * 2;
          const tx = party.x + Math.cos(slotAngle) * radius;
          const ty = party.y + Math.sin(slotAngle) * radius * 0.7;

          const dx = tx - f.x;
          const dy = ty - f.y;
          const dist = Math.hypot(dx, dy);
          const gathering = time - party.startedAt < PARTY_GATHER_S;
          const step = (gathering ? f.rushSpeed : 420) * dt;
          if (dist <= step) {
            f.x = tx;
            f.y = ty;
          } else {
            f.x += (dx / dist) * step;
            f.y += (dy / dist) * step;
          }
        }

        // Face and tilt along the actual movement
        const vx = (f.x - prevX) / dt;
        const vy = (f.y - prevY) / dt;
        if (Math.abs(vx) > 4) f.facing = vx > 0 ? 1 : -1;
        const targetTilt = traitsOf(f.species).tilts
          ? clamp(Math.atan2(vy, Math.max(Math.abs(vx), 1)) * 0.6, -0.6, 0.6)
          : 0;
        f.tilt += (targetTilt - f.tilt) * Math.min(1, dt * 8);
      }

      for (const party of parties) {
        const elapsed = time - party.startedAt;
        if (elapsed > PARTY_GATHER_S) party.angle += DANCE_SPIN * dt;
        if (elapsed > PARTY_GATHER_S && Math.random() < dt * 4) {
          notes.push({
            x: party.x + rand(-40, 40),
            y: party.y - rand(30, 60),
            age: 0,
            life: rand(1.2, 1.8),
            drift: rand(-12, 12),
            glyph: pick(NOTE_GLYPHS),
          });
        }
        if (elapsed > PARTY_GATHER_S + PARTY_DANCE_S) endParty(party);
      }

      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        n.age += dt;
        n.y -= 28 * dt;
        n.x += n.drift * dt;
        if (n.age > n.life) notes.splice(i, 1);
      }

      for (const b of bubbles) {
        b.y -= b.speed * dt;
        if (b.y < -10) {
          b.y = height + 10;
          b.x = rand(0, width);
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");

      if (bubbleAlpha > 0) {
        ctx.globalAlpha = bubbleAlpha;
        ctx.lineWidth = 1;
        ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.35)" : "rgba(30, 100, 160, 0.3)";
        for (const b of bubbles) {
          ctx.beginPath();
          ctx.arc(b.x + Math.sin(time * 1.5 + b.phase) * 4, b.y, b.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      for (const f of fishes) {
        // Dancing and fleeing fish beat their tails faster
        const fast = f.mode === "party" || f.mode === "leave";
        const wagRate = fast ? f.wagSpeed * 2 : f.wagSpeed;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(f.facing, 1);
        ctx.rotate(f.tilt);
        ctx.globalAlpha = f.mode === "party" ? Math.min(1, f.alpha + 0.2) : f.alpha;
        DRAW[f.species](ctx, f.size, f.palette, Math.sin(time * wagRate + f.phase));
        ctx.restore();
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 20px system-ui, sans-serif";
      for (const n of notes) {
        ctx.globalAlpha = Math.max(0, 1 - n.age / n.life);
        ctx.fillStyle = isDark ? "#4de9d2" : "#0d9488";
        ctx.fillText(n.glyph, n.x, n.y);
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      update(dt);
      draw();
      // Once everything has swum away and faded, stop animating entirely
      if (!isOn && fishes.length === 0 && notes.length === 0 && bubbleAlpha === 0) {
        running = false;
        ctx.clearRect(0, 0, width, height);
        return;
      }
      frameId = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      if (running) return;
      running = true;
      last = performance.now();
      frameId = requestAnimationFrame(frame);
    };

    const onResize = () => {
      resize();
      if (reduceMotion && isOn) draw();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointerdown", onPointerDown);

    controlsRef.current = { enter, leave };

    return () => {
      controlsRef.current = null;
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  // Swim in when turned on, race off when turned off
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (active) controls.enter();
    else controls.leave();
  }, [active]);

  return <canvas ref={canvasRef} className="fish-tank" aria-hidden="true" />;
}
