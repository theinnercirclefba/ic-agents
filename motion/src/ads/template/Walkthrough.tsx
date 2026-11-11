// Walkthrough scene — the cursor-driven UI tour used by the spotlight videos.
// One big screen; an oversized cursor enters from below and visits each step's
// point (screen coords 1280x800). On each step's `at` frame it clicks: a gold box
// draws round `highlight`, a callout chip pops beside it, the camera eases toward
// the point. Headlines chain on their own `at`s (waterfall cuts).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, Theme } from '../../kit/tokens';
import { P, lerp, prog } from '../../kit/motion';
import { HeadlineChain } from '../../kit/HeadlineChain';
import { Cursor, ClickRipple } from '../../kit/Cursor';
import { useFormat } from '../../kit/useFormat';
import { SCREEN_W } from '../../screens/Browser';
import { ScreenCard } from './screens';
import { Headline, ScreenId, markup } from './spec';

export type WalkStep = {
  at: number; // click frame (scene-local)
  x: number; // cursor tip target, screen coords
  y: number;
  highlight?: { x: number; y: number; w: number; h: number };
  callout?: string; // short label chip
  zoom?: number; // camera scale while on this step (default 1.12)
};

export type WalkScene = {
  kind: 'walkthrough';
  frames: number;
  exit?: 'none' | 'curveLeft' | 'curveUp' | 'zoom' | 'inverse' | 'rack' | 'whip';
  eyebrow?: string;
  screen: ScreenId;
  steps: WalkStep[];
  beats: { at: number; headline: Headline }[];
};

export const WalkthroughScene: React.FC<{ theme: Theme; scene: WalkScene }> = ({ theme, scene }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const SW = wide ? 1420 : 1000;
  const SH = ((800 + 46) * SW) / SCREEN_W;
  const CX = wide ? 960 : 540;
  const CY = wide ? 770 : 1130;
  const sc = SW / SCREEN_W;
  const left = CX - SW / 2;
  const top = CY - SH / 2;
  const toFrame = (x: number, y: number): [number, number] => [left + x * sc, top + (46 + y) * sc];
  const steps = scene.steps;

  // camera: scale about the frame centre and pan so the active point moves
  // halfway to the centre (keeps panels on the edges in frame)
  let z = 1;
  let tx = 0;
  let ty = 0;
  steps.forEach((s, i) => {
    const k = P.out4(prog(f, s.at - 14, s.at + 4));
    const [px, py] = toFrame(s.x, s.y);
    const zz = s.zoom ?? 1.12;
    z = lerp(z, zz, k);
    tx = lerp(tx, -(px - CX) * zz * 0.5, k);
    ty = lerp(ty, -(py - CY) * zz * 0.35, k);
    if (i === steps.length - 1) {
      const out = P.out4(prog(f, scene.frames - 30, scene.frames - 6));
      z = lerp(z, 1, out);
      tx = lerp(tx, 0, out);
      ty = lerp(ty, 0, out);
    }
  });
  const cam = (x: number, y: number): [number, number] => [CX + (x - CX) * z + tx, CY + (y - CY) * z + ty];
  const rise = P.out4(prog(f, -8, 14));

  // cursor path: off-screen → each step (arrive 6f before its click)
  const path = [{ f: Math.max(0, steps[0].at - 26), x: CX + 160, y: wide ? 1250 : 2080 }];
  steps.forEach((s, i) => {
    // cursor lives outside the camera: aim at where the point lands once the camera settles on this step
    const zz = s.zoom ?? 1.12;
    const [qx, qy] = toFrame(s.x, s.y);
    const px = CX + (qx - CX) * zz - (qx - CX) * zz * 0.5;
    const py = CY + (qy - CY) * zz - (qy - CY) * zz * 0.35;
    path.push({ f: s.at - 6, x: px, y: py });
    const next = steps[i + 1];
    path.push({ f: next ? Math.min(next.at - 18, s.at + 10) : scene.frames, x: px, y: py });
  });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: `${CX}px ${CY}px` }}>
        <div style={{ position: 'absolute', left, top, transform: `rotateX(${(1 - rise) * 10}deg) translateY(${(1 - rise) * 70}px)`, perspective: 2400 }}>
          <ScreenCard id={scene.screen} width={SW} />
          {steps.map((s, i) => {
            if (!s.highlight) return null;
            const nextAt = steps[i + 1]?.at ?? 1e9;
            const k = P.out4(prog(f, s.at, s.at + 10)) * (1 - prog(f, nextAt - 2, nextAt + 6));
            if (k <= 0) return null;
            const h = s.highlight;
            return (
              <div key={i} style={{ position: 'absolute', left: h.x * sc, top: (46 + h.y) * sc, width: h.w * sc, height: h.h * sc, borderRadius: 14, border: `5px solid ${C.gold}`, boxShadow: `0 0 40px ${C.gold}88`, opacity: k, transform: `scale(${lerp(1.15, 1, k)})` }} />
            );
          })}
        </div>
      </AbsoluteFill>
      {steps.map((s, i) => {
        const [px, py] = cam(...toFrame(s.x, s.y));
        return <ClickRipple key={i} at={s.at} x={px} y={py} />;
      })}
      {steps.map((s, i) => {
        if (!s.callout) return null;
        const nextAt = steps[i + 1]?.at ?? 1e9;
        const k = P.out4(prog(f, s.at + 2, s.at + 12)) * (1 - prog(f, nextAt - 4, nextAt + 2));
        if (k <= 0) return null;
        return (
          <div key={`c${i}`} style={{ position: 'absolute', left: 0, right: 0, top: wide ? 250 : 620, display: 'flex', justifyContent: 'center', zIndex: 40 }}>
            <div
              style={{
                fontFamily: FONT,
                fontSize: wide ? 34 : 40,
                fontWeight: 800,
                color: C.bg,
                background: theme.accentGrad,
                borderRadius: 999,
                padding: '16px 34px',
                boxShadow: `0 16px 40px ${C.gold}55`,
                opacity: k,
                transform: `translateY(${(1 - k) * 24}px) scale(${lerp(0.9, 1, k)})`,
              }}
            >
              {s.callout}
            </div>
          </div>
        );
      })}
      <Cursor path={path} clicks={steps.map((s) => s.at)} dark={theme.name === 'light'} />
      <AbsoluteFill style={{ top: wide ? 70 : 330, bottom: 'auto' }}>
        {scene.eyebrow && (
          <div style={{ textAlign: 'center', fontFamily: FONT, fontSize: wide ? 22 : 26, fontWeight: 700, letterSpacing: 6, color: theme.accent, marginBottom: 14, opacity: P.out4(prog(f, -6, 8)) }}>{scene.eyebrow}</div>
        )}
        <HeadlineChain theme={theme} size={wide ? 78 : 88} beats={scene.beats.map((b) => ({ at: b.at, lines: markup(b.headline, !wide) }))} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
