// UI recreations for the "daily verified leads" flow:
// retailer product → live Amazon check → (ProfitCalc) → Buy.
// All data comes from LEAD in exampleDeal.ts and is labelled Example on screen.
import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { C, FONT, MONO, GOLD_GRADIENT } from '../kit/tokens';
import { EASE, SPRINGS } from '../kit/motion';
import { Card } from '../kit/CardFlyIn';
import { Deal, LEAD, gbp } from './exampleDeal';

const Pill: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.t3 }) => (
  <div
    style={{
      fontSize: 22,
      fontWeight: 700,
      color,
      border: `2px solid ${color === C.t3 ? C.borderHi : color}`,
      borderRadius: 999,
      padding: '6px 16px',
      letterSpacing: 1,
    }}
  >
    {children}
  </div>
);

const Eyebrow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 4, color: C.gold }}>{children}</div>
);

/** CSS-drawn generic product: a box of warm LED fairy lights. No brand imagery. */
export const FairyLightsThumb: React.FC<{ size?: number }> = ({ size = 160 }) => {
  const frame = useCurrentFrame();
  const s = size / 160;
  const bulbs = Array.from({ length: 11 }, (_, i) => {
    const x = 14 + i * 12.2;
    const y = 70 + Math.sin(i * 0.9) * 16;
    const on = 0.55 + 0.45 * Math.abs(Math.sin(frame / 9 + i * 1.7));
    return { x, y, on };
  });
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 20 * s,
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 40%, #2a1d08, #0c0a06 70%)',
        border: `2px solid ${C.borderHi}`,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 160 160">
        <path
          d={bulbs.map((b, i) => `${i ? 'L' : 'M'}${b.x},${b.y - 6}`).join(' ')}
          stroke="#3b3b2a"
          strokeWidth={2}
          fill="none"
        />
        {bulbs.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={5} fill={C.goldLite} opacity={b.on} style={{ filter: `drop-shadow(0 0 6px ${C.goldLite})` }} />
        ))}
        <rect x={34} y={112} width={92} height={26} rx={5} fill="#f2ead8" />
        <text x={80} y={130} fontSize={13} fontWeight={800} textAnchor="middle" fill="#3a2a10" fontFamily={FONT}>
          200 LED
        </text>
      </svg>
    </div>
  );
};

/** Step 1 — a product on a (generic) UK retailer's page. */
export const RetailerCard: React.FC<{ delay?: number; width?: number; deal?: Deal }> = ({
  delay = 0,
  width = 820,
  deal = LEAD,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const row = (i: number) => spring({ frame: frame - delay - 6 - i * 5, fps, config: SPRINGS.snap });
  const rs = (i: number): React.CSSProperties => ({ opacity: row(i), transform: `translateY(${(1 - row(i)) * 18}px)` });
  return (
    <Card style={{ width, fontFamily: FONT, padding: 0, overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '20px 36px',
          background: C.bg2,
          borderBottom: `2px solid ${C.border}`,
        }}
      >
        <span style={{ width: 16, height: 16, borderRadius: 99, background: C.t4 }} />
        <span style={{ width: 16, height: 16, borderRadius: 99, background: C.t4 }} />
        <div style={{ marginLeft: 16, flex: 1, fontSize: 24, color: C.t3, background: C.surface, borderRadius: 10, padding: '8px 18px' }}>
          uk-retailer.example / christmas-lights
        </div>
      </div>
      <div style={{ display: 'flex', gap: 34, padding: 40 }}>
        <div style={rs(0)}>
          <FairyLightsThumb size={220} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ ...rs(1), display: 'flex', gap: 12 }}>
            <Pill>UK RETAILER · EXAMPLE</Pill>
          </div>
          <div style={{ ...rs(2), fontSize: 42, fontWeight: 800, color: C.t1, marginTop: 18, lineHeight: 1.15 }}>{deal.title}</div>
          <div style={{ ...rs(3), fontSize: 76, fontWeight: 900, color: C.t1, marginTop: 14, fontVariantNumeric: 'tabular-nums' }}>
            {gbp(deal.buy)}
          </div>
          <div style={{ ...rs(4), fontSize: 28, fontWeight: 700, color: C.green, marginTop: 6 }}>● In stock</div>
        </div>
      </div>
    </Card>
  );
};

