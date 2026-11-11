import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import { Theme } from './tokens';

// Six pre-built grain tiles (different turbulence seeds). Cycling them every 2
// frames gives a live film-grain shimmer instead of a frozen texture.
const GRAIN = Array.from(
  { length: 6 },
  (_, s) =>
    `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' seed='${s + 1}' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
);

/**
 * Persistent stage ground for a whole film (never cut, never empty): a soft
 * multi-blob gradient that drifts organically (@remotion/noise simplex noise
 * rather than sine loops), plus animated film grain. Light theme = warm
 * cream/lilac/peach "reference reel" look; dark theme = IC black + gold glow.
 * speed=0 → fully static (carousel stills).
 */
export const AiryBackground: React.FC<{ theme: Theme; speed?: number; grain?: boolean }> = ({ theme, speed = 1, grain = true }) => {
  const f = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const [a, b, c] = theme.blobs;
  const blob = (color: string, x: number, y: number, r: number) =>
    `radial-gradient(circle ${r}px at ${x}px ${y}px, ${color}, transparent 70%)`;
  // organic drift: each blob wanders on its own noise field
  const n = (seed: string, k: number) => noise2D(seed, f * 0.0045, k);
  const grainIdx = speed === 0 ? 0 : Math.floor(f / 2) % GRAIN.length;
  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background: [
            blob(a, width * (0.72 + 0.09 * n('ax', 0)), height * (0.18 + 0.07 * n('ay', 1)), width * (0.42 + 0.04 * n('ar', 2))),
            blob(b, width * (0.15 + 0.08 * n('bx', 3)), height * (0.75 + 0.07 * n('by', 4)), width * (0.5 + 0.04 * n('br', 5))),
            blob(c, width * (0.45 + 0.12 * n('cx', 6)), height * (0.95 + 0.05 * n('cy', 7)), width * (0.38 + 0.04 * n('cr', 8))),
          ].join(','),
        }}
      />
      {grain && (
        <AbsoluteFill
          style={{
            opacity: theme.name !== 'dark' ? 0.07 : 0.06,
            mixBlendMode: theme.name !== 'dark' ? 'multiply' : 'normal',
            backgroundImage: GRAIN[grainIdx],
          }}
        />
      )}
    </AbsoluteFill>
  );
};
