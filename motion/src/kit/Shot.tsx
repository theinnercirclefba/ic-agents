// Shot = one scene on the master timeline with velocity-matched seams.
// Rules (motion-doctrine + cut-the-curve): the cut lands mid-motion on BOTH
// sides, zero overlap (one shot visible per frame), exit/entry share axis,
// direction and speed via mirrored eases, partial travel (~12% of frame),
// blur 10px for text-scale, 18px for full-frame surfaces. The persistent
// background lives outside Shots, so a frame is never empty.
import React from 'react';
import { Easing, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { P, lerp, prog } from './motion';

export type Seam =
  | 'none'
  | 'curveLeft' // default boundary — the film's current
  | 'curveUp' // elevation / reveal
  | 'zoom' // push: everything grows
  | 'inverse' // pull: everything shrinks (arrival)
  | 'rack' // rack-focus blur cut (visible flourish)
  | 'whip'; // whip-pan: fast directional smear (LEFT), cut at peak velocity

const DUR = {
  curveLeft: [10, 12],
  curveUp: [10, 12],
  zoom: [6, 15],
  inverse: [6, 15],
  rack: [8, 12],
  whip: [9, 12],
  none: [0, 0],
} as const; // [exit, entry] frames

type Props = {
  from: number;
  to: number;
  enter?: Seam;
  exit?: Seam;
  /** Full-bleed surface (bigger blur peak). */
  surface?: boolean;
  children: React.ReactNode;
  name?: string;
};

const WHIP_EASE = Easing.bezier(0.7, 0, 0.2, 1);

const seamStyle = (seam: Seam, phase: 'exit' | 'entry', t: number, surface: boolean, travel: number) => {
  // t: 0→1 through the exit (ending at cut) or entry (starting at cut)
  const blurPeak = surface ? 18 : 10;
  let x = 0,
    y = 0,
    s = 1,
    sx = 1,
    o = 1,
    b = 0;
  if (seam === 'curveLeft' || seam === 'curveUp') {
    const d = travel;
    if (phase === 'exit') {
      const k = P.in4(t);
      const v = -d * k;
      seam === 'curveLeft' ? (x = v) : (y = v);
      o = 1 - Math.min(1, t * 1.05); // dies right at the cut
      b = 8 * k;
    } else {
      const k = P.out4(t);
      const v = d * (1 - k);
      seam === 'curveLeft' ? (x = v) : (y = v);
      o = lerp(0.35, 1, Math.min(1, t * 2));
      b = 8 * (1 - k);
    }
  } else if (seam === 'zoom') {
    if (phase === 'exit') {
      s = lerp(1, 1.2, P.in3(t));
      b = blurPeak * t;
      o = lerp(1, 0.15, t);
    } else {
      const k = P.expoOut(t);
      s = lerp(0.75, 1, k);
      b = blurPeak * (1 - k);
      o = lerp(0.15, 1, k);
    }
  } else if (seam === 'inverse') {
    if (phase === 'exit') {
      s = lerp(1, 0.8, P.in3(t));
      b = blurPeak * t;
      o = lerp(1, 0.15, t);
    } else {
      const k = P.expoOut(t);
      s = lerp(1.25, 1, k);
      b = blurPeak * (1 - k);
      o = lerp(0.15, 1, k);
    }
  } else if (seam === 'whip') {
    // Adapted from Remocn "whip-pan" (MIT, Copyright (c) 2026 Remocn,
    // github.com/kapishdima/remocn): eased travel, velocity = sin(π·travel),
    // directional stretch + blur proportional to velocity. Split into a
    // zero-overlap cut: exit runs the first half of the travel, entry the second.
    const full = (travel / 0.12) * 1.1; // 110% of frame width
    const eased = WHIP_EASE(phase === 'exit' ? t * 0.5 : 0.5 + t * 0.5);
    const vel = Math.sin(Math.PI * eased);
    x = phase === 'exit' ? -eased * full : (1 - eased) * full;
    sx = 1 + vel * 0.12;
    b = Math.min(20, vel * 22);
  } else if (seam === 'rack') {
    const peak = surface ? 16 : 12;
    if (phase === 'exit') {
      const k = P.in2(t);
      b = peak * k;
      s = lerp(1, 1.04, k);
    } else {
      const k = P.out2(t);
      b = peak * (1 - k);
      s = lerp(1.04, 1, k);
    }
  }
  return { x, y, s, sx, o, b };
};

export const Shot: React.FC<Props> = ({ from, to, enter = 'none', exit = 'none', surface = false, children, name }) => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const travel = width * 0.12;
  const [, entryDur] = DUR[enter];
  const [exitDur] = DUR[exit];
  let st = { x: 0, y: 0, s: 1, sx: 1, o: 1, b: 0 };
  if (enter !== 'none' && f < from + entryDur) st = seamStyle(enter, 'entry', prog(f, from, from + entryDur), surface, travel);
  if (exit !== 'none' && f >= to - exitDur) st = seamStyle(exit, 'exit', prog(f, to - exitDur, to), surface, travel);
  return (
    <Sequence from={from} durationInFrames={to - from} name={name}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: st.o,
          transform: `translate(${st.x}px, ${st.y}px) scale(${st.s * st.sx}, ${st.s})`,
          filter: st.b > 0.3 ? `blur(${st.b}px)` : undefined,
        }}
      >
        {children}
      </div>
    </Sequence>
  );
};
