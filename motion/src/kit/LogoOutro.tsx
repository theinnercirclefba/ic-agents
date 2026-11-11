import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, GOLD_GRADIENT } from './tokens';
import { EASE, useEnter } from './motion';

type Props = {
  delay?: number;
  name?: string;
  tagline?: string;
  /** Rendered under the tagline (e.g. a CTA). */
  children?: React.ReactNode;
};

/** Logo reveal: gold ring draws on, logo scales in, wordmark letters track in. */
export const LogoOutro: React.FC<Props> = ({
  delay = 0,
  name = 'THE INNER CIRCLE',
  tagline = 'FBA',
  children,
}) => {
  const frame = useCurrentFrame();
  const t = frame - delay;
  const ring = interpolate(t, [0, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE });
  const logo = useEnter(delay + 8, 'snap');
  const word = useEnter(delay + 16, 'settle');
  const flare = interpolate(t, [10, 22, 50], [0, 1, 0.35], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const R = 190;
  const circ = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT }}>
      <div style={{ position: 'relative', width: 440, height: 440 }}>
        <div
          style={{
            position: 'absolute',
            inset: -160,
            background: `radial-gradient(circle, ${C.gold}${Math.round(flare * 70)
              .toString(16)
              .padStart(2, '0')}, transparent 60%)`,
          }}
        />
        <svg width={440} height={440} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={C.gold} />
              <stop offset="1" stopColor={C.goldLite} />
            </linearGradient>
          </defs>
          <circle cx={220} cy={220} r={R} fill="none" stroke={C.borderHi} strokeWidth={4} />
          <circle
            cx={220}
            cy={220}
            r={R}
            fill="none"
            stroke="url(#g)"
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - ring)}
          />
        </svg>
        <Img
          src={staticFile('logo.png')}
          style={{
            position: 'absolute',
            left: 70,
            top: 70,
            width: 300,
            height: 300,
            opacity: logo,
            transform: `scale(${0.6 + 0.4 * logo}) rotate(${(1 - logo) * -20}deg)`,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 60,
          fontSize: 92,
          fontWeight: 900,
          letterSpacing: interpolate(word, [0, 1], [14, 2]),
          color: C.t1,
          opacity: word,
          whiteSpace: 'nowrap',
        }}
      >
        {name}
      </div>
      <div
        style={{
          marginTop: 6,
          fontSize: 54,
          fontWeight: 800,
          letterSpacing: interpolate(word, [0, 1], [60, 22]),
          background: GOLD_GRADIENT,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          opacity: word,
        }}
      >
        {tagline}
      </div>
      {children && <div style={{ marginTop: 90 }}>{children}</div>}
    </AbsoluteFill>
  );
};
