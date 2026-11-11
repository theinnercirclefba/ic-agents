// HOOK opener for explainer reels — built to stop the scroll in the first second.
// Frame 0 is already mid-action (no fade/blur-in): a gold parcel rockets toward
// camera through light streaks → flash + shake on impact → the key word slams in
// letter by letter with a shockwave → BUY / SELL price tags swing in, joined by a
// glowing loop that explains the idea before the voice finishes the sentence.
// Tags pulse on the spoken cues (content.cues.buy / .sell). Plain gold parcel,
// our own tags — no marketplace marks.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, SERIF } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { EX } from './Backdrop';

type SceneP = { c: any; frames: number; ep: any };
const gbp = (p: number) => '£' + (p / 100).toFixed(2);
const back = (s = 1.8) => Easing.out(Easing.back(s));
const k = (f: number, a: number, d: number, e = back()) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
const cue = (c: any, name: string, fallback: number) => (typeof c?._cues?.[name] === 'number' ? c._cues[name] : fallback);

export const IMPACT = 9; // frame of the parcel impact (render-explainer cues a bass hit here)

/** 2.5D parcel (front/top/side faces). */
const Parcel: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, position: 'relative' }}>
    <div style={{ position: 'absolute', left: 0, bottom: 0, width: s * 0.8, height: s * 0.62, background: `linear-gradient(160deg, ${C.goldLite}, ${C.gold} 50%, ${C.goldDark})`, borderRadius: s * 0.03 }} />
    <div style={{ position: 'absolute', left: s * 0.8, bottom: 0, width: s * 0.2, height: s * 0.62, background: '#7a5f12', transform: 'skewY(-40deg)', transformOrigin: 'left bottom' }} />
    <div style={{ position: 'absolute', left: 0, bottom: s * 0.62, width: s * 0.8, height: s * 0.2, background: '#fbe7a6', transform: 'skewX(-50deg)', transformOrigin: 'left bottom' }} />
    <div style={{ position: 'absolute', left: s * 0.36, bottom: 0, width: s * 0.08, height: s * 0.62, background: 'rgba(110,80,10,0.35)' }} />
  </div>
);

const Tag: React.FC<{ kind: 'buy' | 'sell'; pence?: number; f: number; at: number; pulseAt: number; style: React.CSSProperties }> = ({ kind, pence, f, at, pulseAt, style }) => {
  const swing = k(f, at, 18, back(2.2));
  const pulse = f >= pulseAt ? Math.exp(-(f - pulseAt) / 7) : 0;
  const col = kind === 'buy' ? '#ff6b5e' : C.green;
  return (
    <div
      style={{
        position: 'absolute',
        ...style,
        transformOrigin: '50% -40px',
        transform: `rotate(${(1 - swing) * (kind === 'buy' ? -70 : 70) + Math.sin(f / 9 + (kind === 'buy' ? 0 : 2)) * 3}deg) scale(${(0.4 + swing * 0.6) * (1 + pulse * 0.18)})`,
        opacity: swing > 0.02 ? 1 : 0,
      }}
    >
      {/* string */}
      <div style={{ position: 'absolute', left: '50%', top: -40, width: 2, height: 40, background: 'rgba(244,239,228,0.4)' }} />
      <div style={{ padding: '18px 30px 20px', borderRadius: 22, background: '#120f0a', border: `3px solid ${col}`, boxShadow: `0 0 ${30 + pulse * 70}px ${col}${pulse > 0.2 ? 'cc' : '66'}`, textAlign: 'center', fontFamily: FONT }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 8, color: col }}>{kind === 'buy' ? 'BUY' : 'SELL'}</div>
        {pence !== undefined && <div style={{ fontSize: 66, fontWeight: 900, letterSpacing: -2, color: EX.ink, fontVariantNumeric: 'tabular-nums' }}>{gbp(pence)}</div>}
      </div>
    </div>
  );
};

