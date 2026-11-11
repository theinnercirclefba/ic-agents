// Shared motion presets — every scene moves with these so the whole ad feels
// like one product. Brand rule (DESIGN.md): ease-out-quint, no bounce, no
// elastic. So all springs here are critically/over-damped: they arrive fast and
// settle without overshoot.
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const EASE = Easing.bezier(0.16, 1, 0.3, 1); // ease-out-quint (brand)
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0); // for exits

export const SPRINGS = {
  /** Default entrance — cards, headlines. ~0.6s to settle. */
  settle: { damping: 200, stiffness: 120, mass: 1 },
  /** Snappier — notifications, chips, small UI. ~0.4s. */
  snap: { damping: 200, stiffness: 260, mass: 0.8 },
  /** Heavy — phone mockup, big hero objects. ~0.9s. */
  heavy: { damping: 200, stiffness: 70, mass: 1.4 },
} as const;
export type SpringName = keyof typeof SPRINGS;

/** 0→1 progress for an entrance starting at `delay` frames. */
export const useEnter = (delay = 0, preset: SpringName = 'settle') => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: SPRINGS[preset] });
};

/** 0→1 progress for an exit starting at `start` and lasting `dur` frames. */
export const useExit = (start: number, dur = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN,
  });
};

/** Clamped interpolate with the brand ease. */
export const ease = (frame: number, input: [number, number], output: [number, number]) =>
  interpolate(frame, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });

/** Standard "rise in" style: translateY + fade + slight blur, driven by p (0→1). */
export const riseStyle = (p: number, distance = 40): React.CSSProperties => ({
  opacity: p,
  transform: `translateY(${(1 - p) * distance}px)`,
  filter: p < 0.98 ? `blur(${(1 - p) * 8}px)` : undefined,
});

export type Dir = 'up' | 'down' | 'left' | 'right';
export const dirVector = (d: Dir): [number, number] =>
  d === 'up' ? [0, 1] : d === 'down' ? [0, -1] : d === 'left' ? [1, 0] : [-1, 0];

// Pacing helpers — think in seconds, render in frames.
export const sec = (s: number, fps = 30) => Math.round(s * fps);

// GSAP-style curves (used by the seam helpers; numbers from cut-the-curve).
export const P = {
  in4: (t: number) => t * t * t * t,
  out4: (t: number) => 1 - Math.pow(1 - t, 4),
  in3: (t: number) => t * t * t,
  in2: (t: number) => t * t,
  out2: (t: number) => 1 - (1 - t) * (1 - t),
  expoOut: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOut3: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
/** progress 0→1 of frame within [a, b] */
export const prog = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Nudge curve (cut-the-curve §7): slow-fast-slow group slide.
 * 10% distance in the first 20% of time (power3.in), 65% in the next 18%
 * (linear burst), 25% over the last 62% (power4.out tail). t, return: 0→1.
 */
export const nudge = (t: number) => {
  t = clamp01(t);
  if (t < 0.2) return 0.1 * P.in3(t / 0.2);
  if (t < 0.38) return 0.1 + 0.65 * ((t - 0.2) / 0.18);
  return 0.75 + 0.25 * P.out4((t - 0.38) / 0.62);
};
