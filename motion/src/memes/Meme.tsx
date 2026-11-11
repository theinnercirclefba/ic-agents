// ORIGINAL meme-format templates (9:16). Each rebuilds a familiar FORMAT ("POV:",
// "Nobody: / X at 2am:", expectation vs reality, rate my buy, things X say,
// storytime) out of our own kit, screens and real numbers. No third-party clips,
// stills or meme images. Rendered silent; build-meme.mjs exports a music-free cut
// (Lewis adds a trending sound in-app) and a music fallback.
// Every meme ends on the free-lead CTA (no £ price).
import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { AiryBackground } from '../kit/AiryBackground';
import { C, FONT, MONO, SERIF, THEMES, Theme } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { FREE_CTA, FreeLeadLine, FreeLeadUrl } from '../kit/FreeLeadCta';
import { Browser } from '../screens/Browser';
import { LEADS, ProfitScreen, feeStack } from '../screens/IcScreens';
import { ChartTile } from '../ads/template/scenes';

export const END_FRAMES = 84;
const SIDE = 70;
const TOP = 250; // below the TikTok/Reels top UI

export type MemeLead = { buy: number; sell: number; fees: number; profit: number; roi: number; ageDays: number; category?: string | null; example?: boolean; reveal: boolean };

export type MemeSpec =
  | { id: string; kind: 'pov'; frames: number; caption: string }
  | { id: string; kind: 'nobody'; frames: number; nobody: string; who: string }
  | { id: string; kind: 'expectation'; frames: number; top: string; bottom: string }
  | { id: string; kind: 'rateMyBuy'; frames: number; lead?: MemeLead }
  | { id: string; kind: 'sellersSay'; frames: number; title: string; quotes: string[] }
  | { id: string; kind: 'storytime'; frames: number; beats: (string | null)[] };

export const memeDuration = (s: MemeSpec) => s.frames + END_FRAMES;

const gbp = (p: number) => '£' + (p / 100).toFixed(2);
const pop = (f: number, at: number, d = 12) => P.out4(prog(f, at, at + d));
const easeBack = Easing.out(Easing.back(1.8));
const popBack = (f: number, at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeBack });

