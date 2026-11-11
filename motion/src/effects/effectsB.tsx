// IC video effects 10–17. Same contract as effectsA: ({ src, frames, c }).
import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from 'remotion';
import { C, FONT, SERIF } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { ScreenCard } from '../ads/template/screens';
import type { ScreenId } from '../ads/template/spec';
import { Backdrop } from '../explainer/Backdrop';
import { Chip, H, INK, Plate, SOFT, Stage, Subject, W, useBoxes } from './source';
import type { FxP } from './effectsA';

const inP = (f: number, a = 0, d = 14) => P.out4(prog(f, a, a + d));
const pop = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.7)) });
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ── 10 CHART GROW — bars rise BEHIND the person (between plate and cutout) ──
export const ChartGrow: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const vals: number[] = c.values ?? [18, 26, 31, 44, 63];
  const labels: string[] = c.labels ?? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const max = Math.max(...vals);
  const base = 1500;
  const bw = src.kind === 'footage' ? 120 : 150;
  const gap = src.kind === 'footage' ? 26 : 34;
  const x0 = (W - (vals.length * bw + (vals.length - 1) * gap)) / 2 + (src.kind === 'footage' ? 120 : 0);
  return (
    <AbsoluteFill>
      <Stage />
      {vals.map((v, i) => {
        const k = ease(prog(f, 6 + i * 6, 26 + i * 6));
        const h = (v / max) * 900 * k;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (bw + gap), top: base - h, width: bw, height: h, borderRadius: '18px 18px 4px 4px', background: i === vals.length - 1 ? `linear-gradient(180deg, ${C.goldLite}, ${C.gold})` : 'linear-gradient(180deg, rgba(212,175,55,0.55), rgba(212,175,55,0.2))', boxShadow: i === vals.length - 1 ? `0 0 50px ${C.gold}88` : undefined }}>
            <div style={{ position: 'absolute', top: -64, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 46, color: INK, opacity: k }}>{Math.round(v * k)}</div>
            <div style={{ position: 'absolute', bottom: -52, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 30, color: SOFT }}>{labels[i]}</div>
          </div>
        );
      })}
      <Subject src={src} style={src.kind === 'footage' ? { transform: 'translateX(-300px) scale(0.72)', transformOrigin: '50% 100%' } : undefined} cardStyle={{ transform: 'scale(0.55)', transformOrigin: 'top center', top: 330 }} />
      <div style={{ position: 'absolute', left: 60, top: 260, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK, opacity: inP(f, 0) }}>
        {c.title ?? 'Leads this week'} <span style={{ fontSize: 26, color: SOFT, letterSpacing: 3 }}>{c.label ?? 'EXAMPLE DATA'}</span>
      </div>
    </AbsoluteFill>
  );
};

// ── 11 PULL-BACK REVEAL — start tight, pull back to reveal it's on a phone in a scene ──
export const PullBack: React.FC<FxP> = ({ src, frames }) => {
  const f = useCurrentFrame();
  const t = ease(prog(f, frames * 0.15, frames * 0.8));
  const PW = 520;
  const s = lerp(1, PW / W, t);
  const x = lerp(0, (W - PW) / 2, t);
  const y = lerp(0, 560, t);
  const r = lerp(0, 46, t);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: t }}>
        <Backdrop beatFrames={[0]} dim={0.3} />
      </AbsoluteFill>
      {t > 0.05 && <div style={{ position: 'absolute', left: x - 14 * t, top: y - 14 * t, width: W * s + 28 * t, height: H * s + 28 * t, borderRadius: r + 14, background: 'linear-gradient(160deg, #2a2620, #0d0c0a)', boxShadow: `0 50px 120px rgba(0,0,0,${0.7 * t}), 0 0 60px ${C.gold}${Math.round(t * 60).toString(16).padStart(2, '0')}` }} />}
      <div style={{ position: 'absolute', left: x, top: y, width: W * s, height: H * s, borderRadius: r, overflow: 'hidden' }}>
        <div style={{ width: W, height: H, transform: `scale(${s})`, transformOrigin: '0 0' }}>
          {src.kind === 'footage' ? <Plate src={src} /> : <><Stage /><Subject src={src} /></>}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: INK, opacity: inP(f, frames * 0.75, 12) }}>
        All of this, <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: C.goldLite }}>on your phone.</span>
      </div>
    </AbsoluteFill>
  );
};