/** Step 2 — the same product checked against live Amazon data. */
export const AmazonCheck: React.FC<{ delay?: number; width?: number; deal?: Deal; stagger?: number }> = ({
  delay = 0,
  width = 820,
  deal = LEAD,
  stagger = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - delay;
  const rows: [string, React.ReactNode][] = [
    ['Matched on Amazon', <span style={{ fontFamily: MONO }}>{deal.asin}</span>],
    ['Buy Box price', gbp(deal.sell)],
    ['Sales rank', `#${deal.rank}${deal.category ? ` · ${deal.category}` : ''}`],
    ['Fees', 'referral + FBA worked out'],
  ];
  const scan = interpolate(t % 40, [0, 40], [-10, 110]);
  const scanning = t < 10 + rows.length * stagger;
  return (
    <Card style={{ width, fontFamily: FONT, position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
        <Eyebrow>LIVE AMAZON CHECK</Eyebrow>
        <Pill>EXAMPLE</Pill>
      </div>
      {rows.map(([k, v], i) => {
        const start = 8 + i * stagger;
        const p = spring({ frame: t - start, fps, config: SPRINGS.snap });
        const done = t > start + stagger * 0.7;
        return (
          <div
            key={k}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              padding: '18px 0',
              borderBottom: i < rows.length - 1 ? `2px solid ${C.border}` : undefined,
              opacity: p,
              transform: `translateX(${(1 - p) * 30}px)`,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 99,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 26,
                fontWeight: 900,
                background: done ? '#0d4226' : 'transparent',
                border: `3px solid ${done ? C.green : C.borderHi}`,
                borderTopColor: done ? C.green : C.gold,
                color: C.green,
                transform: done ? undefined : `rotate(${t * 18}deg)`,
              }}
            >
              {done ? '✓' : ''}
            </div>
            <span style={{ fontSize: 34, color: C.t3, fontWeight: 500, flex: 1 }}>{k}</span>
            <span style={{ fontSize: 34, color: C.t1, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
          </div>
        );
      })}
      {scanning && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${scan}%`,
            height: 90,
            background: `linear-gradient(180deg, transparent, ${C.gold}22, transparent)`,
            borderBottom: `2px solid ${C.gold}66`,
          }}
        />
      )}
    </Card>
  );
};

/** Step 4 — the verified lead with a Buy button that gets clicked. */
export const LeadBuy: React.FC<{ delay?: number; width?: number; deal?: Deal; clickAt?: number }> = ({
  delay = 0,
  width = 820,
  deal = LEAD,
  clickAt = 30,
}) => {
  const frame = useCurrentFrame();
  const t = frame - delay;
  // cursor travels in, presses, button flips to "Bought"
  const travel = interpolate(t, [4, clickAt - 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE });
  const press = interpolate(t, [clickAt - 2, clickAt, clickAt + 4], [1, 0.93, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bought = t >= clickAt;
  const ripple = interpolate(t, [clickAt, clickAt + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'relative', width }}>
      <Card glow style={{ width, fontFamily: FONT }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Eyebrow>VERIFIED LEAD</Eyebrow>
          <Pill>EXAMPLE</Pill>
        </div>
        <div style={{ display: 'flex', gap: 28, alignItems: 'center', marginTop: 26 }}>
          <FairyLightsThumb size={150} />
          <div>
            <div style={{ fontSize: 38, fontWeight: 800, color: C.t1 }}>{deal.title}</div>
            <div style={{ fontSize: 32, color: C.t2, marginTop: 10, fontVariantNumeric: 'tabular-nums' }}>
              Buy {gbp(deal.buy)} → Sell {gbp(deal.sell)}
            </div>
            <div style={{ fontSize: 34, fontWeight: 800, color: C.green, marginTop: 8 }}>
              Profit {gbp(deal.profit)} · {deal.roi}% ROI
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 34,
            position: 'relative',
            textAlign: 'center',
            fontSize: 44,
            fontWeight: 900,
            padding: '26px 0',
            borderRadius: 18,
            color: bought ? C.green : C.bg,
            background: bought ? '#0d4226' : GOLD_GRADIENT,
            border: bought ? `3px solid ${C.green}` : '3px solid transparent',
            transform: `scale(${press})`,
            overflow: 'hidden',
          }}
        >
          {bought ? '✓ Bought' : 'Buy'}
          {bought && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 900,
                height: 900,
                marginLeft: -450,
                marginTop: -450,
                borderRadius: 999,
                background: C.green,
                opacity: 0.35 * (1 - ripple),
                transform: `scale(${ripple})`,
              }}
            />
          )}
        </div>
      </Card>
      {/* cursor */}
      <svg
        width={54}
        height={54}
        viewBox="0 0 24 24"
        style={{
          position: 'absolute',
          left: interpolate(travel, [0, 1], [width + 80, width * 0.68]),
          top: interpolate(travel, [0, 1], [560, 372]),
          transform: `scale(${press})`,
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.6))',
          opacity: Math.min(1, t / 4),
        }}
      >
        <path d="M3 2l7 19 2.5-7.5L20 11z" fill="#fff" stroke="#000" strokeWidth={1.2} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** "+ the full tool suite" tiles. Repricer intentionally left out (open bug). */
export const TOOLS: [string, string][] = [
  ['📈', 'Profit Tracker'],
  ['📦', 'Inventory Tracker'],
  ['🔍', 'Catalogue Scanner'],
  ['🧭', 'Product Finder'],
  ['🔁', 'Reverse ASIN Search'],
  ['🏷️', 'Brand Analyzer'],
  ['🧩', 'Chrome Companion'],
  ['🔓', 'UK Ungate Database'],
];
export const ToolTile: React.FC<{ icon: string; name: string }> = ({ icon, name }) => (
  <div
    style={{
      background: `linear-gradient(180deg, ${C.surface2}, ${C.surface})`,
      border: `2px solid ${C.borderHi}`,
      borderRadius: 24,
      padding: '28px 26px',
      fontFamily: FONT,
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      height: 130,
    }}
  >
    <span style={{ fontSize: 50 }}>{icon}</span>
    <span style={{ fontSize: 32, fontWeight: 800, color: C.t1, lineHeight: 1.15 }}>{name}</span>
  </div>
);
