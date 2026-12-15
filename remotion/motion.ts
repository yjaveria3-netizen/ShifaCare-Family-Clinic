import type React from "react";
import { Easing, interpolate, random, spring } from "remotion";
import { FPS } from "./data/demoScenario";

/** Spring presets used everywhere so the whole film feels consistent. */
export const SPRING = {
  soft: { damping: 20, stiffness: 120, mass: 1 },
  snappy: { damping: 14, stiffness: 180, mass: 1 },
  /** Only for success moments. */
  bouncy: { damping: 10, stiffness: 140, mass: 1 },
} as const;
export type SpringName = keyof typeof SPRING;

export const EASE = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.45, 0, 0.15, 1),
  overshoot: Easing.bezier(0.34, 1.4, 0.64, 1),
};

/** Spring 0 -> 1 starting at `delay`. Safe for negative frames. */
export const sp = (frame: number, delay = 0, preset: SpringName = "soft", durationInFrames?: number) => {
  const f = frame - delay;
  if (f <= 0) return 0;
  return spring({ frame: f, fps: FPS, config: SPRING[preset], durationInFrames });
};

/** Eased ramp 0 -> 1 between two frames. */
export const ramp = (frame: number, start: number, end: number, easing: (t: number) => number = EASE.inOut) =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** 1 -> 0 ramp (for exits). */
export const rampOut = (frame: number, start: number, end: number, easing: (t: number) => number = EASE.inOut) =>
  1 - ramp(frame, start, end, easing);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Standard entrance: slide up 24px + fade + scale 0.96 -> 1 with a spring. */
export const enterStyle = (
  frame: number,
  delay = 0,
  preset: SpringName = "soft",
  dy = 24,
): React.CSSProperties => {
  const p = sp(frame, delay, preset);
  const o = clamp01(p * 1.6);
  return {
    opacity: o,
    transform: `translateY(${(1 - p) * dy}px) scale(${0.96 + 0.04 * p})`,
    willChange: "transform, opacity",
  };
};

/** Frames of delay for the i-th item of a staggered list (6-8 frames per item). */
export const stagger = (i: number, step = 7) => i * step;

/** Smooth count-up integer. */
export const countUp = (frame: number, start: number, duration: number, from: number, to: number) =>
  Math.round(lerp(from, to, ramp(frame, start, start + duration, EASE.out)));

/** Looping 0..1..0 sine pulse. */
export const pulse = (frame: number, period = 90, phase = 0) =>
  0.5 - 0.5 * Math.cos(((frame + phase) / period) * Math.PI * 2);

/** Damped horizontal shake: `osc` oscillations, `amp` px peak, over `dur` frames. */
export const shakeX = (frame: number, start: number, amp = 8, osc = 3, dur = 26) => {
  const f = frame - start;
  if (f < 0 || f > dur) return 0;
  const t = f / dur;
  return Math.sin(t * Math.PI * 2 * osc) * amp * (1 - t);
};

/** Quadratic bezier point. */
export const bezier2 = (p0: number, p1: number, p2: number, t: number) =>
  (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;

// ---------------------------------------------------------------------------
// Typing (variable keystroke timing, one mid-sentence pause)
// ---------------------------------------------------------------------------

export type TypingSchedule = {
  /** frame (absolute, same scale as `frame`) at which each character i becomes visible */
  at: number[];
  start: number;
  end: number;
  pauseAfterIndex: number;
};

/**
 * Builds keystroke times so that the whole text finishes exactly at `end` (if provided),
 * with irregular timing and one natural pause around the middle.
 */
export const typingSchedule = (text: string, start: number, end: number, seed = "type"): TypingSchedule => {
  const n = text.length;
  const pauseAfterIndex = Math.floor(n * 0.55);
  // raw weights per char
  const weights: number[] = [];
  for (let i = 0; i < n; i++) {
    let w = 0.7 + random(`${seed}-${i}`) * 0.9; // 0.7 .. 1.6
    if (text[i] === " ") w *= 1.15;
    if (text[i] === "," || text[i] === ".") w *= 1.6;
    if (i === pauseAfterIndex) w += 9; // the mid-sentence pause
    weights.push(w);
  }
  const total = weights.reduce((a, b) => a + b, 0);
  const span = end - start;
  const at: number[] = [];
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += weights[i];
    at.push(start + (acc / total) * span);
  }
  return { at, start, end, pauseAfterIndex };
};

export const typedChars = (frame: number, sch: TypingSchedule) => {
  let c = 0;
  for (let i = 0; i < sch.at.length; i++) if (frame >= sch.at[i]) c = i + 1;
  return c;
};

// ---------------------------------------------------------------------------
// Camera: slow continuous drift + zoom, and smart zoom cues
// ---------------------------------------------------------------------------

export type ZoomCue = {
  at: number;
  /** frames to hold at full zoom (after the ease-in) */
  hold: number;
  scale?: number;
  /** focal point in page space */
  cx: number;
  cy: number;
  inDur?: number;
  outDur?: number;
};

export const cameraStyle = (frame: number, len: number, seed = 0): { scale: number; x: number; y: number } => {
  const t = clamp01(frame / len);
  return {
    scale: 1 + 0.04 * EASE.soft(t),
    x: Math.sin(t * Math.PI * 1.2 + seed) * 5,
    y: Math.cos(t * Math.PI * 0.9 + seed) * 3,
  };
};

/** Returns {scale, ox, oy}: scale about origin (ox, oy) in page space. */
export const smartZoom = (frame: number, cues: ZoomCue[], W = 1920, H = 1080) => {
  let best = { scale: 1, ox: W / 2, oy: H / 2, amount: 0 };
  for (const cue of cues) {
    const target = cue.scale ?? 1.25;
    const inDur = cue.inDur ?? 28;
    const outDur = cue.outDur ?? 32;
    const inP = ramp(frame, cue.at, cue.at + inDur, EASE.inOut);
    const outP = ramp(frame, cue.at + inDur + cue.hold, cue.at + inDur + cue.hold + outDur, EASE.inOut);
    const amount = inP * (1 - outP);
    if (amount > best.amount) {
      // Place the focal point 55% of the way toward the viewport center once zoomed.
      const fx = lerp(cue.cx, W / 2, 0.55);
      const fy = lerp(cue.cy, H / 2, 0.55);
      let ox = (target * cue.cx - fx) / (target - 1);
      let oy = (target * cue.cy - fy) / (target - 1);
      ox = Math.min(W, Math.max(0, ox));
      oy = Math.min(H, Math.max(0, oy));
      best = { scale: 1 + (target - 1) * amount, ox, oy, amount };
    }
  }
  return best;
};

/** SVG stroke-dashoffset helper: returns style props to draw a path of length `len` at progress p. */
export const strokeDraw = (len: number, p: number): React.CSSProperties => ({
  strokeDasharray: len,
  strokeDashoffset: len * (1 - clamp01(p)),
});
