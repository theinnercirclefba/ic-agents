// Illustrated worked-example scenes for "The Inner Circle Explains".
// Each shows the step happening instead of naming it (Lewis 2026-10-15): a deal
// page with the price dropping, a basket going to N and checking out, parcels at
// the door → relabelled → shipped into the warehouse, and a sale coming in with
// every fee peeling off down to profit / ROI / margin.
// All pages are OUR OWN generic mock-ups: no marketplace logo, smile, fonts,
// colours or page chrome are copied. Parcels are plain gold. Labelled ILLUSTRATIVE
// / EXAMPLE on screen. Phase timing comes from content._cues (word cues resolved in
// lib/explainer.mjs) with sensible fallbacks.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { icons } from 'lucide-react';
import { C, FONT, SERIF } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { EX } from './Backdrop';

type SceneP = { c: any; frames: number; ep: any };
const SIDE = 72;
const STAGE_TOP = 330;
const gbp = (p: number) => '£' + (p / 100).toFixed(2);
const inP = (f: number, at = 0, d = 16) => P.out4(prog(f, at, at + d));
const back = Easing.out(Easing.back(1.7));
const pop = (f: number, at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: back });
const cue = (c: any, name: string, fallback: number) => (typeof c?._cues?.[name] === 'number' ? c._cues[name] : fallback);

const Tag: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ position: 'absolute', fontFamily: FONT, fontSize: 21, fontWeight: 800, letterSpacing: 4, color: EX.soft, ...style }}>{text}</div>
);

const Headline: React.FC<{ text?: string; f: number }> = ({ text, f }) =>
  text ? (
    <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 4, fontFamily: FONT, fontSize: 58, fontWeight: 900, letterSpacing: -2, color: EX.ink, opacity: inP(f, 0, 12) }}>
      {text.split(/(_[^_]+_)/).map((p, i) =>
        p.startsWith('_') && p.endsWith('_') ? (
          <span key={i} style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite, letterSpacing: 0 }}>{p.slice(1, -1)}</span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  ) : null;

/** Product thumbnail: a glowing string of fairy lights (our drawing). */
const Swatch: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.12, background: 'radial-gradient(circle at 50% 40%, #3a2a0c, #0c0a06 72%)', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
    <svg width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
      <path d={`M ${size * 0.05} ${size * 0.35} Q ${size * 0.5} ${size * 0.75} ${size * 0.95} ${size * 0.35}`} stroke="#5a4a2a" strokeWidth={2} fill="none" />
      <path d={`M ${size * 0.05} ${size * 0.6} Q ${size * 0.5} ${size * 0.95} ${size * 0.95} ${size * 0.6}`} stroke="#5a4a2a" strokeWidth={2} fill="none" />
    </svg>
    {Array.from({ length: 14 }, (_, i) => {
      const row = i < 7 ? 0 : 1;
      const t = (i % 7) / 6;
      const x = 0.08 + t * 0.84;
      const y = (row ? 0.6 : 0.35) + Math.sin(t * Math.PI) * 0.17;
      return <span key={i} style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: size * 0.07, height: size * 0.07, marginLeft: -size * 0.035, borderRadius: 99, background: C.goldLite, boxShadow: `0 0 ${size * 0.08}px ${C.goldLite}` }} />;
    })}
  </div>
);

