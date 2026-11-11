import React from 'react';
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { C } from './tokens';

type Props = { count?: number; color?: string; opacity?: number };

/** Slow-falling gold specks — a quiet festive/Q4 layer. Deterministic (seeded). */
export const Sparkles: React.FC<Props> = ({ count = 60, color = C.goldLite, opacity = 0.7 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: count }, (_, i) => {
        const size = 2 + random(`s${i}`) * 5;
        const speed = 0.4 + random(`v${i}`) * 1.1;
        const x0 = random(`x${i}`) * width;
        const y = ((random(`y${i}`) * (height + 40) + frame * speed) % (height + 40)) - 20;
        const x = x0 + Math.sin(frame / 40 + i) * 18;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / (12 + (i % 7) * 3) + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: 99,
              background: color,
              opacity: opacity * tw * (size / 7),
              boxShadow: `0 0 ${size * 3}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
