// ABOVE THE WEATHER — FLYDRATE brand film scenes. Full-bleed footage (Seedance
// clips generated from the real can photo, plus owned plates) with one
// aviation-mono card per world. 16:9 master; the same spec renders tall.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Theme } from '../../kit/tokens';
import { P, lerp, prog } from '../../kit/motion';
import { FD, FdFonts, WordIn } from './scenes';

const useSafe = () => {
  const { width, height } = useVideoConfig();
  const tall = height > width;
  return { width, height, tall, top: tall ? 260 : 90, bottom: tall ? 380 : 90, side: tall ? 80 : 140 };
};

export type AtwShotProps = {
  theme: Theme;
  frames: number;
  src: string;
  media: 'image' | 'video';
  card?: string[];
  sub?: string;
  /** Ken Burns scale from→to across the scene (images; videos default to a 1→1.04 push). */
  push?: [number, number];
  /** Soft travelling sun flare over the plate. */
  flare?: boolean;
  /** Card position: bottom-left (default), centre, or right-centre (clear of a centred product). */
  pos?: 'bl' | 'c' | 'r';
  startFrom?: number;
  /** Where the footage's subject sits horizontally (0–1) for the tall crop. */
  focusX?: number;
};

export const AtwShotScene: React.FC<AtwShotProps> = ({ frames, src, media, card, sub, push, flare, pos = 'bl', startFrom = 0, focusX = 0.5 }) => {
  const f = useCurrentFrame();
  const { width, height, tall, bottom, side } = useSafe();
  const t = P.inOut3(prog(f, 0, frames));
  const [s0, s1] = push ?? (media === 'video' ? [1, 1.04] : [1, 1.08]);
  const scale = lerp(s0, s1, t);
  const objectPosition = `${(focusX * 100).toFixed(1)}% 50%`;
  const mediaStyle: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition };
  // card timing: words from f=10, rule after the last word
  const words = (card ?? []).flatMap((l, li) => l.split(' ').map((w) => ({ w, li })));
  const lastAt = 10 + Math.max(0, words.length - 1) * 7;
  const rule = P.out4(prog(f, lastAt + 6, lastAt + 16));
  const big = pos === 'c' || pos === 'r';
  const cardSize = big ? (tall ? 96 : 100) : tall ? 54 : 64;
  return (
    <AbsoluteFill>
      <FdFonts />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
        {media === 'video' ? <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted style={mediaStyle} /> : <Img src={staticFile(src)} style={mediaStyle} />}
      </div>
      {flare && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            mixBlendMode: 'screen',
            background: `radial-gradient(circle at ${lerp(62, 48, t).toFixed(1)}% ${lerp(38, 46, t).toFixed(1)}%, rgba(255,214,150,0.55) 0%, rgba(255,190,120,0.18) 18%, rgba(255,255,255,0) 46%)`,
          }}
        />
      )}
      {/* legibility band for bottom-left cards */}
      {card && pos === 'bl' && <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(5,12,14,0.55) 100%)', pointerEvents: 'none' }} />}
      {card && big && <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${pos === 'r' && !tall ? '72%' : '50%'} 50%, rgba(5,12,14,0.35) 0%, rgba(5,12,14,0) 60%)`, pointerEvents: 'none' }} />}
      {card && (
        <div
          style={{
            position: 'absolute',
            left: pos === 'c' ? 0 : pos === 'r' ? (tall ? 0 : '55%') : side,
            right: pos === 'c' || (pos === 'r' && tall) ? 0 : pos === 'r' ? side : undefined,
            bottom: big ? undefined : bottom + (tall ? 40 : 24),
            top: pos === 'c' ? '50%' : pos === 'r' ? (tall ? 300 : '50%') : undefined,
            transform: pos === 'c' || (pos === 'r' && !tall) ? 'translateY(-50%)' : undefined,
            textAlign: pos === 'c' || (pos === 'r' && tall) ? 'center' : 'left',
            color: '#ffffff',
            textShadow: '0 2px 24px rgba(0,0,0,0.45)',
          }}
        >
          {sub && <div style={{ fontFamily: FD.mono, fontSize: tall ? 26 : 28, letterSpacing: '0.26em', opacity: P.out4(prog(f, 4, 16)) * 0.85, marginBottom: 16 }}>{sub}</div>}
          <div style={{ fontFamily: big ? FD.sans : FD.mono, fontWeight: 700, fontSize: cardSize, lineHeight: 1.08, letterSpacing: big ? '-0.01em' : '0.2em' }}>
            {(() => {
              let k = 0; // running word index across lines → 7f stagger
              const centred = pos === 'c' || (pos === 'r' && tall);
              return (card ?? []).map((l, li) => (
                <div key={li} style={{ display: 'flex', justifyContent: centred ? 'center' : 'flex-start', columnGap: cardSize * (big ? 0.22 : 0.5) }}>
                  {l.split(' ').map((w, wi) => {
                    const at = 10 + k++ * 7;
                    return <WordIn key={wi} word={w} at={at} accent={big && li === (card?.length ?? 1) - 1} />;
                  })}
                </div>
              ));
            })()}
          </div>
          <div style={{ marginTop: 16, marginLeft: pos === 'c' || (pos === 'r' && tall) ? 'auto' : 0, marginRight: pos === 'c' || (pos === 'r' && tall) ? 'auto' : 0, height: 4, width: (big ? 160 : 120) * rule, background: FD.teal, borderRadius: 4 }} />
        </div>
      )}
      {/* subtle film grade: lift blacks, warm highlights */}
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'linear-gradient(180deg, rgba(20,40,44,0.10) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 70%, rgba(10,20,22,0.18) 100%)' }} />
      {width > 0 && height > 0 ? null : null}
    </AbsoluteFill>
  );
};

export const AtwEndScene: React.FC<{ theme: Theme; lines: string[]; url: string }> = ({ lines, url }) => {
  const f = useCurrentFrame();
  const { width, height, tall } = useSafe();
  const logo = P.out4(prog(f, 0, 14));
  const urlP = P.out4(prog(f, 16, 28));
  const cy = height / 2 - (tall ? 60 : 10);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #0F1E21 0%, #0F1111 100%)' }}>
      <FdFonts />
      <Img
        src={staticFile('flydrate/logo-header-white.png')}
        style={{ position: 'absolute', width: tall ? 560 : 520, left: width / 2, top: cy - (tall ? 170 : 120), transform: `translate(-50%, -50%) scale(${lerp(0.94, 1, logo)})`, opacity: logo, filter: `blur(${(1 - logo) * 8}px)` }}
      />
      <div style={{ position: 'absolute', top: cy - 30, left: 0, right: 0, textAlign: 'center', fontFamily: FD.mono, fontSize: tall ? 30 : 26, letterSpacing: '0.2em', lineHeight: 1.9, color: 'rgba(255,255,255,0.78)' }}>
        {lines.map((l, i) => (
          <div key={i}>
            <WordIn word={l} at={8 + i * 6} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: cy + 110, left: 0, right: 0, textAlign: 'center', fontFamily: FD.sans, fontWeight: 700, fontSize: tall ? 78 : 64, color: FD.teal, opacity: urlP, transform: `translateY(${(1 - urlP) * 20}px)`, filter: `blur(${(1 - urlP) * 8}px)` }}>
        {url}
      </div>
      <div style={{ position: 'absolute', top: cy + 200, left: '50%', width: 120 * urlP, height: 4, background: FD.teal, transform: 'translateX(-50%)', borderRadius: 4 }} />
    </AbsoluteFill>
  );
};
