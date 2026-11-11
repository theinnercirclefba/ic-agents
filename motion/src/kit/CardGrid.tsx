import React from 'react';
import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { SPRINGS } from './motion';

type Props = {
  items: React.ReactNode[];
  columns?: number;
  gap?: number;
  delay?: number;
  /** Frames between each card. */
  stagger?: number;
  /** 'wave' staggers by diagonal distance from top-left; 'linear' by index. */
  order?: 'wave' | 'linear' | 'center';
  width?: number;
};

/** Grid of cards that pop in with a staggered spring. */
export const CardGrid: React.FC<Props> = ({
  items,
  columns = 3,
  gap = 24,
  delay = 0,
  stagger = 3,
  order = 'wave',
  width = 920,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = Math.ceil(items.length / columns);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap, width }}>
      {items.map((item, i) => {
        const r = Math.floor(i / columns);
        const c = i % columns;
        const rank =
          order === 'linear'
            ? i
            : order === 'center'
              ? Math.abs(r - (rows - 1) / 2) + Math.abs(c - (columns - 1) / 2)
              : r + c;
        const p = spring({ frame: frame - delay - rank * stagger, fps, config: SPRINGS.snap });
        return (
          <div
            key={i}
            style={{
              opacity: p,
              transform: `translateY(${(1 - p) * 50}px) scale(${0.85 + 0.15 * p})`,
            }}
          >
            {item}
          </div>
        );
      })}
    </div>
  );
};