export const Hook: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const word: string = c.word ?? 'A2A';
  // 1. parcel rockets in from depth (already moving on frame 0)
  const fly = interpolate(f, [0, IMPACT], [0.18, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  const parcelGone = P.out4(prog(f, IMPACT, IMPACT + 10));
  const flash = f >= IMPACT ? 0.85 * Math.exp(-(f - IMPACT) / 3) : 0;
  const shake = f >= IMPACT && f < IMPACT + 14 ? Math.exp(-(f - IMPACT) / 4) : 0;
  const sx = Math.sin(f * 2.7) * 22 * shake;
  const sy = Math.cos(f * 3.3) * 16 * shake;
  // 2. word slams in, letter by letter, with a shockwave ring
  const wordAt = IMPACT + 2;
    // 3. tags + loop
  const tagsAt = cue(c, 'tags', 34);
  const buyAt = cue(c, 'buy', Math.round(frames * 0.45));
  const sellAt = cue(c, 'sell', Math.round(frames * 0.8));
  const loop = P.inOut3(prog(f, buyAt - 4, sellAt + 6));
  const hookIn = k(f, cue(c, 'hookText', 22), 16, back(1.4));
  const drift = lerp(1, 1.05, prog(f, IMPACT, frames));
  return (
    <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
      {/* speed streaks rushing past (pre-impact) */}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 1 - parcelGone }}>
        {Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2 + 0.3;
          const r0 = lerp(120, 40, fly) + (i % 3) * 30;
          const r1 = r0 + lerp(260, 900, fly);
          return <line key={i} x1={540 + Math.cos(a) * r0} y1={820 + Math.sin(a) * r0} x2={540 + Math.cos(a) * r1} y2={820 + Math.sin(a) * r1} stroke={i % 2 ? EX.goldLite : EX.gold} strokeWidth={i % 3 ? 4 : 8} strokeLinecap="round" opacity={0.75} style={{ filter: `drop-shadow(0 0 10px ${EX.gold})` }} />;
        })}
      </svg>
      {/* the parcel */}
      <div style={{ position: 'absolute', left: 540, top: 820, transform: `translate(-50%, -50%) scale(${fly * 2.6 * (1 + parcelGone * 1.5)}) rotate(${lerp(-28, 6, fly)}deg)`, opacity: 1 - parcelGone, filter: `drop-shadow(0 0 40px ${EX.gold})` }}>
        <Parcel s={300} />
      </div>
      {/* shockwave */}
      {f >= IMPACT && (
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[0, 1].map((j) => {
            const r = prog(f, IMPACT + j * 4, IMPACT + j * 4 + 20);
            return r > 0 && r < 1 ? <circle key={j} cx={540} cy={820} r={lerp(40, 900, P.out4(r))} fill="none" stroke={EX.goldLite} strokeWidth={lerp(16, 2, r)} opacity={(1 - r) * (j ? 0.5 : 0.9)} style={{ filter: `drop-shadow(0 0 18px ${EX.gold})` }} /> : null;
          })}
        </svg>
      )}
      {/* hook text (top) */}
      {c.hookText && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', fontFamily: FONT, fontSize: 62, fontWeight: 900, letterSpacing: -2, lineHeight: 1.1, whiteSpace: 'pre-line', color: EX.ink, opacity: Math.min(1, hookIn * 1.4), transform: `translateY(${(1 - hookIn) * -40}px) scale(${lerp(0.9, 1, hookIn)})` }}>
          {String(c.hookText)
            .split(/(_[^_]+_)/)
            .map((p: string, i: number) =>
              p.startsWith('_') && p.endsWith('_') ? (
                <span key={i} style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: '1.45em', color: EX.goldLite, letterSpacing: 0 }}>{p.slice(1, -1)}</span>
              ) : (
                <span key={i}>{p}</span>
              ),
            )}
        </div>
      )}
      {/* the word */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: word.length > 5 ? 190 : 300, letterSpacing: -12, lineHeight: 1, transform: `scale(${drift})` }}>
        {word.split('').map((ch, i) => {
          const s = k(f, wordAt + i * 3, 10, back(2.6));
          return (
            <span key={i} style={{ display: 'inline-block', color: EX.ink, transform: `scale(${lerp(3.2, 1, s)}) translateY(${(1 - s) * -60}px)`, opacity: s > 0.02 ? 1 : 0, filter: s < 0.98 ? `blur(${(1 - s) * 16}px)` : undefined, textShadow: `0 0 ${lerp(80, 30, s)}px ${EX.gold}aa, 0 10px 40px rgba(0,0,0,0.6)` }}>
              {ch}
            </span>
          );
        })}
      </div>
      {c.sub && <div style={{ position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 70, color: EX.goldLite, opacity: k(f, wordAt + word.length * 3 + 4, 14, Easing.out(Easing.cubic)) }}>{c.sub}</div>}
      {/* BUY → SELL loop */}
      {c.buyPence !== undefined || c.sellPence !== undefined || c.tags ? (
        <>
          <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
            <path d="M 250 1190 C 250 1340, 830 1340, 830 1190" fill="none" stroke="rgba(212,175,55,0.18)" strokeWidth={6} />
            <path d="M 250 1190 C 250 1340, 830 1340, 830 1190" fill="none" stroke={EX.goldLite} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - loop} style={{ filter: `drop-shadow(0 0 14px ${EX.gold})` }} />
            {loop > 0.02 && loop < 0.999 && (() => {
              // a small parcel riding the loop
              const t = loop;
              const x = (1 - t) ** 3 * 250 + 3 * (1 - t) ** 2 * t * 250 + 3 * (1 - t) * t * t * 830 + t ** 3 * 830;
              const y = (1 - t) ** 3 * 1190 + 3 * (1 - t) ** 2 * t * 1340 + 3 * (1 - t) * t * t * 1340 + t ** 3 * 1190;
              return <rect x={x - 18} y={y - 18} width={36} height={36} rx={6} fill={EX.gold} style={{ filter: `drop-shadow(0 0 16px ${EX.gold})` }} />;
            })()}
          </svg>
          <Tag kind="buy" pence={c.buyPence} f={f} at={tagsAt} pulseAt={buyAt} style={{ left: 110, top: 1030 }} />
          <Tag kind="sell" pence={c.sellPence} f={f} at={tagsAt + 6} pulseAt={sellAt} style={{ right: 110, top: 1030 }} />
        </>
      ) : null}
      {/* impact flash */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 43%, rgba(255,240,200,${flash}), rgba(212,175,55,${flash * 0.5}) 40%, transparent 75%)`, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
