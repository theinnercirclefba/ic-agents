// "The Inner Circle Explains · #NN" — voiced explainer reels (9:16, 30–50s).
// Props come pre-timed from lib/explainer.mjs (prepareEpisode): words with
// seconds, beat start frames, total length. Scenes change on beat boundaries;
// the backdrop (warehouse floor, parcels, light trails) never cuts.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { icons } from 'lucide-react';
import { C, FONT, SERIF, THEMES } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { FREE_CTA, FreeLeadLine, FreeLeadUrl } from '../kit/FreeLeadCta';
import { RollingNumber } from '../kit/RollingNumber';
import { ScreenCard } from '../ads/template/screens';
import type { ScreenId } from '../ads/template/spec';
import { Backdrop, EX } from './Backdrop';
import { Basket, DealPage, Doorstep, PrepShip, SaleWaterfall } from './Illustrated';
import { Hook } from './Hook';
import { PriceCompare, PriceList, ShelfScan } from './Illustrated2';
import { Calendar, FeeBars } from './Illustrated3';

const FPS = 30;
const END_FRAMES = 96; // keep in sync with lib/explainer.mjs
const SIDE = 72;
const STAGE_TOP = 330; // below label + platform UI
const CAP_TOP = 1330; // captions band; bottom 20% (y > 1536) stays clear

export type Word = { text: string; start: number; end: number };
export type Beat = { at: number | string; scene: string; content?: any };
export type ExplainerProps = {
  episode: { id: string; number: number | null; title: string; hookLine: string; beats: Beat[]; placeholder?: boolean; endInBeats?: boolean; captionJoin?: string[] };
  words: Word[];
  beatFrames: number[];
  bodyFrames: number;
  totalFrames: number;
};

const gbp = (p: number) => (p < 0 ? '−' : '') + '£' + (Math.abs(p) / 100).toFixed(2);
const inP = (f: number, at = 0, d = 16) => P.out4(prog(f, at, at + d));
const back = Easing.out(Easing.back(1.6));
const pop = (f: number, at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: back });

/** Rich text: _serif gold accent_ */
const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(_[^_]+_)/).map((part, i) =>
      part.startsWith('_') && part.endsWith('_') ? (
        <span key={i} style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite, letterSpacing: 0 }}>
          {part.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </>
);

const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: EX.card, border: `1.5px solid ${EX.cardBorder}`, borderRadius: 28, boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)', backdropFilter: 'blur(6px)', ...style }}>{children}</div>
);

const Eyebrow: React.FC<{ text: string; f: number; at?: number }> = ({ text, f, at = 0 }) => {
  const k = inP(f, at, 12);
  return <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 800, letterSpacing: 7, color: EX.gold, opacity: k, transform: `translateX(${(1 - k) * -30}px)` }}>{text}</div>;
};

const Icon: React.FC<{ name?: string; size: number; color?: string }> = ({ name, size, color = C.bg }) => {
  const I = (name && (icons as any)[name]) || icons.Package;
  return <I size={size} strokeWidth={2.2} color={color} />;
};

// ── scenes ──────────────────────────────────────────────────────────────────
type SceneP = { c: any; frames: number; ep: ExplainerProps['episode'] };

const TitleCard: React.FC<SceneP> = ({ c, ep }) => {
  const f = useCurrentFrame();
  const title: string = c.title ?? ep.title;
  const [big, ...rest] = title.split(', ');
  const tail = rest.join(', ');
  const k1 = inP(f, 2, 18);
  const k2 = inP(f, 12, 18);
  const streak = P.inOut3(prog(f, 16, 40));
  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 470, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: big.length > 10 ? 150 : 230, fontWeight: 900, letterSpacing: -8, lineHeight: 0.95, color: EX.ink, opacity: k1, transform: `scale(${lerp(1.25, 1, k1)})`, filter: k1 < 0.99 ? `blur(${(1 - k1) * 18}px)` : undefined, padding: '0 40px' }}>{big}</div>
        {tail && <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 84, color: EX.goldLite, marginTop: 18, opacity: k2, transform: `translateY(${(1 - k2) * 30}px)` }}>{tail}</div>}
        {/* straight light streak (deliberately no curved swoosh under type) */}
        <div style={{ margin: '34px auto 0', height: 4, width: `${streak * 62}%`, background: `linear-gradient(90deg, transparent, ${EX.goldLite}, transparent)`, boxShadow: `0 0 24px ${EX.gold}` }} />
        {(c.sub ?? ep.hookLine) && <div style={{ marginTop: 40, fontSize: 44, fontWeight: 600, color: EX.soft, padding: '0 90px', opacity: inP(f, 26) }}>{c.sub ?? ep.hookLine}</div>}
      </div>
    </AbsoluteFill>
  );
};

