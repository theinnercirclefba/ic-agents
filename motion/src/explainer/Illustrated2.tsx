// More illustrated worked-example scenes: priceCompare (OA), shelfScan (RA),
// priceList (wholesale). Same rules as Illustrated.tsx: our own neutral mock-ups,
// no marketplace marks, labelled ILLUSTRATIVE / EXAMPLE, phases on content._cues.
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

/** Generic product box art (no brand). */
const ProductArt: React.FC<{ size: number; hue?: string; label?: string }> = ({ size, hue = '#ffcf4a', label = '150' }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.1, background: `linear-gradient(150deg, ${hue}, #ff6f61 50%, #4ab0ff)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: size * 0.26, boxShadow: 'inset 0 -10px 30px rgba(0,0,0,0.2)' }}>{label}</div>
);

// ── priceCompare: the same product, retailer price vs Amazon price ──────────
export const PriceCompare: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const tL = cue(c, 'left', 6);
  const tR = cue(c, 'right', Math.round(frames * 0.45));
  const tG = cue(c, 'gap', tR + 14);
  const card = (side: 'left' | 'right', at: number) => {
    const d = side === 'left' ? c.left : c.right;
    const k = pop(f, at, 16);
    const col = side === 'left' ? '#ff8a7a' : C.green;
    return (
      <div style={{ flex: 1, opacity: k > 0.02 ? 1 : 0, transform: `translateY(${(1 - k) * 80}px) rotate(${(1 - k) * (side === 'left' ? -8 : 8)}deg)` }}>
        <div style={{ borderRadius: 30, background: '#f6f5f2', padding: 22, boxShadow: `0 30px 70px rgba(0,0,0,0.5), 0 0 40px ${col}33`, fontFamily: FONT, color: '#16181d' }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 4, color: '#6b7280' }}>{String(d.label ?? (side === 'left' ? 'Retailer site' : 'On Amazon')).toUpperCase()}</div>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '14px 0' }}>
            <ProductArt size={200} />
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2, minHeight: 54 }}>{c.title}</div>
          <div style={{ fontSize: 66, fontWeight: 900, letterSpacing: -2, color: side === 'left' ? '#b4232a' : '#1f8a4c', fontVariantNumeric: 'tabular-nums' }}>{gbp(d.pence)}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#6b7280' }}>{d.sub ?? (side === 'left' ? 'You buy here' : 'It sells here')}</div>
        </div>
      </div>
    );
  };
  const g = pop(f, tG, 16);
  return (
    <AbsoluteFill>
      <Headline text={c.headline} f={f} />
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 120, display: 'flex', gap: 30 }}>
        {card('left', tL)}
        {card('right', tR)}
      </div>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 720, textAlign: 'center', fontFamily: FONT, transform: `scale(${g})`, opacity: g > 0.02 ? 1 : 0 }}>
        <div style={{ display: 'inline-block', padding: '16px 34px', borderRadius: 22, background: 'rgba(212,175,55,0.14)', border: `2px solid ${EX.gold}` }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: EX.soft }}>Gap before fees </span>
          <span style={{ fontSize: 56, fontWeight: 900, color: EX.goldLite, fontVariantNumeric: 'tabular-nums' }}>{gbp(c.right.pence - c.left.pence)}</span>
        </div>
        <div style={{ marginTop: 12, fontSize: 26, fontWeight: 700, color: EX.soft }}>{c.note ?? 'Not profit yet: fees come next.'}</div>
      </div>
      <Tag text={c.label ?? 'ILLUSTRATIVE · EXAMPLE PRICES'} />
    </AbsoluteFill>
  );
};

// ── shelfScan: clearance shelf → phone scans the barcode → result card ──────
export const ShelfScan: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const tScan = cue(c, 'scan', Math.round(frames * 0.25));
  const tRes = cue(c, 'result', Math.round(frames * 0.55));
  const phone = P.out4(prog(f, tScan - 8, tScan + 10));
  const sweep = f >= tScan && f < tRes ? ((f - tScan) % 24) / 24 : 0;
  const res = pop(f, tRes, 16);
  const sticker = pop(f, 8, 16);
  const hues = ['#6d8bd6', '#d67a6d', '#e3c06a', '#7ac08f', '#b48ad6'];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Headline text={c.headline} f={f} />
      <div style={{ position: 'absolute', left: 90, right: 90, top: STAGE_TOP + 110, height: 640, borderRadius: 18, background: 'linear-gradient(180deg, #221d16, #15120d)', border: `2px solid ${EX.cardBorder}`, transform: `scale(${lerp(1, 0.94, phone)})`, filter: res > 0.5 ? 'blur(3px) brightness(0.6)' : undefined }}>
        {[0, 1, 2].map((r) => (
          <div key={r} style={{ position: 'absolute', left: 20, right: 20, top: 40 + r * 200, height: 170 }}>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, background: '#3b3226', borderRadius: 4 }} />
            {Array.from({ length: 5 }, (_, i) => {
              const hot = r === 1 && i === 2;
              return (
                <div key={i} style={{ position: 'absolute', bottom: 14, left: 8 + i * 172, width: 140, height: hot ? 150 : 110 + ((i + r) % 3) * 14, borderRadius: 10, background: hot ? 'linear-gradient(160deg, #c8935a, #7a4f26)' : `linear-gradient(160deg, ${hues[(i + r) % 5]}, #2a2620)`, opacity: hot ? 1 : 0.5, boxShadow: hot ? `0 0 30px ${EX.gold}66` : undefined }}>
                  {hot && <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontSize: 44, fontWeight: 900, color: '#fff' }}>24</div>}
                </div>
              );
            })}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 8 + 2 * 172 + 14, top: 40 + 200 + 140, width: 150, padding: '8px 0', textAlign: 'center', borderRadius: 10, background: '#e8352b', color: '#fff', transform: `rotate(-6deg) scale(${sticker})`, boxShadow: '0 8px 20px rgba(0,0,0,0.4)' }}>
          <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 3 }}>CLEARANCE</div>
          <div style={{ fontSize: 40, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{gbp(c.shelfPence)}</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: '50%', top: STAGE_TOP + 270, width: 380, height: 660, marginLeft: -190, borderRadius: 50, padding: 12, background: 'linear-gradient(160deg, #2a2620, #0d0c0a)', boxShadow: `0 40px 100px rgba(0,0,0,0.7), 0 0 50px ${EX.gold}44`, transform: `translateY(${(1 - phone) * 760}px) rotate(${lerp(10, -3, phone)}deg)` }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 40, overflow: 'hidden', background: '#0b0b0b', position: 'relative' }}>
          <div style={{ position: 'absolute', left: 40, right: 40, top: 90, height: 200, border: `4px solid ${EX.goldLite}`, borderRadius: 18 }}>
            <div style={{ position: 'absolute', left: 30, right: 30, top: 50, height: 100, display: 'flex', gap: 3 }}>
              {Array.from({ length: 30 }, (_, i) => (
                <span key={i} style={{ flex: i % 3 ? 1 : 2, background: '#eee' }} />
              ))}
            </div>
            {sweep > 0 && <div style={{ position: 'absolute', left: 6, right: 6, top: 10 + sweep * 170, height: 4, background: '#ff4d4d', boxShadow: '0 0 16px #ff4d4d' }} />}
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 310, textAlign: 'center', color: EX.soft, fontSize: 22, fontWeight: 700 }}>{res > 0.5 ? 'Found it' : 'Scanning barcode…'}</div>
          <div style={{ position: 'absolute', left: 16, right: 16, bottom: 16, borderRadius: 24, background: '#f6f5f2', color: '#16181d', padding: 20, transform: `translateY(${(1 - res) * 320}px)`, opacity: res > 0.02 ? 1 : 0 }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 3, color: '#6b7280' }}>SELLS ON AMAZON FOR</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: '#1f8a4c', fontVariantNumeric: 'tabular-nums' }}>{gbp(c.amazonPence)}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#374151', marginTop: 4 }}>Sales rank: {c.rank ?? '3,215 in Toys'}</div>
            <div style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 10, background: c.eligible === false ? '#fde2e1' : '#dcf5e5', color: c.eligible === false ? '#b4232a' : '#1f8a4c', fontSize: 20, fontWeight: 800 }}>
              {c.eligible === false ? <icons.Lock size={20} /> : <icons.Check size={20} strokeWidth={3} />}
              {c.eligible === false ? 'Approval needed' : 'You can sell this'}
            </div>
          </div>
        </div>
      </div>
      <Tag text={c.label ?? 'ILLUSTRATIVE · EXAMPLE SCAN'} />
    </AbsoluteFill>
  );
};

