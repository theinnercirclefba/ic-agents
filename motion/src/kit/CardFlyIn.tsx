import React from 'react';
import { C } from './tokens';
import { Dir, SpringName, dirVector, useEnter, useExit } from './motion';

type Props = {
  children: React.ReactNode;
  delay?: number;
  from?: Dir;
  distance?: number;
  preset?: SpringName;
  /** Slight 3D tilt that straightens as it lands. */
  tilt?: boolean;
  exitAt?: number;
  style?: React.CSSProperties;
};

/** Wraps any card/UI and flies it in on a brand spring (no overshoot). */
export const CardFlyIn: React.FC<Props> = ({
  children,
  delay = 0,
  from = 'up',
  distance = 260,
  preset = 'settle',
  tilt = true,
  exitAt,
  style,
}) => {
  const p = useEnter(delay, preset);
  const x = useExit(exitAt ?? 1e9, 10);
  const [dx, dy] = dirVector(from);
  const rest = 1 - p;
  return (
    <div
      style={{
        perspective: 1600,
        ...style,
      }}
    >
      <div
        style={{
          opacity: Math.min(1, p * 1.4) * (1 - x),
          transform: `translate(${dx * distance * rest}px, ${dy * distance * rest - x * 60}px)
                      ${tilt ? `rotateX(${dy * 18 * rest}deg) rotateY(${-dx * 18 * rest}deg)` : ''}
                      scale(${0.92 + 0.08 * p - x * 0.05})`,
          filter: rest > 0.03 ? `blur(${rest * 10}px)` : undefined,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Standard IC card surface (DESIGN.md: 18px radius, border not shadow, optional gold glow). */
export const Card: React.FC<{ children: React.ReactNode; glow?: boolean; style?: React.CSSProperties }> = ({
  children,
  glow,
  style,
}) => (
  <div
    style={{
      background: `linear-gradient(180deg, ${C.surface2}, ${C.surface})`,
      border: `2px solid ${glow ? `${C.gold}55` : C.borderHi}`,
      borderRadius: 32,
      padding: 44,
      boxShadow: glow ? `0 0 80px ${C.gold}22, 0 30px 80px rgba(0,0,0,0.6)` : '0 30px 80px rgba(0,0,0,0.55)',
      ...style,
    }}
  >
    {children}
  </div>
);
