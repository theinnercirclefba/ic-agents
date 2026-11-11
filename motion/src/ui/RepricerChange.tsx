import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { C, FONT, MONO } from '../kit/tokens';
import { EASE, SPRINGS } from '../kit/motion';
import { Card } from '../kit/CardFlyIn';
import { ProductThumb } from './ProductThumb';
import { DEAL } from './exampleDeal';

type Props = { delay?: number; width?: number };

const FROM = 26.49;
const TO = 27.5;

/**
 * Repricer moment: a rival runs out of stock, the price line climbs, old price
 * strikes through to the new one, Buy Box chip lights up. Illustrative only.
 */
export const RepricerChange: React.FC<Props> = ({ delay = 0, width = 920 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - delay;
  const draw = interpolate(t, [6, 44], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE });
  const strike = interpolate(t, [40, 50], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE });
  const newP = spring({ frame: t - 46, fps, config: SPRINGS.snap });
  const chip = spring({ frame: t - 56, fps, config: SPRINGS.snap });
  const log = spring({ frame: t - 64, fps, config: SPRINGS.snap });

  // price path: flat, then a step up when the rival stocks out
  const pts = [
    [0, 120], [120, 118], [240, 122], [360, 120], [430, 121], [470, 60], [560, 58], [680, 56], [780, 56],
  ];
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  const len = 1000;

  return (
    <Card style={{ width, fontFamily: FONT }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 4, color: C.gold }}>REPRICER</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: C.green, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 14, height: 14, borderRadius: 99, background: C.green, boxShadow: `0 0 14px ${C.green}` }} />
          LIVE
        </div>
      </div>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginTop: 28 }}>
        <ProductThumb size={110} />
        <div>
          <div style={{ fontSize: 34, fontWeight: 800, color: C.t1 }}>{DEAL.title}</div>
          <div style={{ fontSize: 24, color: C.t3, marginTop: 6, fontFamily: MONO }}>SKU IC-EXAMPLE-01</div>
        </div>
      </div>

      <svg width={width - 88} height={170} viewBox="0 0 780 170" style={{ marginTop: 24, overflow: 'visible' }}>
        <path d={d} fill="none" stroke={C.borderHi} strokeWidth={4} />
        <path
          d={d}
          fill="none"
          stroke={C.gold}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - draw)}
          style={{ filter: `drop-shadow(0 0 10px ${C.gold})` }}
        />
        <text x={450} y={150} fill={C.t3} fontSize={22} fontFamily={FONT} opacity={draw > 0.55 ? 1 : 0}>
          rival out of stock
        </text>
      </svg>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 28, marginTop: 18 }}>
        <span style={{ position: 'relative', fontSize: 64, fontWeight: 800, color: C.t3, fontVariantNumeric: 'tabular-nums' }}>
          £{FROM.toFixed(2)}
          <span
            style={{
              position: 'absolute',
              left: 0,
              top: '52%',
              height: 6,
              width: `${strike * 100}%`,
              background: C.red,
              borderRadius: 3,
            }}
          />
        </span>
        <span
          style={{
            fontSize: 104,
            fontWeight: 900,
            color: C.t1,
            fontVariantNumeric: 'tabular-nums',
            opacity: newP,
            transform: `translateY(${(1 - newP) * 30}px)`,
            display: 'inline-block',
          }}
        >
          £{TO.toFixed(2)}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 16, marginTop: 22 }}>
        <div
          style={{
            opacity: chip,
            transform: `scale(${0.8 + 0.2 * chip})`,
            background: '#0d4226',
            border: `2px solid ${C.green}`,
            color: C.green,
            fontSize: 28,
            fontWeight: 800,
            padding: '10px 22px',
            borderRadius: 999,
          }}
        >
          ✓ Buy Box held
        </div>
        <div
          style={{
            opacity: log,
            color: C.t3,
            fontSize: 26,
            alignSelf: 'center',
          }}
        >
          Example · within your min/max
        </div>
      </div>
    </Card>
  );
};
