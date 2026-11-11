// IC video effects 01–09. Each: ({ src, frames, c }) — src = footage | screen (see source.tsx),
// c = effect-specific props (all optional, sensible defaults). 2.5D CSS only (no WebGL).
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { icons } from 'lucide-react';
import { C, FONT, SERIF } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { ScreenCard } from '../ads/template/screens';
import type { ScreenId } from '../ads/template/spec';
import { Chip, H, INK, Plate, SOFT, Src, Stage, Subject, TypeCard, W, useBoxes } from './source';

export type FxP = { src: Src; frames: number; c?: any };
const inP = (f: number, a = 0, d = 14) => P.out4(prog(f, a, a + d));
const pop = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.7)) });
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ── 01 ORBIT — chips/cards circle the subject in 2.5D; back half passes BEHIND it ──
export const Orbit: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const { head, person } = useBoxes(src);
  const items: string[] = c.items ?? ['Buy Box', 'Fees', 'BSR', 'ROI 48%', 'Eligibility', 'Price history'];
  const cx = head.cx;
  const cy = src.kind === 'footage' ? head.cy + head.h * 0.55 : person.cy;
  const R = c.radius ?? 400;
  const placed = items.map((t, i) => {
    const a = f * (c.speed ?? 0.035) + (i / items.length) * Math.PI * 2;
    const z = Math.sin(a);
    return { t, i, x: cx + Math.cos(a) * R, y: cy + z * R * 0.28, z, s: lerp(0.7, 1.15, (z + 1) / 2) };
  });
  const chip = (p: (typeof placed)[number]) => (
    <div key={p.i} style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${p.s * inP(f, p.i * 3, 12)})`, opacity: lerp(0.45, 1, (p.z + 1) / 2), filter: p.z < -0.2 ? 'blur(2px)' : undefined }}>
      <Chip>{p.t}</Chip>
    </div>
  );
  return (
    <AbsoluteFill>
      <Plate src={src} style={{ filter: src.kind === 'footage' ? 'brightness(0.55) blur(2px)' : undefined }} />
      {/* orbit ring */}
      <div style={{ position: 'absolute', left: cx - R, top: cy - R * 0.28, width: R * 2, height: R * 0.56, borderRadius: '50%', border: '3px solid rgba(212,175,55,0.35)', boxShadow: `0 0 40px ${C.gold}55` }} />
      {placed.filter((p) => p.z < 0).map(chip)}
      <Subject src={src} />
      {placed.filter((p) => p.z >= 0).map(chip)}
    </AbsoluteFill>
  );
};

// ── 02 COUCH WALL — subject in front of a gallery wall of framed cards ──
export const CouchWall: React.FC<FxP> = ({ src, c = {} }) => {
  const f = useCurrentFrame();
  const screens: ScreenId[] = c.screens ?? ['profit', 'discord', 'inventory', 'ungate', 'finder', 'check', 'leadDetail', 'profitTracker', 'catalogue'];
  const frames = [
    [70, 260, 300], [400, 220, 280], [720, 280, 290], [80, 620, 340], [460, 560, 220], [740, 640, 270], [120, 1040, 260], [430, 1000, 300], [760, 1060, 250],
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #1d1813, #110e0a)' }} />
      {frames.map(([x, y, w], i) => {
        const k = pop(f, 2 + i * 3, 14);
        const drift = Math.sin((f + i * 20) / 40) * 6;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + drift, transform: `scale(${k}) rotate(${(i % 3) - 1}deg)`, padding: 10, background: '#2b231a', borderRadius: 8, boxShadow: '0 16px 40px rgba(0,0,0,0.6)', border: '6px solid #3a2f22' }}>
            <ScreenCard id={screens[i % screens.length]} width={w} shadow={false} radius={4} />
          </div>
        );
      })}
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 60%, transparent 30%, rgba(0,0,0,0.55) 85%)' }} />
      {src.kind === 'footage' ? <Subject src={src} style={{ filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.7))', transform: 'scale(0.72)', transformOrigin: '50% 100%' }} /> : <Subject src={src} cardStyle={{ transform: `scale(${lerp(0.8, 0.86, prog(f, 0, 60))})`, transformOrigin: 'center', top: 760 }} />}
    </AbsoluteFill>
  );
};

// ── 03 UI WORLD — floating UI panels stream past at different depths ──
export const UIWorld: React.FC<FxP> = ({ src, c = {} }) => {
  const f = useCurrentFrame();
  const screens: ScreenId[] = c.screens ?? ['discord', 'profit', 'ungate', 'inventory', 'check', 'finder'];
  const panel = (i: number, front: boolean) => {
    const seed = i * 97.3;
    const life = 70;
    const t = (((f + i * 17) % life) + life) % life / life; // 0→1 approach
    const side = i % 2 ? 1 : -1;
    const x = W / 2 + side * lerp(160, 620, t) + Math.sin(seed) * 60;
    const y = lerp(820, front ? 1500 : 600, t) + Math.cos(seed) * 120;
    const s = lerp(0.18, front ? 1.1 : 0.7, t * t);
    return (
      <div key={`${front}-${i}`} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotateY(${side * -18}deg)`, opacity: Math.min(1, t * 4) * (1 - Math.max(0, t - 0.8) * 5), filter: front ? 'blur(1px)' : undefined }}>
        <ScreenCard id={screens[i % screens.length]} width={520} />
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ perspective: 1400 }}>
      <Stage />
      {Array.from({ length: 6 }, (_, i) => panel(i, false))}
      <Subject src={src} style={src.kind === 'footage' ? { transform: 'scale(0.74)', transformOrigin: '50% 100%' } : undefined} cardStyle={{ transform: 'scale(0.78)', transformOrigin: 'center' }} />
      {Array.from({ length: 3 }, (_, i) => panel(i + 10, true))}
    </AbsoluteFill>
  );
};