const Definition: React.FC<SceneP> = ({ c }) => {
  const f = useCurrentFrame();
  // split into words but keep _accent_ runs flagged (markup can span words)
  const words: { w: string; accent: boolean }[] = c.text
    .split(/(_[^_]+_)/)
    .flatMap((part: string) => {
      const accent = part.startsWith('_') && part.endsWith('_');
      return (accent ? part.slice(1, -1) : part).split(' ').filter(Boolean).map((w: string) => ({ w, accent }));
    });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 80 }}>
        <Eyebrow text={c.tag ?? 'WHAT IT MEANS'} f={f} />
        <div style={{ marginTop: 22, display: 'inline-block', fontSize: 120, fontWeight: 900, letterSpacing: -4, color: C.bg, background: `linear-gradient(135deg, ${EX.goldLite}, ${EX.gold})`, padding: '6px 34px 12px', borderRadius: 24, transform: `scale(${pop(f, 4)})`, transformOrigin: 'left center' }}>{c.term}</div>
        <div style={{ marginTop: 44, fontSize: 66, fontWeight: 700, lineHeight: 1.2, letterSpacing: -1.5, color: EX.ink }}>
          {words.map(({ w, accent }, i) => {
            const k = inP(f, 14 + i * 2.4, 10);
            return (
              <span key={i} style={{ display: 'inline-block', marginRight: 18, opacity: k, transform: `translateY(${(1 - k) * 16}px)`, filter: k < 0.99 ? `blur(${(1 - k) * 8}px)` : undefined, ...(accent ? { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite, letterSpacing: 0 } : {}) }}>
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Flow: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const steps: { label: string; icon?: string; sub?: string; _f?: number }[] = c.steps;
  const n = steps.length;
  // step i lands at its spoken cue (_f, from lib/explainer.mjs) or on an even rhythm
  const timed = steps.every((s) => typeof s._f === 'number');
  const gap = n > 4 ? 168 : 200;
  const top = STAGE_TOP + (c.title ? 150 : 60);
  const per = Math.max(10, Math.min(22, (frames - 40) / n));
  const stepAt = (i: number) => (timed ? Math.max(4, steps[i]._f!) : 6 + i * per * 0.9);
  const travel = timed
    ? steps.reduce((acc, _s, i) => (i === 0 ? 0 : acc + P.inOut3(prog(f, stepAt(i) - 14, stepAt(i) + 4))), 0) / (n - 1)
    : P.inOut3(prog(f, 10, 10 + per * n));
  const lineH = gap * (n - 1);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {c.title && (
        <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 20, fontSize: 64, fontWeight: 900, letterSpacing: -2, color: EX.ink, opacity: inP(f) }}>
          <Rich text={c.title} />
        </div>
      )}
      {/* the light trail connecting the steps, with a parcel riding it */}
      <div style={{ position: 'absolute', left: SIDE + 54, top: top + 54, width: 6, height: lineH, background: 'rgba(212,175,55,0.15)', borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: SIDE + 54, top: top + 54, width: 6, height: lineH * travel, background: `linear-gradient(180deg, ${EX.gold}, ${EX.goldLite})`, borderRadius: 3, boxShadow: `0 0 22px ${EX.gold}` }} />
      <div style={{ position: 'absolute', left: SIDE + 57 - 20, top: top + 54 + lineH * travel - 20, width: 40, height: 40, borderRadius: 8, background: `linear-gradient(135deg, ${EX.goldLite}, ${EX.gold})`, boxShadow: `0 0 30px ${EX.gold}`, transform: `rotate(${f * 3}deg)` }} />
      {steps.map((s, i) => {
        const k = pop(f, stepAt(i) - (timed ? 4 : 0));
        const lit = travel * (n - 1) >= i - 0.02;
        return (
          <div key={i} style={{ position: 'absolute', left: SIDE, right: SIDE, top: top + i * gap, display: 'flex', alignItems: 'center', gap: 34, opacity: Math.min(1, k * 1.4), transform: `translateX(${(1 - k) * 60}px)` }}>
            <div style={{ width: 114, height: 114, flexShrink: 0, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', background: lit ? `linear-gradient(135deg, ${EX.goldLite}, ${EX.gold})` : EX.card, border: `2px solid ${lit ? EX.goldLite : EX.cardBorder}`, boxShadow: lit ? `0 0 40px ${EX.gold}88` : undefined }}>
              <Icon name={s.icon} size={56} color={lit ? C.bg : EX.gold} />
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 5, color: EX.gold }}>STEP {i + 1}</div>
              <div style={{ fontSize: 54, fontWeight: 800, letterSpacing: -1.5, color: EX.ink, lineHeight: 1.08 }}>{s.label}</div>
              {s.sub && <div style={{ fontSize: 32, fontWeight: 600, color: EX.soft, marginTop: 4 }}>{s.sub}</div>}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Compare: React.FC<SceneP> = ({ c }) => {
  const f = useCurrentFrame();
  const cols: { name: string; pros?: string[]; cons?: string[] }[] = c.cols;
  const w = cols.length === 3 ? 296 : 450;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {c.title && (
        <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 20, fontSize: 64, fontWeight: 900, letterSpacing: -2, color: EX.ink, opacity: inP(f) }}>
          <Rich text={c.title} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: STAGE_TOP + (c.title ? 170 : 60), display: 'flex', justifyContent: 'center', gap: 22, perspective: 1400 }}>
        {cols.map((col, i) => {
          const k = pop(f, 6 + i * 8, 16);
          return (
            <Card key={i} style={{ width: w, padding: '30px 26px', opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 80}px) rotateY(${(i - (cols.length - 1) / 2) * -6}deg)` }}>
              <div style={{ fontSize: cols.length === 3 ? 44 : 54, fontWeight: 900, letterSpacing: -1.5, color: EX.goldLite, marginBottom: 18 }}>{col.name}</div>
              {(col.pros || []).map((p, j) => (
                <div key={`p${j}`} style={{ display: 'flex', gap: 12, fontSize: cols.length === 3 ? 28 : 33, fontWeight: 600, color: EX.ink, marginBottom: 14, opacity: inP(f, 22 + i * 8 + j * 5, 10) }}>
                  <icons.Check size={30} color={C.green} strokeWidth={3} style={{ flexShrink: 0, marginTop: 3 }} />
                  {p}
                </div>
              ))}
              {(col.cons || []).map((p, j) => (
                <div key={`c${j}`} style={{ display: 'flex', gap: 12, fontSize: cols.length === 3 ? 28 : 33, fontWeight: 600, color: EX.soft, marginBottom: 14, opacity: inP(f, 34 + i * 8 + j * 5, 10) }}>
                  <icons.X size={30} color={C.red} strokeWidth={3} style={{ flexShrink: 0, marginTop: 3 }} />
                  {p}
                </div>
              ))}
            </Card>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Maths: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const lines: { label: string; pence: number }[] = c.lines;
  const per = Math.max(7, Math.min(14, (frames - 50) / (lines.length + 1)));
  let running = c.start.pence;
  const rows = lines.map((l, i) => {
    const k = inP(f, 18 + i * per, 10);
    running -= l.pence * k;
    return { ...l, k };
  });
  const doneAt = 18 + lines.length * per + 6;
  const done = pop(f, doneAt, 16);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 10 }}>
        <Eyebrow text={c.title ?? 'THE MATHS'} f={f} />
        <Card style={{ marginTop: 22, padding: '30px 36px', transform: `scale(${lerp(0.94, 1, inP(f, 0, 16))})`, opacity: inP(f, 0, 12) }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 40, fontWeight: 800, color: EX.ink, paddingBottom: 14, borderBottom: `1px solid ${EX.cardBorder}` }}>
            <span>{c.start.label}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{gbp(c.start.pence)}</span>
          </div>
          {rows.map((r, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 600, color: EX.soft, height: 58, alignItems: 'center', opacity: r.k, transform: `translateX(${(1 - r.k) * 50}px)` }}>
              <span>{r.label}</span>
              <span style={{ fontVariantNumeric: 'tabular-nums', color: '#ff8a7a', fontWeight: 800 }}>−{gbp(r.pence)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 12, paddingTop: 16, borderTop: `2px solid ${EX.gold}` }}>
            <span style={{ fontSize: 42, fontWeight: 800, color: EX.ink }}>{c.result.label}</span>
            <span style={{ fontSize: 110, fontWeight: 900, letterSpacing: -4, fontVariantNumeric: 'tabular-nums', color: done > 0.5 ? C.green : EX.ink, transform: `scale(${1 + done * 0.05})`, transformOrigin: 'right', textShadow: done > 0.5 ? `0 0 30px ${C.green}55` : undefined }}>
              {gbp(Math.round(done > 0.5 ? c.result.pence : running))}
            </span>
          </div>
          {c.roi && <div style={{ textAlign: 'right', fontSize: 38, fontWeight: 800, color: EX.goldLite, opacity: done }}>{c.roi}% ROI</div>}
        </Card>
        {c.note && <div style={{ marginTop: 20, fontSize: 24, fontWeight: 800, letterSpacing: 3, color: EX.soft, opacity: done }}>{c.note}</div>}
      </div>
    </AbsoluteFill>
  );
};

const MythFact: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const flip = Math.min(frames * 0.42, 48);
  const strike = P.inOut3(prog(f, flip - 14, flip));
  const fk = pop(f, flip + 2, 18);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 40 }}>
        <Card style={{ padding: '30px 36px', opacity: lerp(1, 0.55, P.inOut3(prog(f, flip, flip + 12))), transform: `scale(${lerp(1, 0.94, P.inOut3(prog(f, flip, flip + 12)))}) translateY(${(1 - inP(f, 0)) * 40}px)` }}>
          <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 7, color: C.red }}>MYTH</div>
          <div style={{ marginTop: 12, fontSize: 56, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.15, color: EX.ink, position: 'relative' }}>
            {/* strike drawn per line (works when the myth wraps) */}
            <span style={{ backgroundImage: `linear-gradient(${C.red}, ${C.red})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 58%', backgroundSize: `${strike * 100}% 6px`, WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone' } as React.CSSProperties}>“{c.myth}”</span>
          </div>
        </Card>
        <Card style={{ marginTop: 34, padding: '30px 36px', border: `2px solid ${EX.gold}`, boxShadow: `0 0 60px ${EX.gold}33`, opacity: Math.min(1, fk * 1.3), transform: `translateY(${(1 - fk) * 80}px)` }}>
          <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 7, color: C.green }}>FACT</div>
          <div style={{ marginTop: 12, fontSize: 52, fontWeight: 700, letterSpacing: -1.2, lineHeight: 1.18, color: EX.ink }}>
            <Rich text={c.fact} />
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

const Checklist: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const items: { text: string; _f?: number }[] = c.items.map((it: any) => (typeof it === 'string' ? { text: it } : it));
  const per = Math.max(8, Math.min(20, (frames - 30) / items.length));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 20 }}>
        <div style={{ fontSize: 66, fontWeight: 900, letterSpacing: -2, color: EX.ink, opacity: inP(f) }}>
          <Rich text={c.title ?? 'Before you buy:'} />
        </div>
        <div style={{ marginTop: 40 }}>
          {items.map((it, i) => {
            const at = typeof it._f === 'number' ? Math.max(6, it._f - 4) : 12 + i * per;
            const k = inP(f, at, 10);
            const tick = pop(f, at + 6, 12);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, marginBottom: 30, opacity: k, transform: `translateX(${(1 - k) * 50}px)` }}>
                <div style={{ width: 70, height: 70, borderRadius: 18, flexShrink: 0, border: `3px solid ${EX.gold}`, background: tick > 0.5 ? `linear-gradient(135deg, ${EX.goldLite}, ${EX.gold})` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: tick > 0.5 ? `0 0 26px ${EX.gold}88` : undefined }}>
                  <icons.Check size={44} strokeWidth={3.4} color={C.bg} style={{ transform: `scale(${tick})` }} />
                </div>
                <div style={{ fontSize: 48, fontWeight: 700, letterSpacing: -1, color: EX.ink, lineHeight: 1.15 }}>{it.text}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Our own illustrative price-history chart (no third-party chart branding): two
// dips — one recovers, one stays low — to show why history matters.
const PriceHistory: React.FC<{ f: number }> = ({ f }) => {
  const W = 900, H = 520;
  const mk = (seed: number, recover: boolean) =>
    Array.from({ length: 61 }, (_, i) => {
      const base = 0.35 + Math.sin(i * 0.5 + seed) * 0.03 + Math.sin(i * 1.7 + seed * 2) * 0.015;
      const dip = i >= 28 && i <= 38 ? 0.32 : 0;
      const after = i > 38 ? (recover ? 0 : 0.3) : 0;
      return base + dip + after;
    });
  const draw = P.inOut3(prog(f, 6, 46));
  const path = (pts: number[]) => pts.map((v, i) => `${i ? 'L' : 'M'}${(i / 60) * W},${v * H}`).join(' ');
  const A = mk(1, true);
  const B = mk(4, false);
  const lab = inP(f, 44, 12);
  return (
    <Card style={{ width: W + 80, padding: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 28, fontWeight: 800, color: EX.ink }}>
        <span>Price history · 90 days</span>
        <span style={{ color: EX.soft, fontSize: 22, letterSpacing: 3 }}>ILLUSTRATIVE</span>
      </div>
      <svg width={W} height={H} style={{ marginTop: 20, overflow: 'visible' }}>
        {[0.25, 0.5, 0.75].map((y) => <line key={y} x1={0} x2={W} y1={y * H} y2={y * H} stroke="rgba(244,239,228,0.08)" strokeWidth={2} />)}
        <path d={path(A)} fill="none" stroke={C.green} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} style={{ filter: `drop-shadow(0 0 10px ${C.green}88)` }} />
        <path d={path(B)} fill="none" stroke="#ff8a7a" strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} style={{ filter: 'drop-shadow(0 0 10px #ff8a7a88)' }} />
        <rect x={(28 / 60) * W} y={0} width={(10 / 60) * W} height={H} fill="rgba(212,175,55,0.08)" opacity={lab} />
      </svg>
      <div style={{ display: 'flex', gap: 34, marginTop: 18, fontFamily: FONT, fontSize: 30, fontWeight: 700, opacity: lab }}>
        <span style={{ color: C.green }}>● Recovered</span>
        <span style={{ color: '#ff8a7a' }}>● Stayed low</span>
      </div>
    </Card>
  );
};

const UiShot: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const k = inP(f, 0, 22);
  const t = prog(f, 0, frames);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {c.caption && (
        <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 20, fontSize: 60, fontWeight: 900, letterSpacing: -2, color: EX.ink, opacity: inP(f, 6) }}>
          <Rich text={c.caption} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: STAGE_TOP + (c.caption ? 240 : 120), display: 'flex', justifyContent: 'center', perspective: 1800 }}>
        <div style={{ transform: `rotateX(${lerp(14, 6, t)}deg) rotateY(${lerp(-16, -6, t)}deg) translateY(${(1 - k) * 160}px) scale(${lerp(0.9, 1.02, t)})`, opacity: k, filter: `drop-shadow(0 40px 80px rgba(0,0,0,0.6)) drop-shadow(0 0 40px ${EX.gold}44)` }}>
          {c.screen === 'priceHistory' ? <PriceHistory f={f} /> : <ScreenCard id={c.screen as ScreenId} width={940} />}
        </div>
      </div>
      <div style={{ position: 'absolute', left: SIDE, top: CAP_TOP - 70, fontSize: 22, fontWeight: 800, letterSpacing: 4, color: EX.soft, opacity: k }}>{c.label ?? 'INNER CIRCLE TOOL · EXAMPLE DATA'}</div>
    </AbsoluteFill>
  );
};

