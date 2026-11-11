// Scene renderers for AdTemplate. hook/strip/carousel/offer are lifted from
// Ad01Q4LeadsV2 so Ad01 re-renders identically from its spec; crossout/hero/
// feePeel/morph are new. All scenes branch on useFormat() (wide master / tall).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, SERIF, GOLD_GRADIENT, Theme } from '../../kit/tokens';
import { P, lerp, nudge, prog } from '../../kit/motion';
import { BlurText } from '../../kit/BlurText';
import { HeadlineChain } from '../../kit/HeadlineChain';
import { Carousel3D } from '../../kit/Carousel3D';
import { Cursor, ClickRipple } from '../../kit/Cursor';
import { useFormat } from '../../kit/useFormat';
import { Browser, SCREEN_W } from '../../screens/Browser';
import {
  BUY_BTN,
  CheckScreen,
  FinderScreen,
  InventoryScreen,
  LeadsDiscordScreen,
  ProfitScreen,
  Q4Screen,
  RetailerScreen,
} from '../../screens/IcScreens';
import { ScreenCard } from './screens';
import { Headline, Offer, Scene, Station, markup } from './spec';

const fogOf = (t: Theme) => (t.name === 'light' ? t.bg : '#0a0a0a');
const cardBg = (t: Theme) => (t.name === 'light' ? 'rgba(255,255,255,0.82)' : 'rgba(20,20,20,0.88)');
const cardBorder = (t: Theme) => (t.name === 'light' ? '#e8dfcf' : C.borderHi);

// ── HOOK ───────────────────────────────────────────────────────────────────
const FLOOR = [
  <RetailerScreen i={0} />,
  <ProfitScreen />,
  <RetailerScreen i={1} />,
  <InventoryScreen />,
  <RetailerScreen i={2} />,
  <CheckScreen />,
  <FinderScreen />,
  <LeadsDiscordScreen />,
];
export const HookScene: React.FC<{ theme: Theme; lines: string[]; tallLines?: string[]; backdrop?: 'floor' | 'crossout' | 'none' }> = ({ theme, lines, tallLines, backdrop = 'floor' }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const W = 520;
  const pitch = W + 50;
  const shift = (f * 5) % (pitch * FLOOR.length);
  const rise = P.out4(prog(f, 0, 30));
  const tl = tallLines ?? lines;
  return (
    <AbsoluteFill>
      {backdrop === 'floor' && (
        <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: '50% 0%' }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: wide ? 540 : 1060,
              width: 1920,
              height: 900,
              transform: `rotateX(58deg) translateY(${(1 - rise) * 300}px)`,
              transformOrigin: '50% 0%',
            }}
          >
            {[0, 1].map((row) =>
              [...FLOOR, ...FLOOR].map((el, i) => (
                <div key={`${row}-${i}`} style={{ position: 'absolute', top: row * 400, left: i * pitch - shift - row * 260 - 200 }}>
                  <Browser width={W} url="theinnercirclefba.com" chrome={i % 2 ? 'dark' : 'light'}>
                    {el}
                  </Browser>
                </div>
              )),
            )}
          </div>
          <AbsoluteFill style={{ background: wide ? `linear-gradient(180deg, ${fogOf(theme)} 44%, transparent 64%)` : `linear-gradient(180deg, ${fogOf(theme)} 54%, transparent 66%)` }} />
        </AbsoluteFill>
      )}
      {backdrop === 'crossout' && <ChartWall theme={theme} drift={f} />}
      <AbsoluteFill style={{ top: wide ? 210 : 470, bottom: 'auto' }}>
        <BlurText theme={theme} lines={wide ? lines : tl} delay={3} stagger={7} accentPause={6} size={wide ? 124 : 136} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// a blurred wall of price-history charts drifting left (hook backdrop for "Keepa fatigue")
