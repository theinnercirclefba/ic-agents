import React from 'react';

type Props = {
  /** Cards, each already rendered at `cardW` wide. */
  items: React.ReactNode[];
  cardW: number;
  cardH: number;
  /** Ring rotation in degrees (drive it from the frame in the parent). */
  rotation: number;
  /** Gap factor between cards around the ring (1 = touching). */
  spacing?: number;
  /** Camera tilt: negative looks down onto the ring. */
  tilt?: number;
  perspective?: number;
  /** Colour the far cards fade toward (match the background). */
  fog?: string;
};

/**
 * Cards on a cylinder rotating about the vertical axis — the "website carousel"
 * from the reference reel. Front card sits at z=0 so it can be matched to a
 * flat full-frame shot for a seamless pull-back.
 */
export const Carousel3D: React.FC<Props> = ({
  items,
  cardW,
  cardH,
  rotation,
  spacing = 1.12,
  tilt = -7,
  perspective = 2200,
  fog = 'rgba(247,242,234,1)',
}) => {
  const n = items.length;
  const step = 360 / n;
  const R = (n * cardW * spacing) / (2 * Math.PI);
  return (
    <div style={{ width: cardW, height: cardH, perspective, perspectiveOrigin: '50% 30%' }}>
      <div style={{ position: 'relative', width: cardW, height: cardH, transformStyle: 'preserve-3d', transform: `rotateX(${tilt}deg) translateZ(${-R}px)` }}>
        {items.map((item, i) => {
          let a = (((rotation + i * step) % 360) + 540) % 360 - 180; // −180..180
          const cos = Math.cos((a * Math.PI) / 180);
          if (cos < -0.05) return null; // behind the ring
          const fade = Math.max(0, Math.min(1, (1 - cos) * 1.1));
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                inset: 0,
                transform: `rotateY(${a}deg) translateZ(${R}px)`,
                backfaceVisibility: 'hidden',
                opacity: Math.min(1, (cos + 0.05) * 3),
              }}
            >
              {item}
              <div style={{ position: 'absolute', inset: 0, background: fog, opacity: fade * 0.55, borderRadius: 14, pointerEvents: 'none' }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
