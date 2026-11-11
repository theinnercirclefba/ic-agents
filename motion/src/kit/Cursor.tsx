import React from 'react';
import { useCurrentFrame } from 'remotion';
import { P, lerp, prog } from './motion';

export type CursorKey = { f: number; x: number; y: number };

type Props = {
  /** Path keyframes in frames (local) and px. First key should be off-screen (below). */
  path: CursorKey[];
  /** Frames where it clicks (tap: 3f compress, 7f release — 1:2 ratio). */
  clicks?: number[];
  size?: number;
  dark?: boolean;
};

/**
 * Oversized macOS cursor — the eye-carrier. Enters from off-screen, glides
 * (power3.out) between keys, tip-targets, taps. ~7% of frame width.
 * The click is the CAUSE: start the next beat on the click frame.
 */
export const Cursor: React.FC<Props> = ({ path, clicks = [], size = 134, dark = false }) => {
  const f = useCurrentFrame();
  let x = path[0].x;
  let y = path[0].y;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    if (f >= a.f) {
      const t = 1 - Math.pow(1 - prog(f, a.f, b.f), 3);
      x = lerp(a.x, b.x, t);
      y = lerp(a.y, b.y, t);
    }
  }
  let s = 1;
  for (const c of clicks) {
    if (f >= c && f < c + 3) s = lerp(1, 0.84, P.in2(prog(f, c, c + 3)));
    else if (f >= c + 3 && f < c + 10) s = lerp(0.84, 1, P.out2(prog(f, c + 3, c + 10)));
  }
  // tip is at (21%, 14%) of the box — position the box so the TIP lands on (x, y)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{
        position: 'absolute',
        left: x - size * 0.21,
        top: y - size * 0.14,
        transform: `scale(${s})`,
        transformOrigin: '21% 14%',
        filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.3))',
        zIndex: 50,
        pointerEvents: 'none',
      }}
    >
      <path
        d="M5 3.2v15.6l4.1-3.9 2.6 6 2.7-1.2-2.6-5.9h5.7z"
        fill={dark ? '#1c1c1c' : '#fff'}
        stroke={dark ? '#fff' : '#000'}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </svg>
  );
};

/** Expanding ring at a click point (fires on the click frame). */
export const ClickRipple: React.FC<{ at: number; x: number; y: number; color?: string }> = ({ at, x, y, color = '#D4AF37' }) => {
  const f = useCurrentFrame();
  const t = prog(f, at, at + 16);
  if (f < at || t >= 1) return null;
  const r = lerp(10, 120, P.out4(t));
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: 999,
        border: `4px solid ${color}`,
        opacity: 1 - t,
        zIndex: 49,
      }}
    />
  );
};
