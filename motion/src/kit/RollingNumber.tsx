// Rolling digit ticker: each place value rolls like an odometer, higher places
// fade/rise in as the count reaches them.
// Adapted from Remocn "rolling-number" (MIT, Copyright (c) 2026 Remocn,
// github.com/kapishdima/remocn). Changes: local Inter (no Google Fonts network
// load), explicit delay/duration frame range, thousands separators as commas,
// gold-gradient option (clipped per glyph).
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { FONT } from './tokens';

const COUNT_EASING = Easing.out(Easing.poly(4));
const REVEAL_BAND = 0.4;
const REVEAL_EASING = Easing.inOut(Easing.sin);

const placeReveal = (current: number, place: number) =>
  place === 0
    ? 1
    : interpolate(current, [10 ** place * REVEAL_BAND, 10 ** place], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: REVEAL_EASING });

const ink = (color: string, gradient?: string): React.CSSProperties =>
  gradient ? { background: gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : { color };

const DigitColumn: React.FC<{ value: number; size: number; reveal: number; paint: React.CSSProperties }> = ({ value, size, reveal, paint }) => {
  const cell = size * 1.1;
  return (
    <span style={{ display: 'inline-block', overflow: 'hidden', height: cell, width: '0.62em', verticalAlign: 'top', textAlign: 'center', opacity: reveal, transform: `translateY(${(1 - reveal) * size * 0.32}px)` }}>
      <span style={{ display: 'flex', flexDirection: 'column', transform: `translateY(${-value * cell}px)` }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => (
          <span key={i} style={{ height: cell, lineHeight: `${cell}px`, ...paint }}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
};

export const RollingNumber: React.FC<{
  to: number;
  from?: number;
  delay?: number;
  duration?: number;
  size?: number;
  color?: string;
  gradient?: string;
  weight?: number;
  style?: React.CSSProperties;
}> = ({ to, from = 0, delay = 0, duration = 46, size = 200, color = '#111', gradient, weight = 900, style }) => {
  const f = useCurrentFrame();
  const e = interpolate(f, [delay, delay + duration], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: COUNT_EASING });
  const start = Math.max(0, Math.round(from));
  const end = Math.max(0, Math.round(to));
  const current = start + e * (end - start);
  const digits = String(Math.max(start, end)).length;
  const paint = ink(color, gradient);
  const cells: React.ReactNode[] = [];
  for (let place = 0; place < digits; place++) {
    if (place > 0 && place % 3 === 0) {
      cells.unshift(
        <span key={`c${place}`} style={{ display: 'inline-block', width: '0.3em', height: size * 1.1, lineHeight: `${size * 1.1}px`, opacity: placeReveal(current, place), ...paint }}>
          ,
        </span>,
      );
    }
    // odometer carry: a place rolls only while the place below goes 9 → 0
    const unit = 10 ** place;
    const carry = place === 0 ? current % 1 : Math.max(0, (current % unit) - (unit - 1));
    const v = (Math.floor(current / unit) % 10) + carry;
    cells.unshift(<DigitColumn key={place} value={v} size={size} reveal={placeReveal(current, place)} paint={paint} />);
  }
  return (
    <span
      style={{
        display: 'inline-flex',
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: -size * 0.02,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
        ...style,
      }}
    >
      {cells}
    </span>
  );
};
