// Free Lead Breakdown — one OLD, redacted lead from free-lead-queue.json, broken
// down: buy → sells → fees peel off → profit + ROI ring → CTA. 1080x1920, 12s.
// Never shows a product name, ASIN or retailer (they aren't in the props at all).
// Ledger: one seam — f288 breakdown → end card, curveUp.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { C, FONT, SERIF, THEMES, Theme } from '../kit/tokens';
import { FreeLeadLine, FreeLeadUrl } from '../kit/FreeLeadCta';
import { P, lerp, prog } from '../kit/motion';
import { AiryBackground } from '../kit/AiryBackground';
import { BlurText } from '../kit/BlurText';
import { Shot } from '../kit/Shot';
import { AudioSlot, Cue } from '../kit/AudioSlot';
import { River } from './DailyCheckup';

export const FREELEAD_DURATION = 360;
const END = 288;

export const FREELEAD_SFX: Cue[] = [
  { frame: 6, kind: 'sfx', label: 'card in', file: 'sfx/whoosh.wav' },
  { frame: 68, kind: 'sfx', label: 'buy', file: 'sfx/stamp.wav' },
  { frame: 96, kind: 'sfx', label: 'sells', file: 'sfx/stamp.wav' },
  { frame: 140, kind: 'sfx', label: 'fees', file: 'sfx/stamp.wav' },
  { frame: 150, kind: 'sfx', label: 'fees peel off', file: 'sfx/whoosh.wav' },
  { frame: 190, kind: 'sfx', label: 'tick roll under profit', file: 'sfx/tick.wav' },
  { frame: 236, kind: 'sfx', label: 'profit lands', file: 'sfx/cash_hit.wav' },
  { frame: 278, kind: 'sfx', label: 'whoosh to end card', file: 'sfx/whoosh.wav' },
  { frame: 288, kind: 'sfx', label: 'end card hit', file: 'sfx/bass_drop.wav' },
  { frame: 308, kind: 'sfx', label: 'CTA ding', file: 'sfx/ding.wav' },
];

export type FreeLeadProps = {
  category: string;
  dateLabel: string;
  buy: number; // pence
  sell: number;
  fees: number;
  profit: number;
  roi: number; // percent
  price?: string;
  cta: string;
  /** 'free' (default): free-lead CTA, no price. 'price': the £/mo card (needs price). */
  ctaMode?: 'free' | 'price';
  theme?: 'dark' | 'light';
  blur?: boolean;
  sfx?: boolean;
};

export const assertFreeLeadProps = (p: FreeLeadProps) => {
  const isCount = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0;
  const bad: string[] = [];
  for (const k of ['buy', 'sell', 'fees', 'profit'] as const) if (!isCount(p[k])) bad.push(`${k}=${p[k]}`);
  if (!bad.length && Math.abs(p.sell - p.buy - p.fees - p.profit) > 1) bad.push('sell − buy − fees ≠ profit');
  if (!(typeof p.roi === 'number' && Number.isFinite(p.roi))) bad.push(`roi=${p.roi}`);
  if (p.ctaMode === 'price' && !/£\d/.test(p.price || '')) bad.push(`price "${p.price}"`);
  if (!p.cta) bad.push('cta missing');
  if (bad.length) throw new Error(`FreeLeadBreakdown refused to render: ${bad.join('; ')}`);
};

export const FREELEAD_SAMPLE: FreeLeadProps = {
  category: 'Health & Beauty',
  dateLabel: 'AN OLD LEAD',
  buy: 899,
  sell: 1599,
  fees: 222,
  profit: 478,
  roi: 53.2,
  ctaMode: 'free',
  cta: 'Link in bio →',
  theme: 'dark',
  blur: false,
};

const gbp = (p: number) => '£' + (p / 100).toFixed(2);

