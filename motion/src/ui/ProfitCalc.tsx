import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { C, FONT } from '../kit/tokens';
import { EASE, SPRINGS } from '../kit/motion';
import { Card } from '../kit/CardFlyIn';
import { Counter } from '../kit/Counter';
import { DEAL, Deal, gbp } from './exampleDeal';

type Props = { delay?: number; width?: number; stagger?: number; deal?: Deal };

/** Profit calculator result: line items tick in, profit counts up, ROI ring fills. */
export const ProfitCalc: React.FC<Props> = ({ delay = 0, width = 920, stagger = 6, deal = DEAL }) => {
  const D = deal;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows: [string, string, string][] = [
    ['Sell price', gbp(D.sell), C.t1],
    ['Amazon referral (15%)', '−' + gbp(D.referral), C.t2],
    ['FBA fee', '−' + gbp(D.fbaFee), C.t2],
    ['Buy cost', '−' + gbp(D.buy), C.t2],
  ];
  const totalAt = delay + 8 + rows.length * stagger + 4;
  const ring = interpolate(frame, [totalAt, totalAt + 36], [0, D.roi / 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });
  const R = 92;
  const circ = 2 * Math.PI * R;
  const totalP = spring({ frame: frame - totalAt, fps, config: SPRINGS.snap });

  return (
    <Card glow style={{ width, fontFamily: FONT }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26 }}>
        <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 4, color: C.gold }}>PROFIT CHECK</div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: C.t3,
            border: `2px solid ${C.borderHi}`,
            borderRadius: 999,
            padding: '6px 16px',
          }}
        >
          EXAMPLE
        </div>
      </div>
      {rows.map(([k, v, col], i) => {
        const p = spring({ frame: frame - delay - 8 - i * stagger, fps, config: SPRINGS.snap });
        return (
          <div
            key={k}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 38,
              padding: '18px 0',
              borderBottom: `2px solid ${C.border}`,
              opacity: p,
              transform: `translateY(${(1 - p) * 20}px)`,
            }}
          >
            <span style={{ color: C.t3, fontWeight: 500 }}>{k}</span>
            <span style={{ color: col, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
          </div>
        );
      })}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 34,
          opacity: totalP,
          transform: `translateY(${(1 - totalP) * 30}px)`,
        }}
      >
        <div>
          <div style={{ fontSize: 30, color: C.t3, fontWeight: 600, marginBottom: 8 }}>Profit per unit</div>
          <Counter to={D.profit} decimals={2} prefix="£" delay={totalAt} size={128} color={C.green} />
        </div>
        <div style={{ position: 'relative', width: 220, height: 220 }}>
          <svg width={220} height={220} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={110} cy={110} r={R} fill="none" stroke={C.borderHi} strokeWidth={18} />
            <circle
              cx={110}
              cy={110}
              r={R}
              fill="none"
              stroke={C.green}
              strokeWidth={18}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - ring)}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: 56, fontWeight: 900, color: C.t1, fontVariantNumeric: 'tabular-nums' }}>
              {Math.round(ring * 100)}%
            </span>
            <span style={{ fontSize: 24, fontWeight: 700, color: C.t3, letterSpacing: 3 }}>ROI</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
