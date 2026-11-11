// FLYDRATE ad scenes (client work, theme 'flydrate'). Same doctrine as the IC
// kit: no empty frame, cuts mid-motion via Shot seams, word-by-word blur-in,
// 2.5D only. Brand type: Radio Canada Big (display) + B612 Mono (cards/chips),
// loaded from public/flydrate/fonts. Every on-screen line is listed with its
// source in ads/FLYDRATE-CLAIMS.md — nothing here makes a health claim.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Theme } from '../../kit/tokens';
import { P, lerp, prog } from '../../kit/motion';

export const FD = {
  teal: '#21A7B1',
  tealDeep: '#157E86',
  ink: '#0F1111',
  inkSoft: '#4E5A5C',
  paper: '#F3F9F9',
  sans: "'Radio Canada Big', 'Inter Variable', system-ui, sans-serif",
  mono: "'B612 Mono', ui-monospace, Consolas, monospace",
};

/* ---------- fonts: @font-face from public/, render waits until they are loaded ---------- */
const face = (fam: string, file: string, w: number) =>
  `@font-face{font-family:'${fam}';src:url(${staticFile(`flydrate/fonts/${file}`)}) format('woff2');font-weight:${w};font-style:normal;font-display:block}`;
const FONT_CSS = [
  face('Radio Canada Big', 'RadioCanadaBig-400.woff2', 400),
  face('Radio Canada Big', 'RadioCanadaBig-700.woff2', 700),
  face('B612 Mono', 'B612Mono-400.woff2', 400),
  face('B612 Mono', 'B612Mono-700.woff2', 700),
].join('\n');

export const FdFonts: React.FC = () => {
  const [handle] = useState(() => delayRender('FLYDRATE fonts'));
  useEffect(() => {
    let done = false;
    const go = () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
    const t = setTimeout(go, 4000);
    Promise.all(["700 40px 'Radio Canada Big'", "400 40px 'Radio Canada Big'", "700 40px 'B612 Mono'", "400 40px 'B612 Mono'"].map((f) => document.fonts.load(f)))
      .then(go)
      .catch(go);
    return () => clearTimeout(t);
  }, [handle]);
  return <style>{FONT_CSS}</style>;
};

/* ---------- helpers ---------- */
const useSafe = () => {
  const { width, height } = useVideoConfig();
  const tall = height > width;
  return { width, height, tall, top: tall ? 260 : 90, bottom: tall ? 380 : 90, side: tall ? 80 : 140 };
};

/** 16:9 footage on any canvas, object-fit cover, with the can (at 47.7% of the
 *  source width in every FLYDRATE clip) pulled onto the centre line. */
const coverPos = (width: number, height: number) => {
  const shownW = Math.max(width, (height * 16) / 9);
  return `calc(50% + ${((0.5 - 0.4766) * shownW).toFixed(1)}px) 50%`;
};

/** Word-by-word blur-in (10px→0, y 0.2em→0, 12f, power4.out). */
export const WordIn: React.FC<{ word: string; at: number; style?: React.CSSProperties; strikeAt?: number; accent?: boolean }> = ({ word, at, style, strikeAt, accent }) => {
  const f = useCurrentFrame();
  const p = P.out4(prog(f, at, at + 12));
  const s = strikeAt === undefined ? 0 : P.out4(prog(f, strikeAt, strikeAt + 7));
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        opacity: p * (1 - s * 0.55),
        filter: `blur(${(1 - p) * 10}px)`,
        transform: `translateY(${(1 - p) * 0.2}em)`,
        color: accent ? FD.teal : undefined,
        ...style,
      }}
    >
      {word}
      {strikeAt !== undefined && (
        <span
          style={{
            position: 'absolute',
            left: '-0.06em',
            top: '50%',
            height: '0.13em',
            width: `${s * 112}%`,
            background: FD.teal,
            transform: 'translateY(-50%) rotate(-3deg)',
            transformOrigin: 'left center',
            borderRadius: 4,
          }}
        />
      )}
    </span>
  );
};

const Eyebrow: React.FC<{ text: string; at?: number; color?: string }> = ({ text, at = 0, color = FD.inkSoft }) => {
  const f = useCurrentFrame();
  const { top } = useSafe();
  const p = P.out4(prog(f, at, at + 12));
  return (
    <div
      style={{
        position: 'absolute',
        top: top + 10,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: FD.mono,
        fontSize: 26,
        letterSpacing: '0.22em',
        color,
        opacity: p,
        transform: `translateY(${(1 - p) * 10}px)`,
      }}
    >
      {text}
    </div>
  );
};

