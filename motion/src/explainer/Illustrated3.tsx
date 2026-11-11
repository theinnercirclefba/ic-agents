// Calendar + fee-bar scenes (ep05 peak fee). Illustrate WITHOUT invented amounts:
// the calendar shows the dated window; the fee bars show proportions only (labelled
// ILLUSTRATIVE · NOT TO SCALE) — no per-unit figure appears unless verified.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, SERIF } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { EX } from './Backdrop';

type SceneP = { c: any; frames: number; ep: any };
const SIDE = 72;
const STAGE_TOP = 330;
const inP = (f: number, at = 0, d = 16) => P.out4(prog(f, at, at + d));
const pop = (f: number, at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.7)) });
const cue = (c: any, name: string, fallback: number) => (typeof c?._cues?.[name] === 'number' ? c._cues[name] : fallback);

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', left: SIDE, top: 1286, fontFamily: FONT, fontSize: 21, fontWeight: 800, letterSpacing: 4, color: EX.soft }}>{text}</div>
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

const MONTHS = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
const DAYS = [30, 31, 30, 31, 31, 28];

/** calendar: months Sep→Feb, a highlighted window from {from:[mi,day]} to {to:[mi,day]} sweeps in. */
export const Calendar: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const [fm, fd] = c.from ?? [1, 15];
  const [tm, td] = c.to ?? [4, 14];
  const total = DAYS.reduce((a, b) => a + b, 0);
  const dayPos = (m: number, d: number) => (DAYS.slice(0, m).reduce((a, b) => a + b, 0) + d - 1) / total;
  const W = 936;
  const x0 = dayPos(fm, fd) * W;
  const x1 = dayPos(tm, td) * W;
  const tBand = cue(c, 'band', Math.round(frames * 0.25));
  const band = P.inOut3(prog(f, tBand, tBand + 26));
  const parcelT = prog(f, 6, frames - 6);
  const px = parcelT * W;
  const inPeak = px >= x0 && px <= x1;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Headline text={c.headline} f={f} />
      <div style={{ position: 'absolute', left: SIDE, width: W, top: STAGE_TOP + 200 }}>
        {/* month strip */}
        <div style={{ display: 'flex', height: 300, borderRadius: 26, overflow: 'hidden', border: `2px solid ${EX.cardBorder}`, background: EX.card, position: 'relative' }}>
          {MONTHS.map((m, i) => (
            <div key={m} style={{ width: `${(DAYS[i] / total) * 100}%`, borderRight: i < 5 ? `1px solid ${EX.cardBorder}` : undefined, position: 'relative', opacity: inP(f, i * 3, 10) }}>
              <div style={{ position: 'absolute', top: 18, left: 0, right: 0, textAlign: 'center', fontSize: 32, fontWeight: 900, color: EX.ink }}>{m}</div>
              <div style={{ position: 'absolute', top: 70, left: 10, right: 10, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
                {Array.from({ length: 30 }, (_, d) => (
                  <span key={d} style={{ height: 22, borderRadius: 4, background: 'rgba(244,239,228,0.06)' }} />
                ))}
              </div>
            </div>
          ))}
          {/* peak window */}
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: x0, width: (x1 - x0) * band, background: 'linear-gradient(180deg, rgba(245,215,126,0.62), rgba(212,175,55,0.34))', borderLeft: `4px solid ${EX.goldLite}`, borderRight: band > 0.98 ? `4px solid ${EX.goldLite}` : undefined, boxShadow: `0 0 50px ${EX.gold}55` }} />
        </div>
        {/* date flags */}
        <div style={{ position: 'relative', height: 120 }}>
          {[
            [x0, c.fromLabel ?? '15 Oct'],
            [x1, c.toLabel ?? '14 Jan'],
          ].map(([x, l], i) => {
            const k = pop(f, tBand + (i ? 24 : 0), 14);
            return (
              <div key={i} style={{ position: 'absolute', left: (x as number) - 90, width: 180, top: 16, textAlign: 'center', transform: `scale(${k})`, opacity: k > 0.02 ? 1 : 0 }}>
                <div style={{ width: 4, height: 24, background: EX.goldLite, margin: '0 auto' }} />
                <div style={{ display: 'inline-block', marginTop: 6, padding: '8px 16px', borderRadius: 12, background: EX.goldLite, color: '#1a1406', fontSize: 30, fontWeight: 900 }}>{l}</div>
              </div>
            );
          })}
        </div>
        {/* parcel travelling through the season */}
        <div style={{ position: 'relative', height: 120, marginTop: 20 }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 54, height: 4, background: 'rgba(212,175,55,0.2)' }} />
          <div style={{ position: 'absolute', left: px - 34, top: 22, width: 68, height: 68, borderRadius: 10, background: `linear-gradient(135deg, ${EX.goldLite}, ${EX.gold})`, boxShadow: inPeak ? `0 0 40px ${EX.gold}` : 'none', transform: `rotate(${f * 2}deg)` }} />
          {inPeak && band > 0.9 && <div style={{ position: 'absolute', left: px - 80, top: -30, width: 160, textAlign: 'center', fontSize: 24, fontWeight: 900, color: EX.goldLite }}>+ peak fee</div>}
        </div>
        <div style={{ marginTop: 18, textAlign: 'center', fontSize: 40, fontWeight: 800, color: EX.ink, opacity: pop(f, tBand + 30, 16) }}>
          {c.caption ?? (
            <>
              <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite }}>Peak season</span> on UK FBA
            </>
          )}
        </div>
      </div>
      <Tag text={c.label ?? 'AMAZON UK · FBA · CHECK SELLER CENTRAL FOR CURRENT RATES'} />
    </AbsoluteFill>
  );
};