const StatBig: React.FC<SceneP> = ({ c }) => {
  const f = useCurrentFrame();
  const k = inP(f, 0, 18);
  const numeric = typeof c.countTo === 'number';
  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: STAGE_TOP + 160, width: '100%', textAlign: 'center' }}>
        {c.eyebrow && <Eyebrow text={c.eyebrow} f={f} />}
        <div style={{ marginTop: 20, opacity: k, transform: `scale(${lerp(1.2, 1, k)})`, filter: k < 0.99 ? `blur(${(1 - k) * 14}px)` : undefined }}>
          {numeric ? (
            <span style={{ display: 'inline-flex', alignItems: 'baseline' }}>
              {c.prefix && <span style={{ fontSize: 200, fontWeight: 900, color: EX.goldLite }}>{c.prefix}</span>}
              <RollingNumber to={c.countTo} size={250} gradient={`linear-gradient(180deg, ${EX.goldLite}, ${EX.gold})`} duration={40} delay={4} />
              {c.suffix && <span style={{ fontSize: 160, fontWeight: 900, color: EX.goldLite }}>{c.suffix}</span>}
            </span>
          ) : (
            <span style={{ fontSize: c.size ?? 250, fontWeight: 900, letterSpacing: -10, whiteSpace: 'nowrap', background: `linear-gradient(180deg, ${EX.goldLite}, ${EX.gold})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{c.value}</span>
          )}
        </div>
        <div style={{ marginTop: 10, fontSize: 58, fontWeight: 800, letterSpacing: -1.5, color: EX.ink, padding: '0 80px', opacity: inP(f, 14) }}>
          <Rich text={c.label} />
        </div>
        {c.sub && <div style={{ marginTop: 18, fontSize: 32, fontWeight: 600, color: EX.soft, padding: '0 100px', opacity: inP(f, 22) }}>{c.sub}</div>}
      </div>
    </AbsoluteFill>
  );
};

const EndCardScene: React.FC<SceneP> = () => <EndCard />;

const SCENES: Record<string, React.FC<SceneP>> = { calendar: Calendar, feeBars: FeeBars, priceCompare: PriceCompare, shelfScan: ShelfScan, priceList: PriceList, hook: Hook, dealPage: DealPage, basket: Basket, doorstep: Doorstep, prepShip: PrepShip, saleWaterfall: SaleWaterfall, endCard: EndCardScene, titleCard: TitleCard, definition: Definition, flow: Flow, compare: Compare, maths: Maths, mythFact: MythFact, checklist: Checklist, uiShot: UiShot, statBig: StatBig };

/** Each scene enters mid-motion and exits on a zoom-through blur (no overlap). */
const SceneShell: React.FC<{ frames: number; first?: boolean; children: React.ReactNode }> = ({ frames, first, children }) => {
  const f = useCurrentFrame();
  // the opening scene is fully visible on frame 0 (thumbnail / scroll-stop)
  const enter = first ? 1 : P.out4(prog(f, 0, 9));
  const exit = P.in4(prog(f, frames - 7, frames));
  const drift = lerp(0, -18, prog(f, 0, frames));
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(enter * 1.6, 1) * (1 - exit),
        transform: `translateY(${drift}px) scale(${lerp(0.94, 1, enter) * (1 + exit * 0.14)})`,
        filter: enter < 0.99 || exit > 0.01 ? `blur(${(1 - enter) * 14 + exit * 18}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// ── captions: word-by-word, gold active word ────────────────────────────────
type Page = { words: (Word & { i: number })[]; start: number; end: number };
const paginate = (words: Word[]): Page[] => {
  const pages: Page[] = [];
  let cur: Page | null = null;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const brk = !cur || cur.words.length >= 4 || (prev && /[.?!,:;]$/.test(prev.text)) || (prev && w.start - prev.end > 0.35);
    if (brk) {
      if (cur) pages.push(cur);
      cur = { words: [], start: w.start, end: w.end };
    }
    cur!.words.push({ ...w, i });
    cur!.end = w.end;
  });
  if (cur) pages.push(cur);
  return pages;
};

/** Merge spoken spellings back for display ("O" + "A." → "OA."); timing spans the merged words. */
const joinCaptions = (words: Word[], joins: string[]) => {
  if (!joins.length) return words;
  const out: Word[] = [];
  for (let i = 0; i < words.length; i++) {
    const hit = joins.find((j) => j.split(' ').every((p, k) => words[i + k]?.text === p));
    if (hit) {
      const n = hit.split(' ').length;
      out.push({ text: hit.replace(/ /g, ''), start: words[i].start, end: words[i + n - 1].end });
      i += n - 1;
    } else out.push(words[i]);
  }
  return out;
};

const Captions: React.FC<{ words: Word[]; until: number; joins?: string[] }> = ({ words: raw, until, joins = [] }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const words = React.useMemo(() => joinCaptions(raw, joins), [raw, joins]);
  const pages = React.useMemo(() => paginate(words), [words]);
  if (f >= until) return null;
  const idx = pages.findIndex((p, i) => t >= p.start - 0.05 && t < (pages[i + 1]?.start ?? p.end + 0.6) - 0.05);
  const page = pages[idx];
  if (!page) return null;
  const k = P.out4(prog(f, page.start * FPS - 2, page.start * FPS + 4));
  return (
    <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: CAP_TOP, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.12, letterSpacing: -1.5, opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
      {page.words.map((w) => {
        const active = t >= w.start && t < w.end + 0.05;
        const said = t >= w.start;
        return (
          <span key={w.i} style={{ display: 'inline-block', margin: '0 10px', color: active ? EX.goldLite : said ? EX.ink : 'rgba(244,239,228,0.55)', transform: `scale(${active ? 1.08 : 1})`, textShadow: active ? `0 0 26px ${EX.gold}99, 0 4px 18px rgba(0,0,0,0.8)` : '0 4px 18px rgba(0,0,0,0.85)' }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const a = inP(f, 0, 16);
  const b = inP(f, 12, 14);
  const dark = THEMES.dark;
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 660, width: '100%', opacity: a, transform: `translateY(${(1 - a) * 40}px)`, filter: a < 0.99 ? `blur(${(1 - a) * 12}px)` : undefined }}>
        <FreeLeadLine theme={dark} size={90} />
      </div>
      <div style={{ position: 'absolute', top: 940, fontFamily: FONT, background: dark.accentGrad, color: C.bg, fontWeight: 900, fontSize: 54, padding: '28px 66px', borderRadius: 999, opacity: b, transform: `translateY(${(1 - b) * 30}px)`, boxShadow: `0 0 60px ${C.gold}66` }}>{FREE_CTA.button}</div>
      <FreeLeadUrl theme={dark} style={{ position: 'absolute', top: 1100, width: '100%', opacity: b }} />
    </AbsoluteFill>
  );
};

export const Explainer: React.FC<ExplainerProps> = ({ episode, words, beatFrames, bodyFrames }) => {
  const f = useCurrentFrame();
  const label = `THE INNER CIRCLE EXPLAINS${episode.number != null ? ` · #${String(episode.number).padStart(2, '0')}` : ''}`;
  return (
    <AbsoluteFill style={{ background: EX.bg }}>
      <Backdrop beatFrames={[...beatFrames, bodyFrames]} dim={f >= bodyFrames ? 0.7 : 0.55} />
      {episode.beats.map((b, i) => {
        const from = beatFrames[i];
        const len = (beatFrames[i + 1] ?? bodyFrames) - from;
        const S = SCENES[b.scene];
        return (
          <Sequence key={i} from={from} durationInFrames={len}>
            <SceneShell frames={b.scene === 'endCard' ? len + 30 : len} first={i === 0}>
              <S c={b.content ?? {}} frames={len} ep={episode} />
            </SceneShell>
          </Sequence>
        );
      })}
      {!episode.endInBeats && (
        <Sequence from={bodyFrames}>
          <EndCard />
        </Sequence>
      )}
      <Captions words={words} until={episode.endInBeats ? Infinity : bodyFrames} joins={episode.captionJoin} />
      <div style={{ position: 'absolute', left: SIDE, top: 200, fontFamily: FONT, fontSize: 24, fontWeight: 800, letterSpacing: 6, color: EX.gold, opacity: 0.9 }}>{label}</div>
      {episode.placeholder && <div style={{ position: 'absolute', right: SIDE, top: 196, fontFamily: FONT, fontSize: 20, fontWeight: 800, letterSpacing: 3, color: C.red, border: `1px solid ${C.red}`, padding: '6px 12px', borderRadius: 8 }}>PLACEHOLDER VOICE</div>}
    </AbsoluteFill>
  );
};
