// Shared input layer for the IC video effects. Every effect takes `src`:
//   { kind: 'footage', id }  → public/footage/<id>/ from prep-footage.mjs: plate.mp4
//                              (full-frame background), cutout.webm (person, alpha),
//                              meta.json (per-frame person/head boxes)
//   { kind: 'screen', screen?, text? } → faceless mode: our UI screens + type on the
//                              IC backdrop; the "subject" is a ScreenCard (or a type card)
// Plate and cutout share one 1080x1920 coordinate space, so an effect can wrap both
// in the same transform and they stay registered.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, SERIF } from '../kit/tokens';
import { ScreenCard } from '../ads/template/screens';
import type { ScreenId } from '../ads/template/spec';

export type Src = { kind: 'footage'; id: string } | { kind: 'screen'; screen?: ScreenId; text?: string };
export type Box = { x: number; y: number; w: number; h: number; cx: number; cy: number };
type Meta = { frames: number; boxes: { person: number[]; head: number[] }[] };

export const W = 1080;
export const H = 1920;
export const INK = '#f4efe4';
export const SOFT = '#a59d8c';

const toBox = ([x, y, w, h]: number[]): Box => ({ x: x * W, y: y * H, w: w * W, h: h * H, cx: (x + w / 2) * W, cy: (y + h / 2) * H });

/** Loads footage meta (boxes) once; screen mode resolves immediately. */
export const useMeta = (src: Src): Meta | null => {
  const id = src.kind === 'footage' ? src.id : null;
  const [handle] = useState(() => (id ? delayRender(`footage meta ${id}`) : null));
  const [meta, setMeta] = useState<Meta | null>(null);
  useEffect(() => {
    if (!id || handle === null) return;
    fetch(staticFile(`footage/${id}/meta.json`))
      .then((r) => r.json())
      .then((m) => {
        setMeta(m);
        continueRender(handle);
      });
  }, [id, handle]);
  return meta;
};

// screen-mode stand-in for the subject: a ScreenCard centred in the upper stage
const CARD_W = 880;
const CARD_H = ((800 + 46) * CARD_W) / 1280;
const CARD_X = (W - CARD_W) / 2;
const CARD_Y = 600;

/** Person + head boxes (px) at the current frame, for both modes. */
export const useBoxes = (src: Src): { person: Box; head: Box } => {
  const meta = useMeta(src);
  const f = useCurrentFrame();
  if (src.kind === 'footage' && meta) {
    const b = meta.boxes[Math.min(f, meta.boxes.length - 1)];
    return { person: toBox(b.person), head: toBox(b.head) };
  }
  const person = { x: CARD_X, y: CARD_Y, w: CARD_W, h: CARD_H, cx: W / 2, cy: CARD_Y + CARD_H / 2 };
  const head = { x: CARD_X + CARD_W * 0.2, y: CARD_Y + CARD_H * 0.12, w: CARD_W * 0.6, h: CARD_H * 0.3, cx: W / 2, cy: CARD_Y + CARD_H * 0.27 };
  return { person, head };
};

/** The IC dark stage (faceless background). */
export const Stage: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <AbsoluteFill style={{ background: '#07060a' }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle 760px at 50% 32%, rgba(212,175,55,${0.22 * glow}), transparent 70%), radial-gradient(circle 900px at 25% 95%, rgba(168,138,28,${0.16 * glow}), transparent 70%)` }} />
    <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(212,175,55,0.07) 2px, transparent 2px), linear-gradient(90deg, rgba(212,175,55,0.07) 2px, transparent 2px)', backgroundSize: '90px 90px', maskImage: 'radial-gradient(circle at 50% 60%, black 20%, transparent 75%)', WebkitMaskImage: 'radial-gradient(circle at 50% 60%, black 20%, transparent 75%)' }} />
  </AbsoluteFill>
);

/** Full-frame background: footage plate, or the stage in screen mode. */
export const Plate: React.FC<{ src: Src; style?: React.CSSProperties }> = ({ src, style }) =>
  src.kind === 'footage' ? (
    <AbsoluteFill style={style}>
      <OffthreadVideo src={staticFile(`footage/${src.id}/plate.mp4`)} muted style={{ width: W, height: H }} />
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={style}>
      <Stage />
    </AbsoluteFill>
  );

/** A big type card (screen mode subject when `text` is given). */
export const TypeCard: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ width: CARD_W, minHeight: CARD_H, borderRadius: 34, background: 'linear-gradient(160deg, #1b1712, #0d0b08)', border: '2px solid rgba(212,175,55,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 50, boxShadow: '0 40px 100px rgba(0,0,0,0.6)', fontFamily: FONT, fontWeight: 900, fontSize: 96, letterSpacing: -3, lineHeight: 1.05, color: INK, textAlign: 'center', ...style }}>
    {text.split(/(_[^_]+_)/).map((p, i) =>
      p.startsWith('_') && p.endsWith('_') ? (
        <span key={i} style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: C.goldLite }}>{p.slice(1, -1)}</span>
      ) : (
        <span key={i}>{p}</span>
      ),
    )}
  </div>
);

/** Person cutout: the matted RGBA PNG for the current frame (alpha survives; the WebM's alpha
 *  is dropped by the default VP9 decoder at render time). Clamps to the last frame. */
const Cutout: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const meta = useMeta({ kind: 'footage', id });
  const n = meta?.frames ?? 1;
  return <Img src={staticFile(`footage/${id}/cut/${String(Math.min(f, n - 1)).padStart(5, '0')}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }} />;
};

/** The subject: the person cutout (full-frame registered with the plate) or the screen-mode card. */
export const Subject: React.FC<{ src: Src; style?: React.CSSProperties; cardStyle?: React.CSSProperties }> = ({ src, style, cardStyle }) =>
  src.kind === 'footage' ? (
    <AbsoluteFill style={style}>
      <Cutout id={src.id} />
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={style}>
      <div style={{ position: 'absolute', left: CARD_X, top: CARD_Y, ...cardStyle }}>
        {src.text ? <TypeCard text={src.text} /> : <ScreenCard id={src.screen ?? 'profit'} width={CARD_W} />}
      </div>
    </AbsoluteFill>
  );

/** Small reusable chip (used by orbit, UI world…). */
export const Chip: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ padding: '18px 28px', borderRadius: 22, background: 'rgba(16,14,10,0.86)', border: '2px solid rgba(212,175,55,0.45)', color: INK, fontFamily: FONT, fontWeight: 800, fontSize: 38, whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(0,0,0,0.5), 0 0 30px rgba(212,175,55,0.25)', ...style }}>{children}</div>
);