/** feeBars: same sale price, two months — fees vs what's left (proportions only, no amounts). */
export const FeeBars: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const tA = cue(c, 'a', 6);
  const tB = cue(c, 'b', Math.round(frames * 0.45));
  const fees = c.feesShare ?? 0.34;
  const stock = c.stockShare ?? 0.45;
  const peak = c.peakShare ?? 0.07;
  const bar = (label: string, at: number, withPeak: boolean) => {
    const k = P.out4(prog(f, at, at + 22));
    const pk = withPeak ? P.out4(prog(f, at + 18, at + 36)) : 0;
    const left = 1 - fees - stock - peak * pk;
    return (
      <div style={{ marginBottom: 54, opacity: inP(f, at - 4, 10) }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
          <span style={{ fontSize: 40, fontWeight: 900, color: EX.ink }}>{label}</span>
          <span style={{ fontSize: 26, fontWeight: 700, color: EX.soft }}>same sale price</span>
        </div>
        <div style={{ display: 'flex', height: 110, borderRadius: 20, overflow: 'hidden', border: `2px solid ${EX.cardBorder}`, background: 'rgba(244,239,228,0.04)' }}>
          <div style={{ width: `${stock * 100 * k}%`, background: '#5b5446', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, color: EX.ink }}>{k > 0.6 ? 'Stock' : ''}</div>
          <div style={{ width: `${fees * 100 * k}%`, background: '#c0574d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, color: '#fff' }}>{k > 0.6 ? 'Fees' : ''}</div>
          {withPeak && <div style={{ width: `${peak * 100 * pk}%`, background: '#ff3b30', boxShadow: pk > 0.5 ? '0 0 30px #ff3b30' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 900, color: '#fff' }}>{pk > 0.8 ? 'Peak' : ''}</div>}
          <div style={{ width: `${Math.max(0, left) * 100 * k}%`, background: `linear-gradient(90deg, ${C.green}, #2fc27a)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 900, color: '#0c1a10' }}>{k > 0.6 ? 'Left over' : ''}</div>
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Headline text={c.headline} f={f} />
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 190 }}>
        {bar(c.aLabel ?? 'September', tA, false)}
        {bar(c.bLabel ?? 'December', tB, true)}
        <div style={{ textAlign: 'center', fontSize: 40, fontWeight: 800, color: EX.ink, opacity: pop(f, tB + 40, 16) }}>
          Higher fees, <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite }}>less left over.</span>
        </div>
      </div>
      <Tag text={c.label ?? 'ILLUSTRATIVE · NOT TO SCALE'} />
    </AbsoluteFill>
  );
};
