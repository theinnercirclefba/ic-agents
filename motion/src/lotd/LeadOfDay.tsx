// "Lead of the Day" reel (9:16, ~24s, music only): today's free Discord lead.
// Hook (product + "Today's free lead") → buy → sell gap on a light trail → fee waterfall
// to profit/ROI/margin → checked tick + "prices change" → CTA. Retailer is NEVER named
// on screen (the link lives on the bio page). Numbers arrive pre-validated from lib/lotd.mjs.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { icons } from 'lucide-react';
import { C, FONT, SERIF } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { Backdrop, EX } from '../explainer/Backdrop';
import { SaleWaterfall } from '../explainer/Illustrated';
import { VoiceCaptions, Word } from './extras';
import { DmCta, SalesBeat } from './extras2';

export type LotdProps = {
  title: string;
  asin: string;
  image: string | null;
  buy: number;
  sell: number;
  fees: { label: string; pence: number }[];
  profit: number;
  roi: number;
  margin: number;
  liveChecked: boolean;
  feeMode?: 'feed' | 'itemised' | 'derived';
  dateLabel: string;
  sales?: { n: number; source: string; label: string; short: string; hedge: boolean } | null;
  /** voiced mode (render-lotd.mjs): scene starts in frames, timed to the spoken sentences */
  timing?: { gap: number; sales?: number; fees: number; check: number; cta: number; total: number; feeCues?: { sale: number; fees: number; cost: number; profit: number } };
  words?: Word[];
  captionMap?: { from: string; to: string }[];
  /** 'comment' = "Comment LEAD → DM" CTA (needs the ManyChat keyword live); 'link' = link in bio */
  ctaMode?: 'comment' | 'link';
};

export const LOTD_SCENES = { hook: [0, 96], gap: [96, 276], fees: [276, 516], check: [516, 612], cta: [612, 720] } as const;
export const LOTD_DURATION = 720;
export const lotdDuration = (p: { timing?: { total: number } }) => p.timing?.total ?? LOTD_DURATION;

const gbp = (p: number) => '£' + (p / 100).toFixed(2);
const inP = (f: number, a = 0, d = 14) => P.out4(prog(f, a, a + d));
const pop = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8)) });
const SIDE = 72;

const ProductImage: React.FC<{ src: string | null; size: number }> = ({ src, size }) =>
  src ? (
    <div style={{ width: size, height: size, borderRadius: size * 0.08, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <Img src={src} style={{ maxWidth: '88%', maxHeight: '88%', objectFit: 'contain' }} />
    </div>
  ) : (
    <div style={{ width: size, height: size, borderRadius: size * 0.08, background: 'linear-gradient(150deg, #ffcf4a, #ff6f61 50%, #4ab0ff)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <icons.Package size={size * 0.4} color="#fff" strokeWidth={1.6} />
    </div>
  );

const Shell: React.FC<{ frames: number; first?: boolean; children: React.ReactNode }> = ({ frames, first, children }) => {
  const f = useCurrentFrame();
  const enter = first ? 1 : P.out4(prog(f, 0, 9));
  const exit = P.in4(prog(f, frames - 7, frames));
  return <AbsoluteFill style={{ opacity: Math.min(1, enter * 1.6) * (1 - exit), transform: `scale(${lerp(0.95, 1, enter) * (1 + exit * 0.12)})`, filter: enter < 0.99 || exit > 0.01 ? `blur(${(1 - enter) * 14 + exit * 16}px)` : undefined }}>{children}</AbsoluteFill>;
};

// 1. hook — frame 0 already moving: product card slams in, flash, "Today's free lead"
const Hook: React.FC<{ p: LotdProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const fly = interpolate(f, [0, 8], [0.35, 1], { extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  const flash = f >= 8 ? Math.exp(-(f - 8) / 3) * 0.8 : 0;
  const shake = f >= 8 && f < 20 ? Math.exp(-(f - 8) / 4) : 0;
  const t1 = pop(f, 12, 14);
  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 2.7) * 18 * shake}px, ${Math.cos(f * 3.3) * 12 * shake}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT, transform: `scale(${t1})`, opacity: t1 > 0.02 ? 1 : 0 }}>
        <div style={{ display: 'inline-block', marginBottom: 14, padding: '10px 26px', borderRadius: 999, background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})`, color: '#1a1406', fontSize: 38, fontWeight: 900, letterSpacing: -0.5 }}>Lead of the Day · {p.dateLabel}</div>
        <div style={{ fontSize: 110, fontWeight: 900, letterSpacing: -4, color: EX.ink, lineHeight: 1 }}>Today's</div>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 130, color: EX.goldLite, lineHeight: 1 }}>free lead</div>
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 720, transform: `translate(-50%, 0) scale(${fly * 1.0}) rotate(${lerp(-14, -3, fly)}deg)`, filter: `drop-shadow(0 40px 80px rgba(0,0,0,0.6)) drop-shadow(0 0 50px ${C.gold}66)` }}>
        <ProductImage src={p.image} size={430} />
      </div>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: 1170, textAlign: 'center', fontFamily: FONT, fontSize: 38, fontWeight: 800, color: EX.ink, lineHeight: 1.2, opacity: inP(f, 26, 12) }}>{p.title}</div>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(255,240,200,${flash}), rgba(212,175,55,${flash * 0.5}) 40%, transparent 75%)` }} />
    </AbsoluteFill>
  );
};