const Redacted: React.FC<{ p: FreeLeadProps; theme: Theme }> = ({ p, theme }) => {
  const f = useCurrentFrame();
  const e = P.out4(prog(f, 6, 22));
  const scan = (f * 2.2) % 140;
  return (
    <div
      style={{
        width: 900,
        borderRadius: 32,
        background: theme.name === 'light' ? 'rgba(255,255,255,0.85)' : 'rgba(20,20,20,0.9)',
        border: `2px solid ${theme.name === 'light' ? '#e8dfcf' : C.borderHi}`,
        padding: 34,
        display: 'flex',
        gap: 30,
        alignItems: 'center',
        opacity: e,
        transform: `translateY(${(1 - e) * 60}px)`,
        filter: e < 0.99 ? `blur(${(1 - e) * 10}px)` : undefined,
        boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
      }}
    >
      <div style={{ width: 190, height: 190, borderRadius: 22, overflow: 'hidden', position: 'relative', flexShrink: 0, background: 'linear-gradient(150deg, #f3d9e6, #c9a7e0 50%, #8fb8e8)' }}>
        <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(18px)', background: 'rgba(255,255,255,0.15)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: scan - 20, height: 20, background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.5), transparent)' }} />
      </div>
      <div style={{ flex: 1, fontFamily: FONT }}>
        <div style={{ display: 'inline-block', fontSize: 26, fontWeight: 800, color: theme.accent, border: `2px solid ${theme.accent}`, borderRadius: 99, padding: '6px 18px' }}>{p.category}</div>
        <div style={{ marginTop: 22, height: 30, width: '92%', borderRadius: 8, background: theme.name === 'light' ? '#2a2620' : '#e6e6e6', opacity: 0.85 }} />
        <div style={{ marginTop: 12, height: 30, width: '64%', borderRadius: 8, background: theme.name === 'light' ? '#2a2620' : '#e6e6e6', opacity: 0.85 }} />
        <div style={{ marginTop: 18, fontSize: 26, fontWeight: 600, color: theme.textSoft }}>Product hidden · old lead</div>
      </div>
    </div>
  );
};