// ── 12 GREEN SCREEN — subject over any background (switches through a set) ──
export const GreenScreen: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const bgs: ('backdrop' | ScreenId)[] = c.backgrounds ?? ['backdrop', 'discord', 'profit'];
  const per = frames / bgs.length;
  const i = Math.min(bgs.length - 1, Math.floor(f / per));
  const local = f - i * per;
  const wipe = i > 0 ? P.out4(prog(local, 0, 8)) : 1;
  const bg = (b: string) =>
    b === 'backdrop' ? (
      <Backdrop beatFrames={[0]} dim={0.25} />
    ) : (
      <AbsoluteFill style={{ background: '#0b0a08', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ transform: 'scale(1.9)', filter: 'blur(1.5px) brightness(0.8)' }}>
          <ScreenCard id={b as ScreenId} width={1000} shadow={false} />
        </div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {i > 0 && bg(bgs[i - 1])}
      <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}>{bg(bgs[i])}</AbsoluteFill>
      <Subject src={src} style={{ filter: 'drop-shadow(0 0 2px rgba(255,230,170,0.6)) drop-shadow(0 40px 50px rgba(0,0,0,0.7))' }} cardStyle={{ transform: 'scale(0.7)', transformOrigin: 'center' }} />
    </AbsoluteFill>
  );
};