const chartPts = (seed: number, w: number, h: number) =>
  Array.from({ length: 14 }, (_, k) => `${(k / 13) * w},${h * 0.55 + Math.sin(k * 1.1 + seed * 2.3) * h * 0.3 + Math.cos(k * 0.6 + seed) * h * 0.12}`).join(' ');
export const ChartTile: React.FC<{ seed: number; w: number; theme: Theme; dead?: number; reason?: string }> = ({ seed, w, theme, dead = 0, reason }) => {
  const h = w * 0.62;
  return (
    <div style={{ width: w, height: h, borderRadius: 18, background: cardBg(theme), border: `2px solid ${dead > 0.5 ? `${C.red}66` : cardBorder(theme)}`, position: 'relative', overflow: 'hidden', fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: 16, top: 12, fontSize: w * 0.06, fontWeight: 700, color: theme.textSoft }}>Price history · 90d</div>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, filter: `grayscale(${dead})`, opacity: 1 - dead * 0.55 }}>
        <polyline points={chartPts(seed, w - 24, h - 40)} transform="translate(12,30)" fill="none" stroke={C.blue} strokeWidth={3} />
        <polyline points={chartPts(seed + 7, w - 24, h - 40)} transform="translate(12,36)" fill="none" stroke={C.amber} strokeWidth={2} opacity={0.7} />
      </svg>
      {dead > 0 && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: dead }}>
          <div style={{ fontSize: w * 0.3, fontWeight: 900, color: C.red, lineHeight: 1, transform: `scale(${lerp(1.6, 1, dead)})` }}>✕</div>
          {reason && <div style={{ marginTop: 6, fontSize: w * 0.075, fontWeight: 800, color: C.red, background: theme.name === 'light' ? '#fff' : '#140808', padding: '3px 12px', borderRadius: 99 }}>{reason}</div>}
        </div>
      )}
    </div>
  );
};
const ChartWall: React.FC<{ theme: Theme; drift: number }> = ({ theme, drift }) => {
  const { wide, width, height } = useFormat();
  const w = 300;
  const cols = Math.ceil(width / (w + 24)) + 3;
  const rows = Math.ceil(height / (w * 0.62 + 24)) + 1;
  return (
    <AbsoluteFill style={{ opacity: theme.name === 'light' ? 0.5 : 0.4, filter: 'blur(3px)' }}>
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * (w + 24) - ((drift * (2 + (r % 2))) % (w + 24)) - (r % 2) * 150, top: r * (w * 0.62 + 24) + (wide ? 380 : 900) }}>
            <ChartTile seed={r * 7 + c} w={w} theme={theme} />
          </div>
        )),
      )}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${fogOf(theme)} ${wide ? 40 : 50}%, transparent ${wide ? 70 : 72}%)` }} />
    </AbsoluteFill>
  );
};

// ── CROSSOUT (grid of charts, one by one crossed out) ──────────────────────
export const CrossoutScene: React.FC<{ theme: Theme; headline: Headline; reasons: string[]; frames: number }> = ({ theme, headline, reasons, frames }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const cols = wide ? 4 : 3;
  const n = wide ? 12 : 12;
  const w = wide ? 340 : 296;
  const push = lerp(1, 1.05, prog(f, 0, frames));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: wide ? 330 : 720, display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap: 24 }}>
            {Array.from({ length: n }, (_, i) => {
              const inP = P.out4(prog(f, -10 + i * 1.5, 4 + i * 1.5)); // mid-flight at the cut
              const at = 26 + i * 4.5;
              const dead = P.out4(prog(f, at, at + 8));
              return (
                <div key={i} style={{ opacity: inP, transform: `translateY(${(1 - inP) * 50}px)` }}>
                  <ChartTile seed={i * 3 + 1} w={w} theme={theme} dead={dead} reason={reasons[i % reasons.length]} />
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: wide ? 110 : 360, bottom: 'auto' }}>
        <BlurText theme={theme} lines={markup(headline, !wide)} delay={-6} stagger={6} accentPause={6} size={wide ? 92 : 100} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── STRIP (coverflow + camera glide) ───────────────────────────────────────
const GLIDE = 24;
const flowGeo = (wide: boolean) => {
  const SW = wide ? 1420 : 990;
  return { SW, SH: ((800 + 46) * SW) / SCREEN_W, GAP: wide ? 1780 : 1180, CY: wide ? 770 : 1120, CX: wide ? 960 : 540 };
};
export const stationTimes = (stations: Station[]) => {
  const out: { arrive: number; hold: number }[] = [];
  let t = 0;
  stations.forEach((s, i) => {
    const hold = i === stations.length - 1 ? 999 : t + (s.hold ?? 50);
    out.push({ arrive: t, hold });
    t = hold + GLIDE;
  });
  return out;
};
export const StripScene: React.FC<{ theme: Theme; stations: Station[]; eyebrow?: string }> = ({ theme, stations, eyebrow }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const { SW, SH, GAP, CY, CX } = flowGeo(wide);
  const ST = stationTimes(stations);
  let cam = 0;
  for (let i = 1; i < ST.length; i++) cam += nudge(prog(f, ST[i - 1].hold, ST[i].arrive));
  let pushS = 1;
  stations.forEach((s, i) => {
    if (!s.push) return;
    const z = P.out4(prog(f, ST[i].arrive + s.push.from, ST[i].arrive + s.push.to)) * (1 - P.in3(prog(f, ST[i].hold - 8, ST[i].hold + 8)));
    pushS *= 1 + (s.push.scale - 1) * z;
  });
  const buyIdx = stations.findIndex((s) => s.cursorBuy);
  const CLICK = buyIdx >= 0 ? ST[buyIdx].arrive + stations[buyIdx].cursorBuy!.at : -1;
  const bought = CLICK >= 0 && f >= CLICK;
  const sc = SW / SCREEN_W;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ perspective: 2600, transform: `scale(${pushS})`, transformOrigin: wide ? `${960 + 240}px 820px` : `${CX + 120}px ${CY + 60}px` }}>
        {stations.map((s, i) => {
          const off = i - cam;
          if (Math.abs(off) > 1.6) return null;
          const x = CX + off * GAP - SW / 2;
          const ang = Math.max(-1, Math.min(1, off)) * -32;
          const z = -Math.abs(off) * 420;
          const live = { live: true, t0: s.screen === 'check' ? ST[i].arrive - 6 : ST[i].arrive + 4, bought: s.screen === 'leadDetail' ? bought : false };
          const hl = s.highlight ? P.out4(prog(f, ST[i].arrive + (s.highlight.at ?? 14), ST[i].arrive + (s.highlight.at ?? 14) + 12)) : 0;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: CY - SH / 2, transform: `translateZ(${z}px) rotateY(${ang}deg)`, opacity: 1 - Math.max(0, Math.abs(off) - 0.9) * 1.4 }}>
              <ScreenCard id={s.screen} width={SW} live={live} />
              {s.highlight && (
                <div
                  style={{
                    position: 'absolute',
                    left: s.highlight.x * sc,
                    top: (46 + s.highlight.y) * sc,
                    width: s.highlight.w * sc,
                    height: s.highlight.h * sc,
                    borderRadius: 16,
                    border: `5px solid ${C.gold}`,
                    boxShadow: `0 0 40px ${C.gold}88`,
                    opacity: hl,
                    transform: `scale(${lerp(1.25, 1, hl)})`,
                  }}
                />
              )}
              {s.cursorBuy && <ClickRipple at={CLICK} x={BUY_BTN.x * sc} y={(46 + BUY_BTN.y) * sc} />}
            </div>
          );
        })}
      </AbsoluteFill>
      {buyIdx >= 0 && (
        <Cursor
          path={[
            { f: ST[buyIdx].arrive - 2, x: wide ? 1180 : 760, y: wide ? 1250 : 2080 },
            { f: ST[buyIdx].arrive + 18, x: CX - SW / 2 + BUY_BTN.x * sc, y: CY - SH / 2 + (46 + BUY_BTN.y) * sc },
            { f: ST[buyIdx].arrive + 62, x: CX - SW / 2 + BUY_BTN.x * sc, y: CY - SH / 2 + (46 + BUY_BTN.y) * sc },
          ]}
          clicks={[CLICK]}
          dark={theme.name === 'light'}
        />
      )}
      <AbsoluteFill style={{ top: wide ? 70 : 330, bottom: 'auto' }}>
        {eyebrow && (
          <div style={{ textAlign: 'center', fontFamily: FONT, fontSize: wide ? 22 : 26, fontWeight: 700, letterSpacing: 6, color: theme.accent, marginBottom: 14, opacity: P.out4(prog(f, 0, 12)) }}>{eyebrow}</div>
        )}
        <HeadlineChain theme={theme} size={wide ? 78 : 88} beats={stations.map((s, i) => ({ at: i === 0 ? 2 : ST[i].arrive - 18, lines: markup(s.headline, !wide) }))} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── HERO (one big screen: push, highlights, toast, headline beats) ─────────
export const HeroScene: React.FC<{ theme: Theme; scene: Extract<Scene, { kind: 'hero' }> }> = ({ theme, scene }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const { SW, SH, CY, CX } = flowGeo(wide);
  const sc = SW / SCREEN_W;
  const p = scene.push;
  const z = p ? P.out4(prog(f, p.from, p.to)) : 0;
  const s = 1 + ((p?.scale ?? 1) - 1) * z;
  const focus = p?.focus ?? [640, 400];
  const ox = CX - SW / 2 + focus[0] * sc;
  const oy = CY - SH / 2 + (46 + focus[1]) * sc;
  const rise = P.out4(prog(f, 0, 18));
  const toastIn = scene.toast ? P.out4(prog(f, scene.toast.at, scene.toast.at + 10)) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ perspective: 2600, transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px` }}>
        <div style={{ position: 'absolute', left: CX - SW / 2, top: CY - SH / 2, transform: `rotateX(${(1 - rise) * 12}deg) translateY(${(1 - rise) * 80}px)` }}>
          <ScreenCard id={scene.screen} width={SW} />
          {(scene.highlights ?? []).map((h, i) => {
            const k = P.out4(prog(f, h.at, h.at + 12)) * (h.until ? 1 - prog(f, h.until, h.until + 8) : 1);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: h.x * sc,
                  top: (46 + h.y) * sc,
                  width: h.w * sc,
                  height: h.h * sc,
                  borderRadius: 14,
                  border: `5px solid ${C.gold}`,
                  boxShadow: `0 0 40px ${C.gold}88`,
                  opacity: k,
                  transform: `scale(${lerp(1.15, 1, k)})`,
                }}
              />
            );
          })}
          {scene.toast && (
            <div
              style={{
                position: 'absolute',
                right: 30 * sc,
                top: (46 + 60) * sc,
                width: 520 * sc,
                padding: 22 * sc,
                borderRadius: 18 * sc,
                background: '#1e1f22',
                border: `${2 * sc}px solid ${C.gold}`,
                boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 50px ${C.gold}44`,
                fontFamily: FONT,
                opacity: toastIn,
                transform: `translateX(${(1 - toastIn) * 120 * sc}px)`,
                display: 'flex',
                gap: 16 * sc,
                alignItems: 'center',
              }}
            >
              <Img src={staticFile('logo.png')} style={{ width: 52 * sc, height: 52 * sc }} />
              <div>
                <div style={{ fontSize: 20 * sc, fontWeight: 800, color: C.gold }}>{scene.toast.title}</div>
                <div style={{ fontSize: 18 * sc, color: '#dbdee1', marginTop: 4 * sc }}>{scene.toast.body}</div>
              </div>
            </div>
          )}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: wide ? 70 : 330, bottom: 'auto' }}>
        {scene.eyebrow && (
          <div style={{ textAlign: 'center', fontFamily: FONT, fontSize: wide ? 22 : 26, fontWeight: 700, letterSpacing: 6, color: theme.accent, marginBottom: 14, opacity: P.out4(prog(f, 0, 12)) }}>{scene.eyebrow}</div>
        )}
        <HeadlineChain theme={theme} size={wide ? 78 : 88} beats={scene.beats.map((b) => ({ at: b.at, lines: markup(b.headline, !wide) }))} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── FEE PEEL (a sale, fees peel off one by one, true profit lands) ─────────
const gbp = (p: number) => '£' + (p / 100).toFixed(2);
export const FeePeelScene: React.FC<{ theme: Theme; scene: Extract<Scene, { kind: 'feePeel' }> }> = ({ theme, scene }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const all = [...scene.lines, { label: 'Your buy cost', pence: scene.buy }];
  const profit = scene.sale - all.reduce((a, l) => a + l.pence, 0);
  const roi = (profit * 100) / scene.buy; // integer maths: 46000/800 = 57.5 exactly
  const T0 = 26; // first deduction
  const STEP = scene.step ?? 13;
  const doneAt = T0 + all.length * STEP;
  // running total counts down as each line lands
  let running = scene.sale;
  all.forEach((l, i) => {
    running -= l.pence * P.out4(prog(f, T0 + i * STEP, T0 + i * STEP + 10));
  });
  const final = P.out4(prog(f, doneAt + 6, doneAt + 18));
  const R = 100;
  const circ = 2 * Math.PI * R;
  const ringK = P.out4(prog(f, doneAt + 8, doneAt + 40));
  const ring = (roi / 100) * ringK;
  const roiLabel = ringK > 0.999 ? Math.round(roi) : Math.round(ring * 100);
  const W = wide ? 900 : 940;
  const saleIn = P.out4(prog(f, -8, 10)); // already mid-flight at the cut
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text }}>
      <div style={{ position: 'absolute', top: wide ? 90 : 330, left: wide ? 140 : 0, right: wide ? undefined : 0, width: wide ? 760 : undefined }}>
        {scene.eyebrow && <div style={{ fontSize: wide ? 22 : 26, fontWeight: 700, letterSpacing: 6, color: theme.accent, marginBottom: 14, textAlign: wide ? 'left' : 'center', opacity: P.out4(prog(f, 0, 12)) }}>{scene.eyebrow}</div>}
        <BlurText theme={theme} lines={markup(scene.headline, !wide)} delay={-6} stagger={6} accentPause={4} size={wide ? 92 : 96} align={wide ? 'left' : 'center'} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: wide ? 900 : (1080 - W) / 2,
          top: wide ? 120 : 640,
          width: W,
          background: cardBg(theme),
          border: `2px solid ${cardBorder(theme)}`,
          borderRadius: 34,
          padding: '34px 40px',
          boxShadow: '0 30px 80px rgba(0,0,0,0.25)',
          opacity: saleIn,
          transform: `translateY(${(1 - saleIn) * 60}px)`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 36, fontWeight: 700, color: theme.textSoft }}>{f < T0 ? 'Sale price' : `Left from ${gbp(scene.sale)}`}</span>
          <span style={{ fontSize: 92, fontWeight: 900, letterSpacing: -3, fontVariantNumeric: 'tabular-nums' }}>{gbp(Math.round(running))}</span>
        </div>
        {all.map((l, i) => {
          const at = T0 + i * STEP;
          const k = P.out4(prog(f, at, at + 9));
          return (
            <div
              key={l.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 36,
                padding: '14px 0',
                borderTop: `2px solid ${cardBorder(theme)}`,
                opacity: k,
                transform: `translateX(${(1 - k) * 80}px)`,
              }}
            >
              <span style={{ color: theme.textSoft, fontWeight: 500 }}>
                {l.label}
                {'note' in l && l.note ? <div style={{ fontSize: 24, fontWeight: 500, opacity: 0.8, marginTop: 2 }}>{l.note}</div> : null}
              </span>
              <span style={{ color: i === all.length - 1 ? theme.text : C.red, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>−{gbp(l.pence)}</span>
            </div>
          );
        })}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, opacity: final, transform: `translateY(${(1 - final) * 30}px)` }}>
          <div>
            <div style={{ fontSize: 32, fontWeight: 700, color: theme.textSoft }}>True profit</div>
            <div style={{ fontSize: 120, fontWeight: 900, color: C.green, letterSpacing: -4, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{gbp(profit)}</div>
          </div>
          <div style={{ position: 'relative', width: 230, height: 230 }}>
            <svg width={230} height={230} style={{ transform: 'rotate(-90deg)' }}>
              <circle cx={115} cy={115} r={R} fill="none" stroke={cardBorder(theme)} strokeWidth={20} />
              <circle cx={115} cy={115} r={R} fill="none" stroke={C.green} strokeWidth={20} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - Math.min(1, ring))} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 58, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{roiLabel}%</span>
              <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: 3, color: theme.textSoft }}>ROI</span>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 18, fontSize: 22, fontWeight: 600, color: theme.textSoft, opacity: final }}>{scene.footnote}</div>
      </div>
    </AbsoluteFill>
  );
};

// ── MORPH (spreadsheet dissolves into the IC tools) ────────────────────────
export const MorphScene: React.FC<{ theme: Theme; scene: Extract<Scene, { kind: 'morph' }> }> = ({ theme, scene }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const SW = wide ? 1240 : 960;
  const SH = ((800 + 46) * SW) / SCREEN_W;
  const CX = wide ? 960 : 540;
  const CY = wide ? 690 : 1060;
  const D0 = scene.beats[1]?.at ?? 40; // dissolve starts with the 2nd beat
  const wipe = P.out4(prog(f, D0, D0 + 34)); // diagonal dissolve sweep
  const second = P.out4(prog(f, D0 + 40, D0 + 58));
  const rise = P.out4(prog(f, 0, 18));
  const jitter = f < D0 ? Math.sin(f * 1.7) * 1.5 : 0; // the messy sheet won't sit still
  const maskStop = lerp(-20, 120, wipe);
  const mask = `linear-gradient(115deg, transparent ${maskStop - 20}%, black ${maskStop}%)`;
  const second2 = scene.to[1];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ perspective: 2400 }}>
        {/* target (revealed under the dissolve) */}
        <div style={{ position: 'absolute', left: CX - SW / 2, top: CY - SH / 2, transform: `translateX(${second2 ? -second * (wide ? 260 : 0) : 0}px) translateY(${second2 && !wide ? -second * 120 : 0}px) scale(${1 - second * 0.12})`, opacity: wipe > 0 ? 1 : 0 }}>
          <ScreenCard id={scene.to[0]} width={SW} />
        </div>
        {second2 && (
          <div style={{ position: 'absolute', left: CX - SW / 2, top: CY - SH / 2, transform: `translateX(${wide ? 300 + (1 - second) * 400 : 0}px) translateY(${wide ? 60 : 300 + (1 - second) * 300}px) rotateY(${wide ? -14 : 0}deg) scale(0.86)`, opacity: second }}>
            <ScreenCard id={second2} width={SW} />
          </div>
        )}
        {/* the spreadsheet, dissolving away on a diagonal sweep with blur */}
        {wipe < 1 && (
          <div
            style={{
              position: 'absolute',
              left: CX - SW / 2 + jitter,
              top: CY - SH / 2,
              transform: `rotateX(${(1 - rise) * 14}deg) translateY(${(1 - rise) * 80}px) scale(${1 + wipe * 0.06})`,
              WebkitMaskImage: mask,
              maskImage: mask,
              filter: wipe > 0.02 ? `blur(${wipe * 12}px)` : undefined,
            }}
          >
            <ScreenCard id={scene.from} width={SW} />
          </div>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ top: wide ? 70 : 330, bottom: 'auto' }}>
        <HeadlineChain theme={theme} size={wide ? 78 : 88} beats={scene.beats.map((b) => ({ at: b.at, lines: markup(b.headline, !wide) }))} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── CAROUSEL ───────────────────────────────────────────────────────────────
export const CarouselScene: React.FC<{ theme: Theme; scene: Extract<Scene, { kind: 'carousel' }> }> = ({ theme, scene }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const CW = wide ? 720 : 600;
  const RX = wide ? 960 : 540;
  const RY = wide ? 700 : 1200;
  const CH = ((800 + 46) * CW) / SCREEN_W;
  const rot = -f * 1.6 - 30;
  const push = lerp(1, 1.05, prog(f, 0, 112));
  const names = P.out4(prog(f, 30, 50));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${RX}px ${RY - 60}px` }}>
        <div style={{ position: 'absolute', left: RX - CW / 2, top: RY - CH / 2 }}>
          <Carousel3D items={scene.screens.map((id, i) => <ScreenCard key={i} id={id} width={CW} />)} cardW={CW} cardH={CH} rotation={rot} fog={fogOf(theme)} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: wide ? 90 : 330, bottom: 'auto', padding: wide ? 0 : '0 70px' }}>
        <BlurText theme={theme} lines={markup(scene.headline, !wide)} delay={4} stagger={6} accentPause={4} size={wide ? 96 : 110} />
        {scene.subline && (
          <div style={{ textAlign: 'center', fontFamily: FONT, fontSize: wide ? 24 : 32, lineHeight: 1.5, fontWeight: 600, color: theme.textSoft, marginTop: 20, opacity: names, filter: names < 0.99 ? `blur(${(1 - names) * 8}px)` : undefined }}>
            {scene.subline}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── OFFER ──────────────────────────────────────────────────────────────────
const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));
export const OfferScene: React.FC<{ theme: Theme; offer: Offer }> = ({ theme, offer }) => {
  const f = useCurrentFrame();
  const price = lerp(num(offer.was), num(offer.price), P.out4(prog(f, 24, 50)));
  const strike = P.out4(prog(f, 50, 60));
  const sub = P.out4(prog(f, 56, 70));
  const cta = P.out4(prog(f, 40, 54));
  const push = lerp(1, 1.04, prog(f, 0, 150));
  const turn = lerp(-34, -22, P.out4(prog(f, 0, 150)));
  const CLICK_AT = 72;
  const ctaX = 520;
  const ctaY = 820;
  const sweep = ((f - CLICK_AT) % 40) / 40;
  const { wide } = useFormat();
  const sym = offer.price.replace(/[\d.,\s]/g, '') || '£';
  if (!wide) {
    const tY = 1080;
    return (
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <AbsoluteFill style={{ perspective: 2200 }}>
          <div style={{ position: 'absolute', left: 90, top: 1290, transform: `rotateX(${lerp(26, 14, P.out4(prog(f, 0, 150)))}deg)`, transformOrigin: '50% 0%' }}>
            <Browser width={900} url={offer.url}>
              <Q4Screen />
            </Browser>
          </div>
        </AbsoluteFill>
        <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, color: theme.text }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <Img src={staticFile('logo.png')} style={{ width: 84, height: 84 }} />
            <span style={{ fontSize: 36, fontWeight: 800 }}>The Inner Circle FBA</span>
          </div>
          <div style={{ marginTop: 60, fontSize: 30, fontWeight: 700, letterSpacing: 7, color: theme.accent }}>{offer.label}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 10, marginTop: 4 }}>
            <span style={{ fontSize: 200, fontWeight: 800, letterSpacing: -7, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{sym}{price.toFixed(2)}</span>
            <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 90, background: theme.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>/mo</span>
          </div>
          <div style={{ fontSize: 34, fontWeight: 600, color: theme.textSoft, marginTop: 14, opacity: sub, lineHeight: 1.4 }}>
            <span style={{ position: 'relative' }}>
              {offer.was}
              <span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />
            </span>{' '}
            public price
            <br />
            new members until {offer.until}
          </div>
        </div>
        <div style={{ position: 'absolute', top: tY - 52, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT }}>
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              background: GOLD_GRADIENT,
              color: C.bg,
              fontWeight: 900,
              fontSize: 48,
              padding: '28px 60px',
              borderRadius: 22,
              opacity: cta,
              transform: `translateY(${(1 - cta) * 30}px) scale(${f >= CLICK_AT && f < CLICK_AT + 4 ? 0.95 : 1})`,
              boxShadow: `0 20px 60px ${C.gold}55`,
            }}
          >
            {offer.cta}
            {f >= CLICK_AT && (
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${lerp(-40, 140, sweep)}%`, width: '30%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.7), transparent)', transform: 'skewX(-20deg)' }} />
            )}
          </div>
          <div style={{ fontSize: 32, fontWeight: 600, color: theme.textSoft, marginTop: 20, opacity: cta }}>{offer.url}</div>
        </div>
        <ClickRipple at={CLICK_AT} x={560} y={tY} />
        <Cursor
          path={[
            { f: 50, x: 700, y: 2080 },
            { f: 70, x: 640, y: tY + 10 },
            { f: 200, x: 640, y: tY + 10 },
          ]}
          clicks={[CLICK_AT]}
          dark={theme.name === 'light'}
        />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${push})` }}>
      <AbsoluteFill style={{ perspective: 2200 }}>
        <div style={{ position: 'absolute', left: 1060, top: 170, transform: `rotateY(${turn}deg)`, transformOrigin: '0% 50%' }}>
          <Browser width={1150} url={offer.url}>
            <Q4Screen />
          </Browser>
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 150, top: 150, fontFamily: FONT, color: theme.text }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Img src={staticFile('logo.png')} style={{ width: 76, height: 76 }} />
          <span style={{ fontSize: 30, fontWeight: 800 }}>The Inner Circle FBA</span>
        </div>
        <div style={{ marginTop: 54, fontSize: 24, fontWeight: 700, letterSpacing: 6, color: theme.accent }}>{offer.label}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 6 }}>
          <span style={{ fontSize: 210, fontWeight: 800, letterSpacing: -7, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{sym}{price.toFixed(2)}</span>
          <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 92, background: theme.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>/mo</span>
        </div>
        <div style={{ fontSize: 32, fontWeight: 600, color: theme.textSoft, marginTop: 10, opacity: sub }}>
          <span style={{ position: 'relative' }}>
            {offer.was}
            <span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />
          </span>{' '}
          public price · new members until {offer.until}
        </div>
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            display: 'inline-block',
            marginTop: 48,
            background: GOLD_GRADIENT,
            color: C.bg,
            fontWeight: 900,
            fontSize: 44,
            padding: '26px 54px',
            borderRadius: 20,
            opacity: cta,
            transform: `translateY(${(1 - cta) * 30}px) scale(${f >= CLICK_AT && f < CLICK_AT + 4 ? 0.95 : 1})`,
            boxShadow: `0 20px 60px ${C.gold}55`,
          }}
        >
          {offer.cta}
          {f >= CLICK_AT && (
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${lerp(-40, 140, sweep)}%`, width: '30%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.7), transparent)', transform: 'skewX(-20deg)' }} />
          )}
        </div>
        <div style={{ fontSize: 28, fontWeight: 600, color: theme.textSoft, marginTop: 22, opacity: cta }}>{offer.url}</div>
      </div>
      <ClickRipple at={CLICK_AT} x={ctaX} y={ctaY} />
      <Cursor
        path={[
          { f: 50, x: 640, y: 1250 },
          { f: 70, x: ctaX, y: ctaY },
          { f: 200, x: ctaX, y: ctaY },
        ]}
        clicks={[CLICK_AT]}
        dark={theme.name === 'light'}
      />
    </AbsoluteFill>
  );
};