// 2. the gap — BUY (retailer hidden) → SELL on Amazon, joined by a light trail with a parcel riding it
const Gap: React.FC<{ p: LotdProps; frames: number }> = ({ p, frames }) => {
  const f = useCurrentFrame();
  const buyK = pop(f, 4, 16);
  const sellK = pop(f, 26, 16);
  const trail = P.inOut3 ? P.inOut3(prog(f, 34, 74)) : prog(f, 34, 74);
  const gapK = pop(f, 76, 16);
  const path = 'M 270 900 C 300 620, 780 620, 810 900';
  const bez = (t: number) => {
    const x = (1 - t) ** 3 * 270 + 3 * (1 - t) ** 2 * t * 300 + 3 * (1 - t) * t * t * 780 + t ** 3 * 810;
    const y = (1 - t) ** 3 * 900 + 3 * (1 - t) ** 2 * t * 620 + 3 * (1 - t) * t * t * 620 + t ** 3 * 900;
    return [x, y];
  };
  const [px, py] = bez(trail);
  const tag = (kind: 'buy' | 'sell', k: number, x: number) => (
    <div style={{ position: 'absolute', left: x, top: 900, transform: `translate(-50%, 0) scale(${k})`, opacity: k > 0.02 ? 1 : 0, textAlign: 'center', fontFamily: FONT }}>
      <div style={{ padding: '20px 30px', borderRadius: 26, background: '#120f0a', border: `3px solid ${kind === 'buy' ? '#ff6b5e' : C.green}`, boxShadow: `0 0 40px ${kind === 'buy' ? '#ff6b5e' : C.green}55` }}>
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 8, color: kind === 'buy' ? '#ff6b5e' : C.green }}>{kind === 'buy' ? 'BUY' : 'SELL'}</div>
        <div style={{ fontSize: 84, fontWeight: 900, letterSpacing: -3, color: EX.ink, fontVariantNumeric: 'tabular-nums' }}>{gbp(kind === 'buy' ? p.buy : p.sell)}</div>
      </div>
      <div style={{ marginTop: 14, fontSize: 26, fontWeight: 700, color: EX.soft }}>{kind === 'buy' ? 'Retailer: link in bio' : 'On Amazon'}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: 330, fontFamily: FONT, fontSize: 62, fontWeight: 900, letterSpacing: -2, color: EX.ink, opacity: inP(f) }}>
        Buy here. <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite }}>Sell there.</span>
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path d={path} fill="none" stroke="rgba(212,175,55,0.18)" strokeWidth={8} />
        <path d={path} fill="none" stroke={EX.goldLite} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trail} style={{ filter: `drop-shadow(0 0 18px ${EX.gold})` }} />
        {trail > 0.02 && trail < 0.99 && <rect x={px - 22} y={py - 22} width={44} height={44} rx={8} fill={EX.gold} style={{ filter: `drop-shadow(0 0 18px ${EX.gold})` }} />}
      </svg>
      {tag('buy', buyK, 270)}
      {tag('sell', sellK, 810)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', transform: `scale(${gapK})`, opacity: gapK > 0.02 ? 1 : 0, fontFamily: FONT }}>
        <span style={{ fontSize: 30, fontWeight: 800, color: EX.soft }}>Gap before fees </span>
        <span style={{ fontSize: 64, fontWeight: 900, color: EX.goldLite, fontVariantNumeric: 'tabular-nums' }}>{gbp(p.sell - p.buy)}</span>
      </div>
      <div style={{ position: 'absolute', left: SIDE, top: 1286, fontFamily: FONT, fontSize: 21, fontWeight: 800, letterSpacing: 4, color: EX.soft }}>LIVE LEAD · {p.dateLabel.toUpperCase()} · ASIN {p.asin}</div>
    </AbsoluteFill>
  );
};