/** Meme caption: big, left-aligned, native-looking text block at the top. */
const Caption: React.FC<{ text: string; theme: Theme; at?: number; size?: number; style?: React.CSSProperties }> = ({ text, theme, at = 0, size = 66, style }) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={{ position: 'absolute', left: SIDE, right: SIDE + 40, top: TOP, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: -size * 0.02, color: theme.text, ...style }}>
      {words.map((w, i) => {
        const k = pop(f, at + i * 2.2, 8);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: k < 0.99 ? `blur(${(1 - k) * 8}px)` : undefined, marginRight: size * 0.24 }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ text: string; theme: Theme; style?: React.CSSProperties }> = ({ text, theme, style }) => (
  <div style={{ position: 'absolute', fontFamily: FONT, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: theme.textSoft, background: theme.name === 'light' ? '#ffffffcc' : '#000000aa', border: `1px solid ${theme.name === 'light' ? '#e6dfd2' : '#2a2a2a'}`, padding: '8px 14px', borderRadius: 10, ...style }}>{text}</div>
);

// ── 1. POV ──────────────────────────────────────────────────────────────────
const Pov: React.FC<{ s: Extract<MemeSpec, { kind: 'pov' }>; theme: Theme }> = ({ s, theme }) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [70, 130], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const scale = lerp(1.62, 2.55, zoom) * lerp(1, 1.03, prog(f, 0, s.frames));
  // zoom target ≈ the "Profit / unit" panel (screen coords)
  const tx = lerp(0, -330, zoom);
  const ty = lerp(0, -40, zoom);
  const stamp = popBack(f, 150);
  const calm = pop(f, 200);
  return (
    <AbsoluteFill>
      <Caption text={s.caption} theme={theme} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 560, height: 880, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(${scale})` }}>
          <Browser width={620} shadow>
            <ProfitScreen />
          </Browser>
        </div>
      </div>
      <div style={{ position: 'absolute', right: 80, top: 1130, fontFamily: FONT, fontWeight: 900, fontSize: 150, color: '#fff', background: theme.accentGrad, padding: '6px 34px', borderRadius: 28, transform: `rotate(-8deg) scale(${stamp})`, opacity: stamp ? 1 : 0, boxShadow: '0 20px 50px rgba(120,80,0,0.35)' }}>
        ×40
      </div>
      <div style={{ position: 'absolute', left: SIDE, top: 1460, fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: theme.accent, opacity: calm, transform: `translateY(${(1 - calm) * 20}px)` }}>
        and you checked the fees first.
      </div>
      <Tag text="EXAMPLE DATA" theme={theme} style={{ left: SIDE, top: 1390 }} />
    </AbsoluteFill>
  );
};

// ── 2. Nobody / FBA sellers at 2am ──────────────────────────────────────────
const Nobody: React.FC<{ s: Extract<MemeSpec, { kind: 'nobody' }>; theme: Theme }> = ({ s, theme }) => {
  const f = useCurrentFrame();
  const wall = pop(f, 46, 16);
  const cols = 3;
  const rows = 5;
  const w = 290;
  const minutes = Math.floor(lerp(7, 214, prog(f, 50, s.frames)));
  const clock = `${String(2 + Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  return (
    <AbsoluteFill>
      <Caption text={s.nobody} theme={theme} />
      <Caption text={s.who} theme={theme} at={22} style={{ top: TOP + 150 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', opacity: wall, transform: `translateY(${(1 - wall) * 60}px)` }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap: 22 }}>
          {Array.from({ length: cols * rows }, (_, i) => {
            // each tile "refreshes" on its own rhythm: dip, new chart
            const period = 26 + ((i * 7) % 17);
            const phase = (f + i * 11) % period;
            const gen = Math.floor((f + i * 11) / period);
            const dip = phase < 5 ? 0.35 + phase * 0.13 : 1;
            return (
              <div key={i} style={{ opacity: dip, position: 'relative' }}>
                <ChartTile seed={i * 13 + gen * 5} w={w} theme={theme} />
                {phase < 5 && <div style={{ position: 'absolute', right: 14, top: 12, width: 22, height: 22, borderRadius: 99, border: `3px solid ${C.blue}`, borderTopColor: 'transparent', transform: `rotate(${phase * 70}deg)` }} />}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', right: SIDE + 30, top: TOP + 10, fontFamily: MONO, fontSize: 46, fontWeight: 700, color: theme.textSoft, opacity: wall }}>{clock}</div>
    </AbsoluteFill>
  );
};

// ── 3. Expectation vs reality ───────────────────────────────────────────────
const Expectation: React.FC<{ s: Extract<MemeSpec, { kind: 'expectation' }>; theme: Theme }> = ({ s, theme }) => {
  const f = useCurrentFrame();
  const l = LEADS[0];
  const fs = feeStack(l.sellP, l.fbaP);
  const lines: [string, number][] = [
    ['Referral fee (15%)', fs.referral],
    ['FBA fee (example)', fs.fba],
    ['Fuel & logistics surcharge', fs.surcharge],
    ['Digital services fee (2%)', fs.dst],
    ['VAT on those fees', fs.vat],
    ['Your stock', l.buyP],
  ];
  const T0 = 70;
  const step = 20;
  let left = l.sellP;
  const shown = lines.map(([label, p], i) => {
    const k = pop(f, T0 + i * step, 10);
    left -= p * k;
    return { label, p, k };
  });
  const done = pop(f, T0 + lines.length * step + 6, 14);
  const half = 960;
  return (
    <AbsoluteFill>
      {/* top: expectation */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: half, borderBottom: `4px solid ${theme.text}` }}>
        <div style={{ position: 'absolute', left: SIDE, top: TOP, fontFamily: FONT, fontWeight: 800, fontSize: 58, color: theme.text }}>{s.top}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 240, letterSpacing: -9, color: theme.text, transform: `scale(${popBack(f, 8)})` }}>{gbp(l.sellP)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: '#1f8a4c', opacity: pop(f, 22) }}>● Buy Box price</div>
      </div>
      {/* bottom: reality */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: half, bottom: 0, background: theme.name === 'light' ? '#efe7da' : '#111' }}>
        <div style={{ position: 'absolute', left: SIDE, top: 40, fontFamily: FONT, fontWeight: 800, fontSize: 58, color: theme.text, opacity: pop(f, 40) }}>{s.bottom}</div>
        <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: 140, fontFamily: FONT }}>
          {shown.map(({ label, p, k }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 36, fontWeight: 600, color: theme.textSoft, height: 54, opacity: k, transform: `translateX(${(1 - k) * 60}px)` }}>
              <span>{label}</span>
              <span style={{ fontVariantNumeric: 'tabular-nums', color: C.red, fontWeight: 800 }}>−{gbp(p)}</span>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: 500, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: FONT, borderTop: `3px solid ${theme.text}`, paddingTop: 16 }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: theme.text }}>Profit</span>
          <span style={{ fontSize: 150, fontWeight: 900, letterSpacing: -5, fontVariantNumeric: 'tabular-nums', color: done > 0.5 ? '#1f8a4c' : theme.text, transform: `scale(${1 + done * 0.06})`, transformOrigin: 'right' }}>{gbp(Math.max(0, Math.round(left)))}</span>
        </div>
        <Tag text="EXAMPLE · NOT VAT-REGISTERED · FEES VARY" theme={theme} style={{ left: SIDE, top: 720, opacity: done }} />
      </div>
    </AbsoluteFill>
  );
};

