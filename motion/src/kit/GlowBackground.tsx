import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C } from './tokens';

type Props = {
  /** Accent colour of the drifting glow. */
  color?: string;
  /** 0–1 glow strength. */
  intensity?: number;
  /** Show the faint perspective grid. */
  grid?: boolean;
  /** Where the glow sits (percent). It drifts gently around this point. */
  focus?: [number, number];
};

/** Dark brand backdrop: slow-drifting gold glow, faint grid, vignette, grain. */
export const GlowBackground: React.FC<Props> = ({
  color = C.gold,
  intensity = 1,
  grid = true,
  focus = [50, 42],
}) => {
  const f = useCurrentFrame();
  const x = focus[0] + 10 * Math.sin(f / 70);
  const y = focus[1] + 6 * Math.cos(f / 90);
  const a = Math.round(0.24 * intensity * 255)
    .toString(16)
    .padStart(2, '0');
  const b = Math.round(0.1 * intensity * 255)
    .toString(16)
    .padStart(2, '0');
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at ${x}% ${y}%, ${color}${a}, transparent 70%),
                       radial-gradient(ellipse 60% 35% at ${100 - x}% ${95 - y / 2}%, ${C.blue}${b}, transparent 70%)`,
        }}
      />
      {grid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${C.t1}0a 1px, transparent 1px), linear-gradient(90deg, ${C.t1}0a 1px, transparent 1px)`,
            backgroundSize: '90px 90px',
            backgroundPosition: `0 ${(f * 0.6) % 90}px`,
            maskImage: 'radial-gradient(ellipse 80% 60% at 50% 45%, black, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 45%, black, transparent 80%)',
          }}
        />
      )}
      <AbsoluteFill
        style={{ background: 'radial-gradient(ellipse 90% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.75))' }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.05,
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </AbsoluteFill>
  );
};