/* ---------- 1. RITUAL: the category's three verbs, struck through over the real can ---------- */
export const FdRitualScene: React.FC<{ theme: Theme; lines: string[]; strike: boolean; frames: number }> = ({ lines, strike, frames }) => {
  const f = useCurrentFrame();
  const { width, height, tall, top } = useSafe();
  const push = lerp(1.04, 1.1, P.inOut3(prog(f, 0, frames)));
  const words = lines.flatMap((l) => l.split(' '));
  const size = tall ? Math.min(136, 1500 / Math.max(5, Math.max(...words.map((w) => w.length)))) : 112;
  return (
    <AbsoluteFill>
      <FdFonts />
      <Img
        src={staticFile('flydrate/can-poster-1280.jpg')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: coverPos(width, height), transform: `scale(${push})`, transformOrigin: '50% 60%' }}
      />
      <Eyebrow text="FLYDRATE /// 250ML /// LEMON & GINGER" at={2} />
      <div style={{ position: 'absolute', top: top + 70, left: 0, right: 0, textAlign: 'center', fontFamily: FD.mono, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: FD.ink, letterSpacing: '0.01em' }}>
        {words.map((w, i) => {
          const at = 6 + i * 14;
          return (
            <div key={i}>
              <WordIn word={w} at={at} strikeAt={strike && w.endsWith('?') ? at + 10 : undefined} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 2. OPEN: the real can turning, the crack, "NOTHING TO MIX." ---------- */
export const FdOpenScene: React.FC<{ theme: Theme; line: string[]; crackAt?: number; frames: number }> = ({ line, crackAt = 6, frames }) => {
  const f = useCurrentFrame();
  const { width, height, tall, top } = useSafe();
  const push = lerp(1, 1.06, P.inOut3(prog(f, 0, frames)));
  // the crack: a 3% pop and a white flash that dies in 8 frames
  const pop = Math.sin(Math.PI * prog(f, crackAt, crackAt + 8)) * 0.03;
  const flash = 1 - P.out2(prog(f, crackAt, crackAt + 8));
  const size = tall ? 150 : 120;
  let t = 8;
  return (
    <AbsoluteFill>
      <FdFonts />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push + pop})`, transformOrigin: '50% 55%' }}>
        {/* can-open.mp4 = the idle loop re-cut to run back→front, so the label faces camera as the line lands */}
        <OffthreadVideo src={staticFile('flydrate/can-open.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: coverPos(width, height) }} />
      </div>
      {f >= crackAt && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 58%, rgba(255,255,255,${0.75 * flash}) 0%, rgba(255,255,255,0) 55%)`, pointerEvents: 'none' }} />}
      <Eyebrow text="NO TEARING. NO POURING. NO SHAKING." at={2} />
      <div style={{ position: 'absolute', top: top + 70, left: 0, right: 0, textAlign: 'center', fontFamily: FD.sans, fontWeight: 700, fontSize: size, lineHeight: 1.02, letterSpacing: '-0.01em', color: FD.ink }}>
        {line.map((l, li) => (
          <div key={li} style={{ display: 'flex', justifyContent: 'center', columnGap: size * 0.22 }}>
            {l.split(' ').map((w, wi) => {
              const at = t;
              t += 7;
              return <WordIn key={wi} word={w} at={at} accent={li === line.length - 1} />;
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3. CHIPS: what the pack print says, docked around the can ---------- */
export const FdChipsScene: React.FC<{ theme: Theme; chips: string[]; step?: number; eyebrow?: string; frames: number }> = ({ chips, step = 9, eyebrow = 'FROM THE PACK PRINT' }) => {
  const f = useCurrentFrame();
  const { width, height, tall, top, bottom, side } = useSafe();
  const inP = P.out4(prog(f, 0, 16));
  // spec-sheet layout: can on the left third, the chips as a column on the
  // right (every chip stays inside the side safe area), a connector per row
  const canH = tall ? 920 : 720;
  const canW = canH * (948 / 2292);
  const cx = side + 20 + canW / 2;
  const cy = (top + (height - bottom)) / 2 + (tall ? 30 : 0);
  const colX = cx + canW / 2 + (tall ? 70 : 60);
  const rows = chips.length;
  const span = Math.min(canH - 80, (rows - 1) * (tall ? 146 : 112));
  return (
    <AbsoluteFill>
      <FdFonts />
      <Eyebrow text={eyebrow} at={2} color={FD.tealDeep} />
      <Img
        src={staticFile('flydrate/can-cutout@2x.webp')}
        style={{
          position: 'absolute',
          height: canH,
          left: cx,
          top: cy,
          transform: `translate(-50%, -50%) scale(${lerp(1.08, 1, inP)})`,
          opacity: inP,
          filter: `blur(${(1 - inP) * 10}px) drop-shadow(0 40px 60px rgba(15,17,17,0.22))`,
        }}
      />
      {chips.map((c, i) => {
        const at = 10 + i * step;
        const p = P.out4(prog(f, at, at + 10));
        const line = P.out4(prog(f, at + 3, at + 10));
        const y = cy - span / 2 + (span / Math.max(1, rows - 1)) * i;
        const dark = i % 2 === 0;
        return (
          <div key={i} style={{ position: 'absolute', top: y, left: colX, transform: `translate(${(1 - p) * 140}px, -50%)`, opacity: p, filter: `blur(${(1 - p) * 8}px)`, display: 'flex', alignItems: 'center' }}>
            <div style={{ width: (tall ? 56 : 44) * line, height: 3, background: FD.teal, opacity: 0.9, marginRight: 14 }} />
            <div
              style={{
                fontFamily: FD.mono,
                fontWeight: 700,
                fontSize: tall ? 31 : 25,
                letterSpacing: '0.14em',
                padding: '15px 24px',
                borderRadius: 100,
                whiteSpace: 'nowrap',
                background: dark ? FD.teal : '#ffffff',
                color: dark ? '#ffffff' : FD.ink,
                border: `2px solid ${FD.teal}`,
                boxShadow: '0 12px 30px rgba(15,17,17,0.12)',
              }}
            >
              {c}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- 4. CLOSE: "JUST OPEN." with the can landing beside it ---------- */
export const FdCloseScene: React.FC<{ theme: Theme; line: string[]; frames: number }> = ({ line }) => {
  const f = useCurrentFrame();
  const { width, height, tall, top, bottom } = useSafe();
  const size = tall ? 236 : 170;
  const rise = P.out4(prog(f, 4, 22));
  const settle = Math.sin(Math.PI * prog(f, 18, 30)) * 6; // tiny overshoot after landing
  const ul = P.out4(prog(f, 26, 36));
  let t = 2;
  return (
    <AbsoluteFill>
      <FdFonts />
      <Img
        src={staticFile('flydrate/can-cutout@2x.webp')}
        style={{
          position: 'absolute',
          height: tall ? 880 : 640,
          left: width / 2 + (tall ? 150 : 330),
          top: height - bottom + (tall ? 60 : 40),
          transform: `translate(-50%, -100%) translateY(${(1 - rise) * 560 - settle}px) rotate(${(1 - rise) * 6}deg)`,
          opacity: Math.min(1, rise * 1.6),
          filter: `blur(${(1 - rise) * 8}px) drop-shadow(0 40px 60px rgba(15,17,17,0.22))`,
        }}
      />
      <div style={{ position: 'absolute', top: top + 80, left: 0, right: 0, textAlign: 'center', fontFamily: FD.sans, fontWeight: 700, fontSize: size, lineHeight: 0.98, letterSpacing: '-0.02em', color: FD.ink }}>
        {line.map((l, li) => (
          <div key={li} style={{ display: 'flex', justifyContent: 'center', columnGap: size * 0.2, position: 'relative' }}>
            {l.split(' ').map((w, wi) => {
              const at = t;
              t += 9;
              return <WordIn key={wi} word={w} at={at} accent={li === line.length - 1} />;
            })}
            {li === line.length - 1 && <div style={{ position: 'absolute', left: '50%', bottom: -14, height: 10, width: `${ul * 42}%`, transform: 'translateX(-50%)', background: FD.teal, borderRadius: 6 }} />}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 5. END: availability card ---------- */
export const FdEndScene: React.FC<{ theme: Theme; lines: string[]; url: string }> = ({ lines, url }) => {
  const f = useCurrentFrame();
  const { width, height, tall } = useSafe();
  const logo = P.out4(prog(f, 0, 14));
  const urlP = P.out4(prog(f, 14, 26));
  const cy = height / 2 - (tall ? 60 : 0);
  return (
    <AbsoluteFill>
      <FdFonts />
      <Img
        src={staticFile('flydrate/logo-header.png')}
        style={{ position: 'absolute', width: tall ? 560 : 440, left: width / 2, top: cy - (tall ? 190 : 150), transform: `translate(-50%, -50%) scale(${lerp(0.94, 1, logo)})`, opacity: logo, filter: `blur(${(1 - logo) * 8}px)` }}
      />
      <div style={{ position: 'absolute', top: cy - 50, left: 0, right: 0, textAlign: 'center', fontFamily: FD.mono, fontSize: tall ? 34 : 28, letterSpacing: '0.18em', lineHeight: 1.8, color: FD.inkSoft }}>
        {lines.map((l, i) => (
          <div key={i}>
            <WordIn word={l} at={6 + i * 6} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: cy + 130, left: 0, right: 0, textAlign: 'center', fontFamily: FD.sans, fontWeight: 700, fontSize: tall ? 78 : 60, color: FD.teal, opacity: urlP, transform: `translateY(${(1 - urlP) * 20}px)`, filter: `blur(${(1 - urlP) * 8}px)` }}>
        {url}
      </div>
      <div style={{ position: 'absolute', top: cy + 236, left: '50%', width: 120 * urlP, height: 4, background: FD.teal, transform: 'translateX(-50%)', borderRadius: 4 }} />
    </AbsoluteFill>
  );
};