// ── 4. Rate my buy ──────────────────────────────────────────────────────────
const RateMyBuy: React.FC<{ s: Extract<MemeSpec, { kind: 'rateMyBuy' }>; theme: Theme }> = ({ s, theme }) => {
  const f = useCurrentFrame();
  const l = s.lead!;
  const card = popBack(f, 18);
  const ask = pop(f, 110);
  const reveal = l.reveal ? pop(f, 200, 16) : 0;
  const bar = (w: number) => <span style={{ display: 'inline-block', width: w, height: 30, borderRadius: 8, background: theme.name === 'light' ? '#d9d0bf' : '#2a2a2a', marginRight: 10 }} />;
  return (
    <AbsoluteFill>
      <Caption text="Rate my buy." theme={theme} size={92} />
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: 470, fontFamily: FONT, background: theme.name === 'light' ? '#fff' : C.surface, borderRadius: 34, padding: '40px 44px', boxShadow: '0 30px 80px rgba(40,30,10,0.16)', transform: `scale(${card})`, opacity: card ? 1 : 0 }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 4, color: theme.accent }}>
          {l.example ? 'EXAMPLE LEAD' : `REAL LEAD · ${Math.floor(l.ageDays)} DAYS OLD`}
          {l.category ? ` · ${l.category.toUpperCase()}` : ''}
        </div>
        <div style={{ marginTop: 22, display: 'flex', alignItems: 'center' }}>
          {bar(320)}
          {bar(180)}
        </div>
        <div style={{ marginTop: 10, fontSize: 24, color: theme.textSoft, fontWeight: 600 }}>Product, retailer and ASIN hidden</div>
        <div style={{ marginTop: 40, display: 'flex', gap: 30 }}>
          {[
            ['Buy', l.buy],
            ['Sell on Amazon', l.sell],
          ].map(([k, v], i) => {
            const kk = pop(f, 40 + i * 18);
            return (
              <div key={k as string} style={{ flex: 1, opacity: kk, transform: `translateY(${(1 - kk) * 30}px)` }}>
                <div style={{ fontSize: 30, fontWeight: 700, color: theme.textSoft }}>{k}</div>
                <div style={{ fontSize: 110, fontWeight: 900, letterSpacing: -4, color: theme.text, fontVariantNumeric: 'tabular-nums' }}>{gbp(v as number)}</div>
              </div>
            );
          })}
        </div>
        {l.reveal && (
          <div style={{ marginTop: 30, borderTop: `2px solid ${theme.name === 'light' ? '#eee6d8' : '#2a2a2a'}`, paddingTop: 26, opacity: reveal, transform: `translateY(${(1 - reveal) * 24}px)`, filter: reveal < 0.99 ? `blur(${(1 - reveal) * 12}px)` : undefined }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: theme.textSoft }}>After all Amazon fees (est. {gbp(l.fees)}, not VAT-registered)</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 26 }}>
              <span style={{ fontSize: 120, fontWeight: 900, letterSpacing: -4, color: '#1f8a4c', fontVariantNumeric: 'tabular-nums' }}>{gbp(l.profit)}</span>
              <span style={{ fontSize: 56, fontWeight: 800, color: theme.text }}>{Math.round(l.roi)}% ROI</span>
            </div>
          </div>
        )}
      </div>
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: l.reveal ? 1390 : 1180, fontFamily: FONT, opacity: ask, transform: `translateY(${(1 - ask) * 30}px)` }}>
        <div style={{ fontSize: 72, fontWeight: 900, color: theme.text, letterSpacing: -2 }}>Would you buy?</div>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 54, color: theme.accent }}>Answer in the comments ↓</div>
      </div>
    </AbsoluteFill>
  );
};