// ── 04 FRAME BREAK — subject inside a phone/card frame, then steps OUT over its edge ──
export const FrameBreak: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const { head } = useBoxes(src);
  const brk = ease(prog(f, frames * 0.3, frames * 0.65));
  const PW = 640;
  const PH = 1140;
  const px = (W - PW) / 2;
  const py = 620;
  const s = PW / W; // footage scaled to the phone width
  // the person rises so the head clears the phone's top edge, growing a touch as it comes out
  const s2 = s * lerp(1, 1.18, brk);
  const lift = brk * (head.y * s2 + head.h * s2 * 1.3 + 40);
  const cutT = `translate(${px - ((s2 - s) * W) / 2}px, ${py - lift}px) scale(${s2})`;
  const clipInside = `inset(${py}px ${W - px - PW}px ${H - py - PH}px ${px}px round 54px)`;
  const clipAbove = `polygon(0 0, 100% 0, 100% ${py + 4}px, 0 ${py + 4}px)`;
  const cutLayer = (clip: string, extra?: React.CSSProperties) => (
    <div style={{ position: 'absolute', inset: 0, clipPath: clip, ...extra }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: cutT, transformOrigin: '0 0' }}>
        <Subject src={src} />
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Stage />
      <div style={{ position: 'absolute', left: px - 18, top: py - 18, width: PW + 36, height: PH + 36, borderRadius: 70, background: 'linear-gradient(160deg, #2a2620, #0d0c0a)', boxShadow: `0 50px 120px rgba(0,0,0,0.7), 0 0 60px ${C.gold}33` }} />
      {/* phone screen: the plate (background) stays put */}
      <div style={{ position: 'absolute', inset: 0, clipPath: clipInside }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${px}px, ${py}px) scale(${s})`, transformOrigin: '0 0' }}>
          {src.kind === 'footage' ? <Plate src={src} style={{ filter: 'blur(26px) brightness(0.45) saturate(0.8)' }} /> : <ScreenPhone screen={src.screen} />}
        </div>
      </div>
      {src.kind === 'footage' ? (
        <>
          {cutLayer(clipInside)}
          {cutLayer(clipAbove, { filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.6))', opacity: brk > 0.01 ? 1 : 0 })}
        </>
      ) : (
        <div style={{ position: 'absolute', left: W / 2, top: py + 160 - brk * 420, transform: `translate(-50%, 0) scale(${lerp(0.7, 1.1, brk)}) rotate(${lerp(0, -4, brk)}deg)`, opacity: brk > 0.02 ? 1 : 0, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.6))' }}>
          <Chip style={{ fontSize: 70, padding: '28px 46px', background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})`, color: '#1a1406', border: 'none' }}>{c.breakText ?? 'Profit £6.51'}</Chip>
        </div>
      )}
    </AbsoluteFill>
  );
};
const ScreenPhone: React.FC<{ screen?: ScreenId }> = ({ screen }) => (
  <AbsoluteFill style={{ background: '#0b0b0b', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
    {[screen ?? 'profit', 'discord', 'inventory'].map((id) => (
      <ScreenCard key={id} id={id as ScreenId} width={1000} shadow={false} />
    ))}
  </AbsoluteFill>
);

// ── 05 DIGITAL ZOOM — punch-ins on the beat, centred on the head (or a focus point) ──
export const DigitalZoom: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const { head } = useBoxes(src);
  const steps: number[] = c.steps ?? [1, 1.35, 1.75];
  const seg = Math.min(steps.length - 1, Math.floor((f / frames) * steps.length));
  const segStart = (seg * frames) / steps.length;
  const k = P.out4(prog(f, segStart, segStart + 5));
  const prev = steps[Math.max(0, seg - 1)];
  const s = seg === 0 ? steps[0] : lerp(prev, steps[seg], k);
  const fx = c.focus ? c.focus[0] * W : head.cx;
  const fy = c.focus ? c.focus[1] * H : head.cy + head.h * 0.4;
  const flash = seg > 0 ? Math.max(0, 1 - (f - segStart) / 5) : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${fx}px ${fy}px`, filter: flash > 0.2 ? `blur(${flash * 6}px)` : undefined }}>
        {src.kind === 'footage' ? <Plate src={src} /> : <><Stage /><Subject src={src} /></>}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(255,245,220,${flash * 0.35})` }} />
    </AbsoluteFill>
  );
};