/** Floating phone (2.5D tilt) with a light "shop" screen — neutral, unbranded chrome. */
const Phone: React.FC<{ f: number; frames: number; children: React.ReactNode; tilt?: number }> = ({ f, frames, children, tilt = 1 }) => {
  const k = inP(f, 0, 22);
  const t = prog(f, 0, frames);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: STAGE_TOP + 110, display: 'flex', justifyContent: 'center', perspective: 1800 }}>
      <div
        style={{
          width: 600,
          height: 820,
          borderRadius: 64,
          padding: 16,
          background: 'linear-gradient(160deg, #2a2620, #0d0c0a)',
          boxShadow: `0 50px 120px rgba(0,0,0,0.7), 0 0 60px ${EX.gold}33, inset 0 0 0 2px rgba(212,175,55,0.25)`,
          transform: `rotateY(${lerp(-18, -8, t) * tilt}deg) rotateX(${lerp(10, 4, t) * tilt}deg) translateY(${(1 - k) * 200}px)`,
          opacity: k,
        }}
      >
        <div style={{ width: '100%', height: '100%', borderRadius: 50, overflow: 'hidden', background: '#f6f5f2', position: 'relative', fontFamily: FONT, color: '#16181d' }}>
          {/* neutral shop chrome: slate bar + search pill (no marketplace styling) */}
          <div style={{ height: 120, background: '#232833', padding: '46px 26px 0', display: 'flex', alignItems: 'center', gap: 14 }}>
            <icons.Menu size={30} color="#cfd5df" />
            <div style={{ flex: 1, height: 50, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', color: '#8a8f99', fontSize: 22 }}>
              <icons.Search size={22} color="#8a8f99" /> Search
            </div>
            <icons.ShoppingBasket size={32} color="#cfd5df" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

// ── 1. dealPage: price drops well below where it usually sits ───────────────
export const DealPage: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const drop = cue(c, 'drop', Math.round(frames * 0.28));
  const d = P.inOut3 ? P.inOut3(prog(f, drop, drop + 22)) : prog(f, drop, drop + 22);
  const price = Math.round(lerp(c.usualPence, c.nowPence, d));
  const pct = Math.round((1 - c.nowPence / c.usualPence) * 100);
  const badge = pop(f, drop + 18, 14);
  const strike = P.out4(prog(f, drop + 4, drop + 20));
  return (
    <AbsoluteFill>
      <Headline text={c.headline} f={f} />
      <Phone f={f} frames={frames}>
        <div style={{ padding: '26px 30px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', background: '#fff', borderRadius: 24, padding: 22, boxShadow: '0 6px 20px rgba(0,0,0,0.06)' }}>
            <Swatch size={290} />
          </div>
          <div style={{ marginTop: 22, fontSize: 30, fontWeight: 700, lineHeight: 1.2 }}>{c.title}</div>
          <div style={{ marginTop: 6, fontSize: 20, color: '#6b7280', fontWeight: 600 }}>{c.subtitle ?? 'Home & Kitchen'}</div>
          <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 70, fontWeight: 900, letterSpacing: -2, fontVariantNumeric: 'tabular-nums', color: d > 0.02 ? '#b4232a' : '#16181d' }}>{gbp(price)}</span>
            <span style={{ fontSize: 30, fontWeight: 900, color: '#fff', background: '#b4232a', borderRadius: 12, padding: '6px 14px', transform: `scale(${badge})`, opacity: badge ? 1 : 0 }}>−{pct}%</span>
          </div>
          <div style={{ fontSize: 24, color: '#6b7280', fontWeight: 600, position: 'relative', display: 'inline-block', opacity: inP(f, drop, 10) }}>
            Typical price: {gbp(c.usualPence)}
            <div style={{ position: 'absolute', left: 0, top: '52%', height: 3, width: `${strike * 100}%`, background: '#6b7280' }} />
          </div>
          <div style={{ marginTop: 22, height: 74, borderRadius: 18, background: `linear-gradient(135deg, ${EX.goldLite}, ${EX.gold})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 900, color: '#1a1406' }}>Add to basket</div>
        </div>
      </Phone>
      {/* side price line dipping in sync */}
      <svg width={300} height={160} style={{ position: 'absolute', right: 30, top: STAGE_TOP + 150, opacity: inP(f, drop - 6, 12) }}>
        <path d={`M0,40 L80,36 L150,44 L${150 + 60 * d},${44 + 90 * d} L${210 + 80 * d},${44 + 92 * d}`} fill="none" stroke="#ff8a7a" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 10px #ff8a7a)' }} />
      </svg>
      <Tag text={c.label ?? 'ILLUSTRATIVE · NOT A REAL LISTING'} style={{ left: SIDE, top: 1286 }} />
    </AbsoluteFill>
  );
};

// ── 2. basket: quantity to N, checkout, order placed ────────────────────────
export const Basket: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const checkout = cue(c, 'checkout', Math.round(frames * 0.62));
  const placed = cue(c, 'placed', Math.min(frames - 18, checkout + 14));
  const t0 = 10;
  const qty = Math.max(1, Math.min(c.qty, 1 + Math.floor(((f - t0) / Math.max(1, checkout - 6 - t0)) * (c.qty - 1) + 0.0001)));
  const tapping = f >= t0 && f < checkout - 4 && qty < c.qty;
  const tapPulse = tapping ? 1 - ((f - t0) % 4) / 4 : 0;
  const press = f >= checkout && f < checkout + 5;
  const done = pop(f, placed, 16);
  return (
    <AbsoluteFill>
      <Headline text={c.headline} f={f} />
      <Phone f={f} frames={frames}>
        <div style={{ padding: '26px 30px' }}>
          <div style={{ fontSize: 40, fontWeight: 900 }}>Basket</div>
          <div style={{ marginTop: 20, background: '#fff', borderRadius: 22, padding: 20, display: 'flex', gap: 18, alignItems: 'center', boxShadow: '0 6px 20px rgba(0,0,0,0.06)' }}>
            {c.thumb === 'box' ? (
              <div style={{ width: 130, height: 130, flexShrink: 0, borderRadius: 14, background: 'linear-gradient(150deg, #ffcf4a, #ff6f61 50%, #4ab0ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 36 }}>150</div>
            ) : (
              <Swatch size={130} />
            )}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}>{c.title ?? 'LED Fairy Lights, 200 bulbs'}</div>
              <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6, color: '#b4232a' }}>{gbp(c.unitPence)}</div>
              <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', border: '2px solid #d6d3cc', borderRadius: 14, overflow: 'hidden' }}>
                <span style={{ width: 54, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><icons.Minus size={24} /></span>
                <span style={{ width: 70, textAlign: 'center', fontSize: 30, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{qty}</span>
                <span style={{ width: 54, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: tapping ? `rgba(212,175,55,${0.25 + tapPulse * 0.5})` : 'transparent', position: 'relative' }}>
                  <icons.Plus size={24} />
                  {tapping && <span style={{ position: 'absolute', width: 60 + (1 - tapPulse) * 30, height: 60 + (1 - tapPulse) * 30, borderRadius: 99, border: `3px solid ${EX.gold}`, opacity: tapPulse }} />}
                </span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 26, display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 700 }}>
            <span>Subtotal ({qty} item{qty > 1 ? 's' : ''})</span>
            <span style={{ fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{gbp(qty * c.unitPence)}</span>
          </div>
          <div style={{ marginTop: 22, height: 76, borderRadius: 18, background: `linear-gradient(135deg, ${EX.goldLite}, ${EX.gold})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 900, color: '#1a1406', transform: `scale(${press ? 0.95 : 1})` }}>Proceed to checkout</div>
          {/* order placed overlay */}
          <div style={{ position: 'absolute', left: 30, right: 30, top: 330, background: '#fff', borderRadius: 26, padding: '34px 30px', boxShadow: '0 20px 60px rgba(0,0,0,0.18)', textAlign: 'center', transform: `scale(${done})`, opacity: done ? 1 : 0 }}>
            <div style={{ width: 96, height: 96, margin: '0 auto', borderRadius: 99, background: '#1f8a4c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <icons.Check size={60} color="#fff" strokeWidth={3.4} />
            </div>
            <div style={{ marginTop: 18, fontSize: 38, fontWeight: 900 }}>Order placed</div>
            <div style={{ marginTop: 6, fontSize: 26, color: '#6b7280', fontWeight: 700 }}>
              {c.qty} × {gbp(c.unitPence)} = {gbp(c.qty * c.unitPence)}
            </div>
          </div>
        </div>
      </Phone>
      <Tag text={c.label ?? 'ILLUSTRATIVE · EXAMPLE ORDER'} style={{ left: SIDE, top: 1286 }} />
    </AbsoluteFill>
  );
};

// ── 3/4. doorstep → relabel → ship into the warehouse ───────────────────────
const Box: React.FC<{ s: number; label?: number; style?: React.CSSProperties }> = ({ s, label = 0, style }) => (
  <div style={{ width: s, height: s * 0.78, position: 'relative', ...style }}>
    {/* front + top + side faces (2.5D) */}
    <div style={{ position: 'absolute', left: 0, bottom: 0, width: s * 0.82, height: s * 0.6, background: `linear-gradient(160deg, ${C.gold}, ${C.goldDark})`, borderRadius: 6 }} />
    <div style={{ position: 'absolute', left: s * 0.82, bottom: 0, width: s * 0.18, height: s * 0.6, background: '#7a5f12', transform: 'skewY(-40deg)', transformOrigin: 'left bottom', borderRadius: 4 }} />
    <div style={{ position: 'absolute', left: 0, bottom: s * 0.6, width: s * 0.82, height: s * 0.18, background: C.goldLite, transform: 'skewX(-50deg)', transformOrigin: 'left bottom', borderRadius: 4 }} />
    <div style={{ position: 'absolute', left: s * 0.37, bottom: 0, width: s * 0.08, height: s * 0.6, background: 'rgba(110,80,10,0.35)' }} />
    {label > 0 && (
      <div style={{ position: 'absolute', left: s * 0.08, bottom: s * 0.12, width: s * 0.5, height: s * 0.34, background: '#fff', borderRadius: 4, padding: s * 0.03, transform: `translateY(${(1 - label) * -s * 0.6}px) rotate(${(1 - label) * -12}deg)`, opacity: label > 0.01 ? 1 : 0, boxShadow: '0 4px 10px rgba(0,0,0,0.25)' }}>
        <div style={{ display: 'flex', gap: s * 0.008, height: '58%' }}>
          {Array.from({ length: 22 }, (_, i) => <span key={i} style={{ width: i % 3 ? s * 0.006 : s * 0.012, background: '#111' }} />)}
        </div>
        <div style={{ fontFamily: FONT, fontSize: s * 0.05, fontWeight: 800, color: '#111', marginTop: s * 0.01, letterSpacing: 1 }}>X00EXAMPLE · NEW</div>
      </div>
    )}
  </div>
);

const ShipFlow: React.FC<SceneP & { phases: string[] }> = ({ c, frames, phases }) => {
  const f = useCurrentFrame();
  const has = (p: string) => phases.includes(p);
  const n = phases.length;
  const tArrive = has('arrive') ? cue(c, 'arrive', 0) : -999;
  const tLabel = has('label') ? cue(c, 'label', has('arrive') ? Math.round(frames / n) : 0) : -999;
  const tShip = has('ship') ? cue(c, 'ship', Math.round((frames * (n - 1)) / n)) : 9999;
  const phase = f >= tShip ? 'ship' : f >= tLabel && tLabel >= 0 ? 'label' : 'arrive';
  const px = (a: number, b: number) => (f >= a && f < b ? Math.min(inP(f, a, 10), 1 - inP(f, b - 8, 8)) : 0);
  const oArrive = has('arrive') ? px(tArrive, has('label') ? tLabel : tShip) : 0;
  const oLabel = has('label') ? px(tLabel, has('ship') ? tShip : 99999) : 0;
  const oShip = has('ship') ? inP(f, tShip, 10) : 0;
  const steps = [
    has('arrive') && { k: 'arrive', t: c.arriveText ?? 'It arrives at your door' },
    has('label') && { k: 'label', t: c.labelText ?? 'Relabel each unit' },
    has('ship') && { k: 'ship', t: c.shipText ?? 'Send it into the FBA warehouse' },
  ].filter(Boolean) as { k: string; t: string }[];
  const drop = (i: number) => interpolate(f, [tArrive + i * 2, tArrive + i * 2 + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.bounce) });
  const shipT = P.inOut3 ? P.inOut3(prog(f, tShip + 4, tShip + 34)) : prog(f, tShip + 4, tShip + 34);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Headline text={c.headline} f={f} />
      {/* step rail */}
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + (c.headline ? 100 : 20), display: 'flex', gap: 12 }}>
        {steps.map((s, i) => {
          const on = s.k === phase;
          return (
            <div key={s.k} style={{ flex: 1, padding: '14px 16px', borderRadius: 18, border: `2px solid ${on ? EX.gold : EX.cardBorder}`, background: on ? 'rgba(212,175,55,0.14)' : EX.card, opacity: inP(f, i * 4, 12) }}>
              <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 4, color: EX.gold }}>STEP {i + 1}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: on ? EX.ink : EX.soft, lineHeight: 1.15, marginTop: 4 }}>{s.t}</div>
            </div>
          );
        })}
      </div>
      {/* ARRIVE: a front door, parcels drop onto the step */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: STAGE_TOP + 290, height: 720, opacity: oArrive }}>
        <div style={{ position: 'absolute', left: 190, top: 40, width: 700, height: 560, background: 'linear-gradient(180deg, #2a241c, #1a1611)', borderRadius: 12, boxShadow: 'inset 0 0 0 2px rgba(212,175,55,0.12)' }}>
          {Array.from({ length: 9 }, (_, r) => (
            <div key={r} style={{ position: 'absolute', left: 0, right: 0, top: r * 62, height: 2, background: 'rgba(212,175,55,0.07)' }} />
          ))}
          <div style={{ position: 'absolute', left: 250, top: 80, width: 200, height: 420, background: 'linear-gradient(180deg, #3b2f1e, #2a2116)', borderRadius: '100px 100px 6px 6px', border: '4px solid #4a3b24' }}>
            <div style={{ position: 'absolute', right: 26, top: 220, width: 16, height: 16, borderRadius: 99, background: EX.gold, boxShadow: `0 0 12px ${EX.gold}` }} />
          </div>
          <div style={{ position: 'absolute', left: 280, top: 30, width: 140, height: 30, borderRadius: 8, background: '#3b2f1e', color: EX.goldLite, fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 3 }}>No. 12</div>
        </div>
        <div style={{ position: 'absolute', left: 130, top: 600, width: 820, height: 40, background: '#2e281f', borderRadius: 8 }} />
        {[0, 1, 2, 3, 4].map((i) => {
          const k = drop(i);
          const pos = [[335, 470], [465, 470], [595, 470], [400, 380], [530, 380]][i];
          return <Box key={i} s={150} style={{ position: 'absolute', left: pos[0], top: pos[1] - (1 - k) * 500, opacity: k > 0.01 ? 1 : 0 }} />;
        })}
        <div style={{ position: 'absolute', right: 120, top: 120, padding: '10px 18px', borderRadius: 14, background: '#1f8a4c', color: '#fff', fontSize: 26, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${pop(f, tArrive + 12)})` }}>
          <icons.PackageCheck size={30} color="#fff" /> Delivered
        </div>
      </div>
      {/* LABEL: close-up, a fresh label slaps on */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: STAGE_TOP + 300, height: 720, opacity: oLabel, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', transform: `scale(${lerp(0.9, 1, inP(f, tLabel, 18))})` }}>
          <Box s={560} label={pop(f, tLabel + 3, 12)} />
          <div style={{ position: 'absolute', left: -20, top: -60, fontSize: 28, fontWeight: 800, color: EX.soft, opacity: inP(f, tLabel + 8) }}>Each unit gets its own barcode label</div>
        </div>
      </div>
      {/* SHIP: labelled parcels glide into the warehouse grid */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: STAGE_TOP + 300, height: 720, opacity: oShip }}>
        <div style={{ position: 'absolute', left: 120, top: 120, width: 840, height: 520, perspective: 1200 }}>
          <div style={{ position: 'absolute', inset: 0, transform: 'rotateX(55deg) rotateZ(-20deg)', backgroundImage: `linear-gradient(${EX.line} 2px, transparent 2px), linear-gradient(90deg, ${EX.line} 2px, transparent 2px)`, backgroundSize: '70px 70px', border: `2px solid ${EX.cardBorder}`, borderRadius: 18 }} />
        </div>
        <svg width={1080} height={720} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 80 600 C 300 560, 520 420, 760 300" fill="none" stroke={EX.goldLite} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - shipT} style={{ filter: `drop-shadow(0 0 16px ${EX.gold})` }} />
        </svg>
        {[0, 1, 2].map((i) => {
          const t = Math.max(0, Math.min(1, shipT * 1.25 - i * 0.12));
          const x = lerp(170, 690, t);
          const y = lerp(520, 210, t);
          return <Box key={i} s={lerp(170, 90, t)} label={1} style={{ position: 'absolute', left: x - i * 40, top: y + i * 30, opacity: t > 0.98 ? 0.6 : 1 }} />;
        })}
        <div style={{ position: 'absolute', right: 90, top: 150, padding: '12px 20px', borderRadius: 14, border: `2px solid ${EX.gold}`, color: EX.goldLite, fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 10, background: EX.card, opacity: inP(f, tShip + 18) }}>
          <icons.Warehouse size={30} color={EX.goldLite} /> FBA warehouse
        </div>
      </div>
      <Tag text={c.label ?? 'ILLUSTRATIVE'} style={{ left: SIDE, top: 1286 }} />
    </AbsoluteFill>
  );
};

export const Doorstep: React.FC<SceneP> = (p) => <ShipFlow {...p} phases={p.c.phases ?? ['arrive', 'label', 'ship']} />;
export const PrepShip: React.FC<SceneP> = (p) => <ShipFlow {...p} phases={p.c.phases ?? ['label', 'ship']} />;

// ── 5. saleWaterfall: price recovers → sale lands → fees peel off → profit ─
export const SaleWaterfall: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const fees: { label: string; pence: number }[] = c.fees;
  const tSale = cue(c, 'sale', c.fromPence ? Math.round(frames * 0.18) : 4);
  const tFees = cue(c, 'fees', tSale + 20);
  const tCost = cue(c, 'cost', tFees + Math.max(20, fees.length * 6));
  const tProfit = cue(c, 'profit', tCost + 14);
  const perFee = Math.max(4, Math.min(9, (tCost - tFees - 4) / fees.length));
  // recovery mini-chart (optional: content.fromPence = the dip price)
  const rec = c.fromPence ? P.out4(prog(f, 0, Math.max(10, tSale - 2))) : 1;
  const tag = Math.round(lerp(c.fromPence ?? c.sale.pence, c.sale.pence, rec));
  let running = c.sale.pence;
  const feeRows = fees.map((l, i) => {
    const k = inP(f, tFees + i * perFee, 8);
    running -= l.pence * k;
    return { ...l, k };
  });
  const costK = inP(f, tCost, 10);
  running -= c.cost.pence * costK;
  const done = pop(f, tProfit, 18);
  const saleIn = pop(f, tSale, 16);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Headline text={c.headline} f={f} />
      {c.fromPence && (
        <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 96, height: 150, opacity: 1 - inP(f, tSale + 6, 10) * 0.7 }}>
          <svg width={936} height={150} style={{ position: 'absolute', inset: 0 }}>
            <path d={`M0,110 L200,112 L${200 + 520 * rec},${112 - 86 * rec}`} fill="none" stroke={C.green} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${C.green})` }} />
          </svg>
          <div style={{ position: 'absolute', right: 0, top: 0, fontSize: 56, fontWeight: 900, color: C.green, fontVariantNumeric: 'tabular-nums' }}>{gbp(tag)}</div>
          <div style={{ position: 'absolute', left: 0, top: 0, fontSize: 24, fontWeight: 800, letterSpacing: 4, color: EX.soft }}>PRICE CLIMBS BACK</div>
        </div>
      )}
      {/* sale notification */}
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + (c.fromPence ? 270 : 110), display: 'flex', alignItems: 'center', gap: 20, padding: '20px 24px', borderRadius: 24, background: 'rgba(31,138,76,0.16)', border: `2px solid ${C.green}88`, transform: `translateY(${(1 - saleIn) * -60}px) scale(${lerp(0.9, 1, saleIn)})`, opacity: saleIn ? 1 : 0 }}>
        <div style={{ width: 70, height: 70, borderRadius: 18, background: '#1f8a4c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <icons.BellRing size={40} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 4, color: C.green }}>NEW SALE</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: EX.ink }}>{c.saleText ?? '1 × LED Fairy Lights'}</div>
        </div>
        <div style={{ fontSize: 50, fontWeight: 900, color: EX.ink, fontVariantNumeric: 'tabular-nums' }}>{gbp(c.sale.pence)}</div>
      </div>
      {/* waterfall card */}
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + (c.fromPence ? 420 : 260), padding: '24px 30px', borderRadius: 28, background: EX.card, border: `1.5px solid ${EX.cardBorder}`, opacity: inP(f, tFees - 6, 10), transform: `translateY(${(1 - inP(f, tFees - 6, 12)) * 40}px)` }}>
        {feeRows.map((r, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 44, fontSize: 29, fontWeight: 600, color: EX.soft, opacity: r.k, transform: `translateX(${(1 - r.k) * 60}px)` }}>
            <span>{r.label}</span>
            <span style={{ color: '#ff8a7a', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>−{gbp(r.pence)}</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 56, fontSize: 32, fontWeight: 800, color: EX.ink, borderTop: `1px solid ${EX.cardBorder}`, marginTop: 6, opacity: costK, transform: `translateX(${(1 - costK) * 60}px)` }}>
          <span>{c.cost.label}</span>
          <span style={{ color: '#ff8a7a', fontVariantNumeric: 'tabular-nums' }}>−{gbp(c.cost.pence)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 10, paddingTop: 12, borderTop: `2px solid ${EX.gold}` }}>
          <span style={{ fontSize: 40, fontWeight: 900, color: EX.ink }}>Profit</span>
          <span style={{ fontSize: 104, fontWeight: 900, letterSpacing: -4, fontVariantNumeric: 'tabular-nums', color: done > 0.5 ? C.green : EX.ink, textShadow: done > 0.5 ? `0 0 30px ${C.green}66` : undefined, transform: `scale(${1 + done * 0.05})`, transformOrigin: 'right' }}>
            {gbp(Math.round(done > 0.5 ? c.profit.pence : running))}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'flex-end', marginTop: 6 }}>
          {[['ROI', c.roi], ['Margin', c.margin]].filter(([, v]) => v !== undefined).map(([k, v], i) => (
            <span key={k as string} style={{ fontSize: 30, fontWeight: 900, color: '#0c1a10', background: C.green, borderRadius: 14, padding: '8px 18px', transform: `scale(${pop(f, tProfit + 8 + i * 5)})` }}>
              {k} {v}%
            </span>
          ))}
        </div>
      </div>
      <Tag text={c.label ?? 'EXAMPLE · NOT VAT-REGISTERED · FEES VARY'} style={{ left: SIDE, top: 1286 }} />
    </AbsoluteFill>
  );
};