// ── 5. Things FBA sellers say ───────────────────────────────────────────────
const SellersSay: React.FC<{ s: Extract<MemeSpec, { kind: 'sellersSay' }>; theme: Theme }> = ({ s, theme }) => {
  const f = useCurrentFrame();
  const per = Math.floor((s.frames - 40) / s.quotes.length);
  return (
    <AbsoluteFill>
      <Caption text={s.title} theme={theme} />
      <div style={{ position: 'absolute', left: SIDE, right: SIDE, top: TOP + 230, fontFamily: FONT }}>
        {s.quotes.map((q, i) => {
          const at = 30 + i * per;
          const k = popBack(f, at, 14);
          const current = f >= at && (i === s.quotes.length - 1 || f < at + per);
          return (
            <div key={q} style={{ display: 'flex', gap: 14, marginBottom: 38, opacity: k ? (current ? 1 : 0.38) : 0, transform: `translateX(${(1 - Math.min(1, k)) * -80}px) scale(${current ? 1 : 0.94})`, transformOrigin: 'left center' }}>
              <span style={{ fontFamily: SERIF, fontSize: 130, lineHeight: 0.9, color: theme.accent, flexShrink: 0 }}>“</span>
              <span style={{ fontSize: 70, fontWeight: 800, letterSpacing: -2, lineHeight: 1.1, color: theme.text }}>{q}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── 6. Storytime ────────────────────────────────────────────────────────────
const Storytime: React.FC<{ s: Extract<MemeSpec, { kind: 'storytime' }>; theme: Theme }> = ({ s, theme }) => {
  const f = useCurrentFrame();
  const per = Math.floor(s.frames / s.beats.length);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: SIDE, top: TOP, fontFamily: FONT, fontSize: 30, fontWeight: 800, letterSpacing: 6, color: theme.accent }}>STORYTIME</div>
      {s.beats.map((b, i) => {
        const at = i * per;
        const k = pop(f, at + 4, 16);
        const out = i < s.beats.length - 1 ? pop(f, at + per - 10, 10) : 0;
        const missing = b === null;
        return (
          <div key={i} style={{ position: 'absolute', left: SIDE, right: SIDE + 20, top: 720, fontFamily: FONT, fontSize: 84, fontWeight: 800, lineHeight: 1.12, letterSpacing: -2.5, color: missing ? C.red : theme.text, opacity: k * (1 - out), transform: `translateY(${(1 - k) * 40 - out * 30}px)`, filter: k < 0.99 || out > 0.01 ? `blur(${(1 - k + out) * 10}px)` : undefined }}>
            {missing ? `[ Lewis: line ${i + 1} ]` : b}
          </div>
        );
      })}
      {s.beats.some((b) => b === null) && <Tag text="PLACEHOLDER · NOT FOR POSTING" theme={theme} style={{ left: SIDE, top: 1500, color: C.red }} />}
    </AbsoluteFill>
  );
};

// ── end card (all memes) ────────────────────────────────────────────────────
const EndCard: React.FC<{ theme: Theme }> = ({ theme }) => {
  const f = useCurrentFrame();
  const a = pop(f, 0, 14);
  const b = pop(f, 12, 14);
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 700, width: '100%', opacity: a, transform: `translateY(${(1 - a) * 40}px)`, filter: a < 0.99 ? `blur(${(1 - a) * 10}px)` : undefined }}>
        <FreeLeadLine theme={theme} size={88} />
      </div>
      <div style={{ position: 'absolute', top: 980, fontFamily: FONT, background: theme.accentGrad, color: theme.name === 'light' ? '#fff' : C.bg, fontWeight: 900, fontSize: 52, padding: '28px 64px', borderRadius: 999, opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>{FREE_CTA.button}</div>
      <FreeLeadUrl theme={theme} style={{ position: 'absolute', top: 1140, width: '100%', opacity: b }} />
    </AbsoluteFill>
  );
};

const BODY: Record<MemeSpec['kind'], React.FC<{ s: any; theme: Theme }>> = {
  pov: Pov,
  nobody: Nobody,
  expectation: Expectation,
  rateMyBuy: RateMyBuy,
  sellersSay: SellersSay,
  storytime: Storytime,
};

export const Meme: React.FC<{ spec: MemeSpec; theme?: 'light' | 'dark' }> = ({ spec, theme: tn = 'light' }) => {
  const theme = THEMES[tn];
  const f = useCurrentFrame();
  const Body = BODY[spec.kind];
  if (spec.kind === 'rateMyBuy' && !spec.lead) throw new Error('rateMyBuy needs a lead (build-meme.mjs fills it)');
  // storytime: slow camera drift over the whole film
  const drift = spec.kind === 'storytime' ? `scale(${lerp(1, 1.08, prog(f, 0, memeDuration(spec)))}) translateY(${lerp(0, -30, prog(f, 0, memeDuration(spec)))}px)` : undefined;
  const exit = pop(f, spec.frames - 8, 8);
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      <AbsoluteFill style={{ transform: drift }}>
        <AiryBackground theme={theme} />
      </AbsoluteFill>
      <Sequence durationInFrames={spec.frames}>
        <AbsoluteFill style={{ opacity: 1 - exit, filter: exit > 0.01 ? `blur(${exit * 14}px)` : undefined, transform: `scale(${1 + exit * 0.06})` }}>
          <Body s={spec} theme={theme} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={spec.frames}>
        <EndCard theme={theme} />
      </Sequence>
    </AbsoluteFill>
  );
};