// ── 06 PHONE MOCKUP — footage / screen playing inside a floating phone ──
export const PhoneMockupFx: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const t = prog(f, 0, frames);
  const k = inP(f, 0, 18);
  const PW = 600;
  const PH = 1066;
  return (
    <AbsoluteFill style={{ perspective: 1800 }}>
      <Stage />
      <div style={{ position: 'absolute', left: (W - PW) / 2 - 16, top: 380, width: PW + 32, height: PH + 32, borderRadius: 72, padding: 16, background: 'linear-gradient(160deg, #2a2620, #0d0c0a)', boxShadow: `0 60px 140px rgba(0,0,0,0.75), 0 0 60px ${C.gold}40`, transform: `rotateY(${lerp(-18, -6, t)}deg) rotateX(${lerp(10, 4, t)}deg) translateY(${(1 - k) * 300}px)`, opacity: k }}>
        <div style={{ width: PW, height: PH, borderRadius: 56, overflow: 'hidden', position: 'relative', background: '#000' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${PW / W})`, transformOrigin: '0 0' }}>{src.kind === 'footage' ? <Plate src={src} /> : <ScreenPhone screen={src.screen} />}</div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 60, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff', textShadow: '0 4px 14px rgba(0,0,0,0.8)', opacity: inP(f, 14) }}>{c.caption ?? 'Watch this'}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── 07 CHECKLIST — items tick in beside the subject ──
export const ChecklistFx: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const items: string[] = c.items ?? ['Price history', 'Fees', 'Eligibility', 'Sellers'];
  const per = (frames - 16) / items.length;
  return (
    <AbsoluteFill>
      <Stage />
      <Subject src={src} style={src.kind === 'footage' ? { transform: 'translateX(-230px) scale(0.86)', transformOrigin: '50% 100%' } : undefined} cardStyle={{ transform: 'scale(0.62)', transformOrigin: 'left center', left: 60 }} />
      <div style={{ position: 'absolute', right: 50, top: 560, width: 470, padding: '34px 34px', borderRadius: 30, background: 'rgba(10,9,7,0.82)', border: '2px solid rgba(212,175,55,0.4)', backdropFilter: 'blur(10px)', fontFamily: FONT, opacity: inP(f, 0, 10) }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: INK, marginBottom: 20 }}>
          {c.title ?? 'Before you '}
          <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: C.goldLite }}>{c.accent ?? 'buy:'}</span>
        </div>
        {items.map((it, i) => {
          const at = 8 + i * per;
          const tick = pop(f, at + 4, 10);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 22, opacity: inP(f, at, 8), transform: `translateX(${(1 - inP(f, at, 8)) * 40}px)` }}>
              <div style={{ width: 54, height: 54, borderRadius: 14, border: `3px solid ${C.gold}`, background: tick > 0.5 ? `linear-gradient(135deg, ${C.goldLite}, ${C.gold})` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <icons.Check size={34} strokeWidth={3.4} color={C.bg} style={{ transform: `scale(${tick})` }} />
              </div>
              <span style={{ fontSize: 38, fontWeight: 700, color: INK }}>{it}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── 08 HEADLINE WALL — rows of huge repeating headlines scroll behind the subject ──
export const HeadlineWall: React.FC<FxP> = ({ src, c = {} }) => {
  const f = useCurrentFrame();
  const lines: string[] = c.lines ?? ['FREE LEAD', 'EVERY DAY', 'CHECKED', 'PROFIT', 'AFTER FEES'];
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: '#0a0907' }} />
      {Array.from({ length: 9 }, (_, r) => {
        const dir = r % 2 ? 1 : -1;
        const txt = Array.from({ length: 6 }, () => lines[r % lines.length]).join('  ·  ');
        return (
          <div key={r} style={{ position: 'absolute', top: 40 + r * 210, left: 0, whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 900, fontSize: 190, letterSpacing: -6, lineHeight: 1, color: r % 3 === 1 ? 'transparent' : r % 3 === 2 ? C.gold : '#2a251d', WebkitTextStroke: r % 3 === 1 ? `3px ${C.gold}88` : undefined, transform: `translateX(${-800 + dir * f * 9}px)`, opacity: inP(f, r * 1.5, 10) }}>
            {txt}
          </div>
        );
      })}
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 55%, transparent 25%, rgba(0,0,0,0.7) 90%)' }} />
      <Subject src={src} style={{ filter: 'drop-shadow(0 30px 50px rgba(0,0,0,0.8))' }} cardStyle={{ transform: 'scale(0.86)', transformOrigin: 'center' }} />
    </AbsoluteFill>
  );
};

// ── 09 ZOOM-THROUGH CUT — push INTO the subject, emerge in the next scene ──
export const ZoomThrough: React.FC<FxP> = ({ src, frames, c = {} }) => {
  const f = useCurrentFrame();
  const { head } = useBoxes(src);
  const mid = frames * 0.5;
  const a = P.in4 ? P.in4(prog(f, 0, mid)) : prog(f, 0, mid);
  const b = P.out4(prog(f, mid, frames));
  const fx = head.cx;
  const fy = head.cy + head.h * 0.15;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#07060a' }}>
      {f < mid ? (
        <AbsoluteFill style={{ transform: `scale(${lerp(1, 7, a)})`, transformOrigin: `${fx}px ${fy}px`, filter: `blur(${a * 18}px)`, opacity: 1 - Math.max(0, a - 0.85) * 6 }}>
          {src.kind === 'footage' ? <Plate src={src} /> : <><Stage /><Subject src={src} /></>}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transform: `scale(${lerp(0.25, 1, b)})`, filter: `blur(${(1 - b) * 18}px)`, opacity: Math.min(1, b * 3) }}>
          <Stage />
          <div style={{ position: 'absolute', left: (W - 880) / 2, top: 640 }}>
            {c.next?.screen ? <ScreenCard id={c.next.screen} width={880} /> : <TypeCard text={c.next?.text ?? 'Then _the fees._'} />}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const SOFT_ = SOFT;