// ── 13 PAPER CUT — sticker-outlined cutout on paper, stop-motion jitter, torn strips ──
export const PaperCut: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const step = Math.floor(f / 3); // stop-motion: new pose every 3 frames
  const jx = (random(`px${step}`) - 0.5) * 10;
  const jy = (random(`py${step}`) - 0.5) * 10;
  const jr = (random(`pr${step}`) - 0.5) * 1.6;
  const strips: string[] = c.strips ?? ['FREE LEAD', 'EVERY DAY', 'NO CARD'];
  const outline = 'drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 7px 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(0 22px 18px rgba(0,0,0,0.45))';
  return (
    <AbsoluteFill style={{ background: '#efe6d6', overflow: 'hidden' }}>
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(120,100,70,0.12) 1px, transparent 1px)', backgroundSize: '6px 6px' }} />
      {/* torn coloured paper shapes */}
      {[
        ['#d4af37', -80, 300, 700, 520, -8],
        ['#1d1a16', 520, 1050, 700, 560, 6],
        ['#e8d9b8', 80, 1350, 520, 360, -4],
      ].map(([col, x, y, w, h, r], i) => (
        <div key={i} style={{ position: 'absolute', left: x as number, top: y as number, width: w as number, height: h as number, background: col as string, transform: `rotate(${(r as number) + (random(`t${i}${step}`) - 0.5) * 0.6}deg)`, clipPath: 'polygon(2% 6%, 18% 0, 35% 4%, 52% 0, 70% 5%, 88% 1%, 100% 8%, 97% 30%, 100% 55%, 96% 78%, 100% 96%, 80% 100%, 60% 95%, 40% 100%, 20% 96%, 0 100%, 3% 75%, 0 50%, 4% 25%)', opacity: pop(f, i * 3, 10) }} />
      ))}
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) rotate(${jr}deg) scale(${src.kind === 'footage' ? 0.82 : 1})`, transformOrigin: '50% 60%' }}>
        <Subject src={src} style={{ filter: outline }} cardStyle={{ transform: 'scale(0.74) rotate(-3deg)', transformOrigin: 'center', filter: outline }} />
      </AbsoluteFill>
      {strips.map((t, i) => {
        const k = pop(f, 10 + i * 8, 10);
        return (
          <div key={t} style={{ position: 'absolute', left: [70, 520, 120][i], top: [260, 470, 1480][i], transform: `rotate(${[-6, 5, -3][i] + (random(`s${i}${step}`) - 0.5) * 2}deg) scale(${k})`, padding: '14px 26px', background: i === 1 ? '#1d1a16' : '#fff', color: i === 1 ? C.goldLite : '#1d1a16', fontFamily: FONT, fontWeight: 900, fontSize: 64, letterSpacing: -1, boxShadow: '0 10px 20px rgba(0,0,0,0.25)' }}>
            {t}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 14 DOODLE BOT — hand-drawn annotations that track the head ──
export const DoodleBot: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const { head } = useBoxes(src);
  const boil = Math.floor(f / 3);
  const j = (k: string, amt = 6) => (random(`${k}${boil}`) - 0.5) * amt;
  const draw = (a: number, d = 14) => P.out4(prog(f, a, a + d));
  const cx = head.cx;
  const cy = head.cy;
  const rx = head.w * 0.75;
  const ry = head.h * 0.75;
  // wobbly ellipse path
  const ell = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 23) * Math.PI * 2.15;
    return `${i ? 'L' : 'M'}${cx + Math.cos(a) * (rx + j(`e${i}`, 10))},${cy + Math.sin(a) * (ry + j(`f${i}`, 10))}`;
  }).join(' ');
  const ax = Math.min(cx + rx + 240, W - 120);
  const ay = Math.min(cy + ry + 260, H - 600);
  const arrow = `M${ax + j('a1')},${ay + j('a2')} Q${ax - 120 + j('a3')},${cy + j('a4')} ${cx + rx * 0.9},${cy + ry * 0.4}`;
  const head1 = `M${cx + rx * 0.9 + 40},${cy + ry * 0.4 - 10} L${cx + rx * 0.9},${cy + ry * 0.4} L${cx + rx * 0.9 + 18},${cy + ry * 0.4 + 40}`;
  const crown = `M${cx - 70 + j('c1')},${head.y - 20} L${cx - 50},${head.y - 110 + j('c2')} L${cx - 10},${head.y - 50} L${cx + 20},${head.y - 130 + j('c3')} L${cx + 50},${head.y - 50} L${cx + 85},${head.y - 105 + j('c4')} L${cx + 80},${head.y - 20} Z`;
  const pen = { fill: 'none', stroke: c.color ?? '#ffd84a', strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, style: { filter: 'drop-shadow(0 3px 0 rgba(0,0,0,0.35))' } };
  return (
    <AbsoluteFill>
      {src.kind === 'footage' ? <Plate src={src} /> : <><Stage /><Subject src={src} /></>}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <path d={ell} {...pen} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(4, 16)} />
        <path d={arrow} {...pen} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(18, 12)} />
        <path d={head1} {...pen} opacity={draw(28, 4)} />
        <path d={crown} {...pen} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(32, 14)} />
        {[0, 1, 2].map((i) => {
          const sx = cx + [-rx - 70, rx + 60, -rx - 20][i] + j(`s${i}x`);
          const sy = cy + [-ry - 30, -ry - 70, ry + 30][i] + j(`s${i}y`);
          const k = pop(f, 40 + i * 4, 8);
          return <path key={i} d={`M${sx - 22 * k},${sy} L${sx + 22 * k},${sy} M${sx},${sy - 22 * k} L${sx},${sy + 22 * k}`} {...pen} strokeWidth={7} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: Math.min(ax - 180, W - 620) + j('tx', 4), top: ay + 20 + j('ty', 4), whiteSpace: 'nowrap', fontFamily: "'Segoe Print', 'Comic Sans MS', cursive", fontWeight: 700, fontSize: 58, color: c.color ?? '#ffd84a', transform: `rotate(${-6 + j('tr', 2)}deg)`, opacity: draw(24, 8), textShadow: '0 3px 0 rgba(0,0,0,0.35)' }}>{c.label ?? 'this guy checks fees'}</div>
    </AbsoluteFill>
  );
};

// ── 15 VERTIGO — dolly zoom: background races in, subject holds its size ──
export const Vertigo: React.FC<FxP> = ({ src, frames }) => {
  const f = useCurrentFrame();
  const { head } = useBoxes(src);
  const t = ease(prog(f, 4, frames - 4));
  const bgS = lerp(1, 2.1, t);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${bgS})`, transformOrigin: `${head.cx}px ${head.cy + 200}px`, filter: `blur(${t * 3}px)` }}>
        {/* footage: the IC warehouse stage rushes in (the plate would carry a ghost of the person) */}
        <Backdrop beatFrames={[0]} dim={0.2} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${head.cx}px ${head.cy + 300}px, transparent ${lerp(60, 35, t)}%, rgba(0,0,0,${0.6 * t}) 90%)` }} />
      <Subject src={src} style={{ filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.6))' }} cardStyle={{ transform: 'scale(0.8)', transformOrigin: 'center' }} />
    </AbsoluteFill>
  );
};

// ── 16 COVER STORY — magazine cover: masthead BEHIND the head, cover lines around ──
export const CoverStory: React.FC<FxP> = ({ src, c = {} }) => {
  const f = useCurrentFrame();
  const { head } = useBoxes(src);
  const mastY = src.kind === 'footage' ? Math.max(170, head.y - 40) : 330;
  const lines: string[] = c.lines ?? ['The free lead that *changed my week*', 'Fees, explained in 40s', 'Q4: what to buy'];
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0c0b09' }}>
      {src.kind === 'footage' ? <Plate src={src} style={{ filter: 'saturate(0.85) contrast(1.05)' }} /> : <Stage />}
      {/* masthead sits between plate and cutout */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: mastY, textAlign: 'center', fontFamily: SERIF, fontSize: 290, lineHeight: 0.9, letterSpacing: -6, color: C.goldLite, opacity: inP(f, 0, 12), transform: `translateY(${(1 - inP(f, 0, 14)) * -40}px)`, textShadow: '0 8px 30px rgba(0,0,0,0.5)' }}>{c.masthead ?? 'INNER'}</div>
      <Subject src={src} cardStyle={{ transform: 'scale(0.8)', transformOrigin: 'center', top: 760 }} />
      <div style={{ position: 'absolute', left: 60, top: mastY + 300, width: 360, fontFamily: FONT }}>
        {lines.map((l, i) => (
          <div key={i} style={{ marginBottom: 34, opacity: inP(f, 10 + i * 6, 10), transform: `translateX(${(1 - inP(f, 10 + i * 6, 10)) * -40}px)` }}>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 4, color: C.gold }}>{['COVER STORY', 'INSIDE', 'PLUS'][i]}</div>
            <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.05, color: '#fff', textShadow: '0 4px 16px rgba(0,0,0,0.8)' }}>
              {l.split(/(\*[^*]+\*)/).map((p, k) => (p.startsWith('*') ? <span key={k} style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: C.goldLite }}>{p.slice(1, -1)}</span> : <span key={k}>{p}</span>))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', right: 60, bottom: 430, padding: 10, background: '#fff', opacity: inP(f, 24, 8) }}>
        <div style={{ display: 'flex', gap: 3, height: 70 }}>{Array.from({ length: 28 }, (_, i) => <span key={i} style={{ width: i % 3 ? 3 : 6, background: '#111' }} />)}</div>
        <div style={{ fontFamily: FONT, fontSize: 16, fontWeight: 800, textAlign: 'center' }}>ISSUE 01 · EXAMPLE</div>
      </div>
    </AbsoluteFill>
  );
};

// ── 17 GLASS TYPE — huge words on frosted-glass panels sliding over the shot ──
export const GlassType: React.FC<FxP> = ({ src, c = {} }) => {
  const f = useCurrentFrame();
  const words: string[] = c.words ?? ['CHECK', 'THE', 'FEES'];
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {src.kind === 'footage' ? <Plate src={src} /> : <><Stage /><Subject src={src} /></>}
      {words.map((w, i) => {
        const k = P.out4(prog(f, 4 + i * 7, 22 + i * 7));
        const dir = i % 2 ? 1 : -1;
        return (
          <div key={i} style={{ position: 'absolute', left: 60, right: 60, top: 420 + i * 330, height: 280, borderRadius: 40, transform: `translateX(${(1 - k) * dir * 1100}px) rotate(${dir * -2}deg)`, background: 'linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.06))', backdropFilter: 'blur(18px) saturate(1.4)', WebkitBackdropFilter: 'blur(18px) saturate(1.4)', border: '2px solid rgba(255,255,255,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 30px 60px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 220, letterSpacing: -8, color: 'rgba(255,255,255,0.92)', textShadow: '0 6px 30px rgba(0,0,0,0.25)' }}>{w}</span>
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${lerp(-30, 130, ((f - i * 7) % 60) / 60)}%`, width: '18%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.35), transparent)', transform: 'skewX(-20deg)' }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export { Chip as _Chip };