const Breakdown: React.FC<{ p: FreeLeadProps; theme: Theme }> = ({ p, theme }) => {
  const f = useCurrentFrame();
  const row = (at: number) => P.out4(prog(f, at, at + 10));
  const buyN = p.buy * P.out4(prog(f, 72, 100));
  const sellN = p.sell * P.out4(prog(f, 100, 128));
  // fees peel off the sale: bar segments buy | fees | profit
  const peel = P.out4(prog(f, 150, 176));
  const profitN = p.profit * P.out4(prog(f, 190, 236));
  const ring = (p.roi / 100) * P.out4(prog(f, 196, 240));
  const R = 112;
  const circ = 2 * Math.PI * R;
  const W = 880;
  const wBuy = (p.buy / p.sell) * W;
  const wFees = (p.fees / p.sell) * W;
  const wProfit = W - wBuy - wFees;
  const lineStyle = (at: number): React.CSSProperties => ({ opacity: row(at), transform: `translateY(${(1 - row(at)) * 50}px)` });
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text }}>
      <div style={{ position: 'absolute', top: 290, width: '100%', textAlign: 'center', fontSize: 30, fontWeight: 700, letterSpacing: 7, color: theme.accent, opacity: P.out4(prog(f, 0, 12)) }}>
        {p.dateLabel.toUpperCase()} · FREE BREAKDOWN
      </div>
      <div style={{ position: 'absolute', top: 370, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <Redacted p={p} theme={theme} />
      </div>
      {/* buy → sells */}
      <div style={{ position: 'absolute', top: 690, left: 100, right: 100 }}>
        <div style={{ ...lineStyle(68), display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 46, fontWeight: 600, color: theme.textSoft }}>Buy</span>
          <span style={{ fontSize: 96, fontWeight: 900, fontVariantNumeric: 'tabular-nums', letterSpacing: -3 }}>{gbp(Math.round(buyN))}</span>
        </div>
        <div style={{ ...lineStyle(96), display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
          <span style={{ fontSize: 46, fontWeight: 600, color: theme.textSoft }}>Sells on Amazon</span>
          <span style={{ fontSize: 96, fontWeight: 900, fontVariantNumeric: 'tabular-nums', letterSpacing: -3 }}>{gbp(Math.round(sellN))}</span>
        </div>
        <div style={{ ...lineStyle(140), display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
          <span style={{ fontSize: 46, fontWeight: 600, color: theme.textSoft }}>Est. fees</span>
          <span style={{ fontSize: 72, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: C.red }}>−{gbp(p.fees)}</span>
        </div>
        {/* the sale as a bar: buy | fees peel away | profit stays */}
        <div style={{ ...lineStyle(128), marginTop: 30, height: 34, width: W, borderRadius: 99, overflow: 'hidden', display: 'flex', background: theme.name === 'light' ? '#e8dfcf' : C.borderHi }}>
          <div style={{ width: wBuy, background: theme.name === 'light' ? '#8a8172' : '#555' }} />
          <div style={{ width: wFees * (1 - peel), background: C.red, transform: `translateY(${peel * 40}px)`, opacity: 1 - peel }} />
          <div style={{ width: wProfit + wFees * peel, background: `linear-gradient(90deg, ${C.green}, #3ddc84)` }} />
        </div>
        <div style={{ ...lineStyle(150), display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 24, fontWeight: 600, color: theme.textSoft }}>
          <span>cost</span>
          <span>profit</span>
        </div>
      </div>
      {/* profit + ROI ring */}
      <div style={{ position: 'absolute', top: 1300, left: 100, right: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...lineStyle(184) }}>
        <div>
          <div style={{ fontSize: 40, fontWeight: 600, color: theme.textSoft }}>Profit</div>
          <div style={{ fontSize: 160, fontWeight: 900, letterSpacing: -5, fontVariantNumeric: 'tabular-nums', color: C.green, lineHeight: 1, filter: `drop-shadow(0 0 ${30 * prog(f, 236, 250)}px ${C.green}88)` }}>{gbp(Math.round(profitN))}</div>
        </div>
        <div style={{ position: 'relative', width: 260, height: 260 }}>
          <svg width={260} height={260} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={130} cy={130} r={R} fill="none" stroke={theme.name === 'light' ? '#e8dfcf' : C.borderHi} strokeWidth={22} />
            <circle cx={130} cy={130} r={R} fill="none" stroke={C.green} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - Math.min(1, ring))} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 66, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{Math.round(ring * 100)}%</span>
            <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: 3, color: theme.textSoft }}>ROI</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ p: FreeLeadProps; theme: Theme }> = ({ p, theme }) => {
  const f = useCurrentFrame();
  const [amount, per] = (() => {
    const m = (p.price ?? '').match(/^(.*?)(\/\s*\w+)$/);
    return m ? [m[1], m[2]] : [p.price ?? '', ''];
  })();
  const priceIn = P.out4(prog(f, 8, 22));
  const ctaIn = P.out4(prog(f, 20, 34));
  const sweep = ((f - 34) % 45) / 45;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 520, width: '100%' }}>
        <BlurText theme={theme} lines={['This one is old.', '_The next one is yours._']} delay={-10} stagger={5} accentPause={3} size={84} />
      </div>
      <div style={{ position: 'absolute', top: 900, width: '100%', textAlign: 'center', opacity: priceIn, transform: `translateY(${(1 - priceIn) * 40}px)`, filter: priceIn < 0.99 ? `blur(${(1 - priceIn) * 10}px)` : undefined }}>
        {p.ctaMode === 'price' ? (
          <>
            <span style={{ fontSize: 200, fontWeight: 900, letterSpacing: -6, fontVariantNumeric: 'tabular-nums' }}>{amount}</span>
            <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 100, background: theme.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', paddingRight: 8 }}>{per}</span>
          </>
        ) : (
          <FreeLeadLine theme={theme} />
        )}
      </div>
      <div style={{ position: 'absolute', top: 1180, overflow: 'hidden', background: theme.accentGrad, color: C.bg, fontWeight: 900, fontSize: 50, padding: '28px 64px', borderRadius: 999, opacity: ctaIn, transform: `translateY(${(1 - ctaIn) * 30}px)`, boxShadow: `0 20px 60px ${C.gold}44` }}>
        {p.cta}
        {f >= 34 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${lerp(-40, 140, sweep)}%`, width: '30%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.7), transparent)', transform: 'skewX(-20deg)' }} />}
      </div>
      {p.ctaMode !== 'price' && <FreeLeadUrl theme={theme} style={{ position: 'absolute', top: 1340, width: '100%', opacity: ctaIn }} />}
    </AbsoluteFill>
  );
};

export const FreeLeadBreakdown: React.FC<FreeLeadProps> = (props) => {
  assertFreeLeadProps(props);
  const theme = THEMES[props.theme ?? 'dark'];
  const f = useCurrentFrame();
  const push = lerp(1, 1.04, prog(f, 0, FREELEAD_DURATION));
  const body = (
    <AbsoluteFill>
      <AiryBackground theme={theme} />
      <River theme={theme} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: 'absolute', top: 150, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: FONT, opacity: P.out4(prog(f, 0, 14)) }}>
          <Img src={staticFile('logo.png')} style={{ width: 70, height: 70 }} />
          <span style={{ fontSize: 34, fontWeight: 800, color: theme.text }}>The Inner Circle FBA</span>
        </div>
        <Shot from={0} to={END} exit="curveUp" name="Breakdown">
          <Breakdown p={props} theme={theme} />
        </Shot>
        <Shot from={END} to={FREELEAD_DURATION} enter="curveUp" name="End card">
          <EndCard p={props} theme={theme} />
        </Shot>
      </AbsoluteFill>
    </AbsoluteFill>
  );
  return (
    <>
      {props.blur ? <CameraMotionBlur samples={3} shutterAngle={180}>{body}</CameraMotionBlur> : body}
      {props.sfx !== false && <AudioSlot cues={FREELEAD_SFX} />}
    </>
  );
};
