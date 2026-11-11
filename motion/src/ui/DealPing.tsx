import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT } from '../kit/tokens';
import { useEnter, useExit } from '../kit/motion';
import { DEAL, gbp } from './exampleDeal';

type Props = {
  delay?: number;
  exitAt?: number;
  width?: number;
  /** Scale the whole notification (1 = sized for inside a 640px phone). */
  scale?: number;
};

/** Phone push notification for an A2A deal — drops from the top, glass card. */
export const DealPing: React.FC<Props> = ({ delay = 0, exitAt, width = 580, scale = 1 }) => {
  const p = useEnter(delay, 'snap');
  const x = useExit(exitAt ?? 1e9, 8);
  const s = scale;
  return (
    <div
      style={{
        width: width * s,
        fontFamily: FONT,
        opacity: Math.min(1, p * 1.5) * (1 - x),
        transform: `translateY(${(1 - p) * -160 * s - x * 80}px) scale(${0.9 + 0.1 * p})`,
        transformOrigin: '50% 0%',
        background: 'rgba(40,40,44,0.78)',
        backdropFilter: 'blur(30px)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 34 * s,
        padding: `${24 * s}px ${26 * s}px`,
        boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 ${60 * p}px ${C.gold}30`,
        display: 'flex',
        gap: 20 * s,
        alignItems: 'flex-start',
      }}
    >
      <div
        style={{
          width: 76 * s,
          height: 76 * s,
          borderRadius: 18 * s,
          background: '#0d0d0d',
          border: `2px solid ${C.gold}66`,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Img src={staticFile('logo.png')} style={{ width: 62 * s, height: 62 * s }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: C.t3, fontSize: 22 * s }}>
          <span style={{ fontWeight: 700, letterSpacing: 0.5 }}>INNER CIRCLE · A2A</span>
          <span>now</span>
        </div>
        <div style={{ color: C.t1, fontSize: 30 * s, fontWeight: 800, marginTop: 6 * s, lineHeight: 1.2 }}>
          ⚡ New deal: {DEAL.title}
        </div>
        <div style={{ color: C.t2, fontSize: 26 * s, marginTop: 6 * s, lineHeight: 1.35 }}>
          Buy {gbp(DEAL.buy)} → Sell {gbp(DEAL.sell)} ·{' '}
          <span style={{ color: C.green, fontWeight: 800 }}>Profit {gbp(DEAL.profit)}</span>
        </div>
      </div>
    </div>
  );
};