// ── priceList: wholesale trade price list, one row picked, case maths ───────
export const PriceList: React.FC<SceneP> = ({ c, frames }) => {
  const f = useCurrentFrame();
  const rows: { product: string; casePack: number; unitPence: number }[] = c.rows;
  const hi = c.highlight ?? 0;
  const tHi = cue(c, 'highlight', Math.round(frames * 0.5));
  const tCase = cue(c, 'case', tHi + 18);
  const h = P.out4(prog(f, tHi, tHi + 12));
  const caseK = pop(f, tCase, 16);
  const r = rows[hi];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Headline text={c.headline} f={f} />
      <div style={{ position: 'absolute', left: SIDE - 10, right: SIDE - 10, top: STAGE_TOP + 110, borderRadius: 26, background: '#f6f5f2', color: '#16181d', overflow: 'hidden', boxShadow: `0 40px 100px rgba(0,0,0,0.6), 0 0 40px ${EX.gold}22`, transform: `perspective(1600px) rotateX(${lerp(12, 4, prog(f, 0, frames))}deg)`, opacity: inP(f, 0, 14) }}>
        <div style={{ background: '#232833', color: '#e5e7eb', padding: '20px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 26, fontWeight: 800 }}>{c.supplier ?? 'Example Distributor Ltd'} · trade prices</span>
          <icons.FileSpreadsheet size={30} color="#e5e7eb" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 0.9fr 1fr', padding: '14px 26px', fontSize: 20, fontWeight: 900, letterSpacing: 2, color: '#6b7280', borderBottom: '2px solid #e5e2db' }}>
          <span>PRODUCT</span>
          <span style={{ textAlign: 'center' }}>CASE</span>
          <span style={{ textAlign: 'right' }}>UNIT COST</span>
        </div>
        {rows.map((row, i) => {
          const k = inP(f, 6 + i * 4, 10);
          const on = i === hi;
          return (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '2.2fr 0.9fr 1fr', padding: '18px 26px', fontSize: 26, fontWeight: on ? 800 : 600, alignItems: 'center', borderBottom: '1px solid #ece9e2', opacity: k * (on ? 1 : lerp(1, 0.45, h)), transform: `translateX(${(1 - k) * 40}px)`, background: on ? `rgba(212,175,55,${0.3 * h})` : 'transparent', boxShadow: on && h > 0.5 ? `inset 6px 0 0 ${EX.gold}` : undefined }}>
              <span>{row.product}</span>
              <span style={{ textAlign: 'center', color: '#374151' }}>× {row.casePack}</span>
              <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{gbp(row.unitPence)}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: STAGE_TOP + 290 + rows.length * 70, textAlign: 'center', transform: `scale(${caseK})`, opacity: caseK > 0.02 ? 1 : 0 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 18, padding: '18px 30px', borderRadius: 24, background: EX.card, border: `2px solid ${EX.gold}` }}>
          <icons.Package size={44} color={EX.goldLite} />
          <span style={{ fontSize: 34, fontWeight: 800, color: EX.ink }}>
            One case = {r.casePack} × {gbp(r.unitPence)} = <span style={{ color: EX.goldLite, fontWeight: 900 }}>{gbp(r.casePack * r.unitPence)}</span>
          </span>
        </div>
      </div>
      <Tag text={c.label ?? 'ILLUSTRATIVE · EXAMPLE PRICE LIST'} />
    </AbsoluteFill>
  );
};
