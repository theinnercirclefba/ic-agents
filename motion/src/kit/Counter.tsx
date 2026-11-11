import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, GOLD_GRADIENT } from './tokens';
import { EASE } from './motion';

type Props = {
  to: number;
  from?: number;
  delay?: number;
  /** Frames to count over. */
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  size?: number;
  gold?: boolean;
  color?: string;
  style?: React.CSSProperties;
};

/** Counts a number up with the brand ease. Tabular digits so it doesn't jitter. */
export const Counter: React.FC<Props> = ({
  to,
  from = 0,
  delay = 0,
  duration = 36,
  decimals = 0,
  prefix = '',
  suffix = '',
  size = 160,
  gold = false,
  color = C.t1,
  style,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [delay, delay + duration], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });
  const done = frame >= delay + duration;
  const pulse = interpolate(frame, [delay + duration, delay + duration + 8, delay + duration + 16], [1, 1.06, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const text =
    prefix +
    v.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
    suffix;
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: -size * 0.03,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
        transform: `scale(${pulse})`,
        color: gold ? undefined : color,
        background: gold ? GOLD_GRADIENT : undefined,
        WebkitBackgroundClip: gold ? 'text' : undefined,
        WebkitTextFillColor: gold ? 'transparent' : undefined,
        textShadow: done && !gold ? `0 0 40px ${color}55` : undefined,
        ...style,
      }}
    >
      {text}
    </span>
  );
};