// 4. checked + honesty
const Check: React.FC<{ p: LotdProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const k = pop(f, 4, 16);
  return (
    <AbsoluteFill style={{ alignItems: 'center', fontFamily: FONT }}>
      <div style={{ position: 'absolute', top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${k})`, opacity: k > 0.02 ? 1 : 0 }}>
        <div style={{ width: 200, height: 200, borderRadius: 999, background: p.liveChecked ? 'linear-gradient(135deg, #2fc27a, #1f8a4c)' : `linear-gradient(135deg, ${C.goldLite}, ${C.gold})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${p.liveChecked ? C.green : C.gold}66` }}>
          {p.liveChecked ? <icons.Check size={130} color="#fff" strokeWidth={3.4} /> : <icons.Calculator size={110} color="#1a1406" strokeWidth={2.4} />}
        </div>
        <div style={{ marginTop: 40, fontSize: 64, fontWeight: 900, letterSpacing: -2, color: EX.ink, textAlign: 'center', lineHeight: 1.1 }}>
          {p.liveChecked ? (
            <>
              Checked against <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite }}>live Amazon</span>
            </>
          ) : (
            <>
              Profit <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite }}>after Amazon fees</span>
            </>
          )}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1060, padding: '18px 30px', borderRadius: 20, border: `2px solid ${EX.cardBorder}`, background: EX.card, fontSize: 36, fontWeight: 800, color: EX.ink, display: 'flex', alignItems: 'center', gap: 14, opacity: inP(f, 22, 12) }}>
        <icons.TriangleAlert size={36} color={EX.goldLite} /> Prices change: check before you buy
      </div>
    </AbsoluteFill>
  );
};

// 5. CTA
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const a = inP(f, 0, 16);
  const b = inP(f, 12, 14);
  return (
    <AbsoluteFill style={{ alignItems: 'center', fontFamily: FONT }}>
      <div style={{ position: 'absolute', top: 640, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
        <div style={{ fontSize: 92, fontWeight: 900, letterSpacing: -3, color: EX.ink }}>Today's lead</div>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 96, color: EX.goldLite }}>+ the link</div>
      </div>
      <div style={{ position: 'absolute', top: 960, background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})`, color: C.bg, fontWeight: 900, fontSize: 54, padding: '28px 66px', borderRadius: 999, opacity: b, transform: `translateY(${(1 - b) * 30}px)`, boxShadow: `0 0 60px ${C.gold}66` }}>Link in bio →</div>
      <div style={{ position: 'absolute', top: 1120, fontSize: 32, fontWeight: 700, color: EX.soft, opacity: b }}>theinnercirclefba.com/links · new lead every day</div>
    </AbsoluteFill>
  );
};

export const LeadOfDay: React.FC<LotdProps> = (p) => {
  const T = p.timing;
  const S = T
    ? { hook: [0, T.gap], gap: [T.gap, T.sales ?? T.fees], sales: [T.sales ?? T.fees, T.fees], fees: [T.fees, T.check], check: [T.check, T.cta], cta: [T.cta, T.total] }
    : { ...LOTD_SCENES, sales: [LOTD_SCENES.fees[0], LOTD_SCENES.fees[0]] };
  const len = (k: keyof typeof S) => S[k][1] - S[k][0];
  const feeCues = T?.feeCues ?? { sale: 6, fees: 30, cost: 30 + p.fees.length * 9 + 10, profit: 30 + p.fees.length * 9 + 30 };
  const waterfall = { headline: 'It sells. _Then the fees._', sale: { label: 'Sale', pence: p.sell }, fees: p.fees, cost: { label: 'Buy price', pence: p.buy }, profit: { pence: p.profit }, roi: p.roi, margin: p.margin, saleText: p.title.length > 34 ? p.title.slice(0, 32) + '…' : p.title, label: `LIVE LEAD · ${p.dateLabel.toUpperCase()} · NOT VAT-REGISTERED · PRICES CHANGE` };
  return (
    <AbsoluteFill style={{ background: EX.bg }}>
      <Backdrop beatFrames={[S.gap[0], ...(p.sales ? [S.sales[0]] : []), S.fees[0], S.check[0], S.cta[0]]} dim={0.55} />
      <Sequence from={S.hook[0]} durationInFrames={len('hook')}>
        <Shell frames={len('hook')} first>
          <Hook p={p} />
        </Shell>
      </Sequence>
      <Sequence from={S.gap[0]} durationInFrames={len('gap')}>
        <Shell frames={len('gap')}>
          <Gap p={p} frames={len('gap')} />
        </Shell>
      </Sequence>
      {p.sales && len('sales') > 20 && (
        <Sequence from={S.sales[0]} durationInFrames={len('sales')}>
          <Shell frames={len('sales')}>
            <SalesBeat n={p.sales.n} tag={p.sales.source === 'keepa' ? "Amazon 'bought in past month'" : p.sales.source === 'drops30' ? 'Keepa estimate' : 'Estimate'} frames={len('sales')} />
          </Shell>
        </Sequence>
      )}
      <Sequence from={S.fees[0]} durationInFrames={len('fees')}>
        <Shell frames={len('fees')}>
          <SaleWaterfall c={{ ...waterfall, _cues: feeCues }} frames={len('fees')} ep={{}} />
        </Shell>
      </Sequence>
      <Sequence from={S.check[0]} durationInFrames={len('check')}>
        <Shell frames={len('check')}>
          <Check p={p} />
        </Shell>
      </Sequence>
      <Sequence from={S.cta[0]}>{p.ctaMode === 'comment' ? <DmCta frames={len('cta')} dateLabel={p.dateLabel} /> : <Cta />}</Sequence>
      {p.words && <VoiceCaptions words={p.words} map={p.captionMap} />}
      <div style={{ position: 'absolute', left: SIDE, top: 200, fontFamily: FONT, fontSize: 24, fontWeight: 800, letterSpacing: 6, color: EX.gold }}>THE INNER CIRCLE · LEAD OF THE DAY</div>
    </AbsoluteFill>
  );
};
