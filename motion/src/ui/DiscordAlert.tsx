import React from 'react';
import { Img, staticFile, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { C, FONT, MONO } from '../kit/tokens';
import { SPRINGS, useEnter } from '../kit/motion';
import { DEAL, gbp } from './exampleDeal';
import { ProductThumb } from './ProductThumb';

type Props = {
  delay?: number;
  width?: number;
  /** Frames between each embed row revealing. */
  stagger?: number;
};

/**
 * Discord deal alert — mirrors the real A2A embed in lib/scanner/run.ts
 * (Pricing / Profit & ROI sections, green bar, live-check footer).
 */
export const DiscordAlert: React.FC<Props> = ({ delay = 0, width = 940, stagger = 5 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = useEnter(delay, 'settle');
  const row = (i: number) => spring({ frame: frame - delay - 8 - i * stagger, fps, config: SPRINGS.snap });
  const rs = (i: number): React.CSSProperties => ({
    opacity: row(i),
    transform: `translateX(${(1 - row(i)) * 30}px)`,
  });

  const Field: React.FC<{ name: string; value: React.ReactNode; i: number }> = ({ name, value, i }) => (
    <div style={{ ...rs(i), flex: 1 }}>
      <div style={{ fontSize: 26, fontWeight: 700, color: C.t1, marginBottom: 4 }}>{name}</div>
      <div style={{ fontSize: 30, color: C.discordText, lineHeight: 1.3 }}>{value}</div>
    </div>
  );
  const Section: React.FC<{ label: string; i: number }> = ({ label, i }) => (
    <div style={{ ...rs(i), fontSize: 26, fontWeight: 800, color: C.t1, margin: '26px 0 12px' }}>▎ {label}</div>
  );

  return (
    <div
      style={{
        width,
        fontFamily: FONT,
        background: C.discordBg,
        borderRadius: 28,
        padding: '34px 34px 38px',
        boxShadow: '0 40px 100px rgba(0,0,0,0.65)',
        opacity: p,
        transform: `translateY(${(1 - p) * 120}px) scale(${0.94 + 0.06 * p})`,
      }}
    >
      {/* message header */}
      <div style={{ display: 'flex', gap: 22, alignItems: 'center', marginBottom: 20 }}>
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 999,
            background: '#0d0d0d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Img src={staticFile('logo.png')} style={{ width: 64, height: 64 }} />
        </div>
        <div>
          <span style={{ color: C.gold, fontWeight: 800, fontSize: 32 }}>Inner Circle</span>
          <span
            style={{
              marginLeft: 12,
              background: '#5865f2',
              color: '#fff',
              fontSize: 20,
              fontWeight: 800,
              padding: '3px 9px',
              borderRadius: 6,
              verticalAlign: 'middle',
            }}
          >
            APP
          </span>
          <span style={{ marginLeft: 14, color: C.discordMuted, fontSize: 24 }}>Today at 9:41</span>
        </div>
      </div>

      {/* embed */}
      <div
        style={{
          background: C.discordEmbed,
          borderLeft: `8px solid #22c55e`,
          borderRadius: 12,
          padding: '26px 30px 26px 30px',
        }}
      >
        <div style={{ display: 'flex', gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ ...rs(0), color: C.discordLink, fontSize: 34, fontWeight: 800, lineHeight: 1.2 }}>
              {DEAL.title}
            </div>
            <div style={{ ...rs(1), fontSize: 24, color: C.discordMuted, marginTop: 8 }}>
              ASIN <span style={{ fontFamily: MONO, color: C.discordText }}>{DEAL.asin}</span> · Example
            </div>
          </div>
          <div style={rs(0)}>
            <ProductThumb size={130} />
          </div>
        </div>

        <Section label="Pricing Information" i={2} />
        <div style={{ display: 'flex', gap: 20 }}>
          <Field name="Buy" value={gbp(DEAL.buy)} i={3} />
          <Field name="Sell" value={gbp(DEAL.sell)} i={3} />
          <Field name="Sales Rank" value={`#${DEAL.rank}`} i={3} />
        </div>

        <Section label="Profit & ROI" i={4} />
        <div style={{ display: 'flex', gap: 20 }}>
          <Field
            name="Non VAT"
            i={5}
            value={
              <>
                Profit: <b style={{ color: C.green }}>{gbp(DEAL.profit)}</b>
                <br />
                ROI: <b style={{ color: C.green }}>{DEAL.roi}%</b>
              </>
            }
          />
          <Field
            name="VAT"
            i={5}
            value={
              <>
                Profit: <b style={{ color: C.green }}>{gbp(DEAL.vatProfit)}</b>
                <br />
                ROI: <b style={{ color: C.green }}>{DEAL.vatRoi}%</b>
              </>
            }
          />
          <div style={{ flex: 1 }} />
        </div>

        <div style={{ ...rs(6), marginTop: 26, fontSize: 21, color: C.discordMuted }}>
          Inner Circle A2A · checked live on your Amazon account · verify before buying
        </div>
      </div>

      {/* buttons */}
      <div style={{ ...rs(7), display: 'flex', gap: 16, marginTop: 20 }}>
        <div style={{ background: '#248046', color: '#fff', fontSize: 26, fontWeight: 700, padding: '14px 26px', borderRadius: 10 }}>
          📢 Share to public
        </div>
        <div style={{ background: '#4e5058', color: '#fff', fontSize: 26, fontWeight: 700, padding: '14px 26px', borderRadius: 10 }}>
          🔕 Not for me
        </div>
      </div>
    </div>
  );
};
