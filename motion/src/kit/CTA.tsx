import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, GOLD_GRADIENT } from './tokens';
import { useEnter } from './motion';

type Props = {
  label: string;
  sub?: string;
  delay?: number;
  size?: number;
};

/** Gold CTA button (DESIGN.md gold gradient) with a shimmer sweep + soft pulse. */
export const CTA: React.FC<Props> = ({ label, sub, delay = 0, size = 52 }) => {
  const frame = useCurrentFrame();
  const p = useEnter(delay, 'snap');
  const t = frame - delay;
  const sweep = interpolate(t % 50, [8, 36], [-40, 140], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const glow = 0.5 + 0.5 * Math.sin(t / 9);
  return (
    <div style={{ textAlign: 'center', fontFamily: FONT }}>
      <div
        style={{
          display: 'inline-block',
          position: 'relative',
          overflow: 'hidden',
          background: GOLD_GRADIENT,
          color: C.bg,
          fontWeight: 900,
          fontSize: size,
          letterSpacing: -0.5,
          padding: `${size * 0.55}px ${size * 1.2}px`,
          borderRadius: size * 0.5,
          opacity: p,
          transform: `translateY(${(1 - p) * 40}px) scale(${0.9 + 0.1 * p})`,
          boxShadow: `0 0 ${40 + glow * 50}px ${C.gold}${Math.round(40 + glow * 50).toString(16)}`,
        }}
      >
        {label}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${sweep}%`,
            width: '30%',
            background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.65), transparent)',
            transform: 'skewX(-20deg)',
          }}
        />
      </div>
      {sub && (
        <div
          style={{
            marginTop: 30,
            fontSize: size * 0.6,
            fontWeight: 600,
            color: C.t2,
            opacity: p,
            letterSpacing: 0.5,
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};
