// Ad #1 v2 — Q4 daily verified leads → Tools Suite Q4 offer, on the upgraded kit.
// 1920x1080 master. Light (reference-reel airy) and dark (IC black/gold) themes.
//
// Vector ledger (the film's current = LEFT; reserved vectors spent on meaning):
//   f66   Hook  → Flow    zoom-through (push, everything grows)  "go deeper"
//   f338  Flow  → Tools   zoom-through, IGNITED by the Buy click (same frame)
//   f450  Tools → Offer   rack-focus blur cut (the one visible flourish)
// Inside Flow the camera glides LEFT across a coverflow strip of screens on the
// nudge curve; headlines hand off with waterfall cuts (also leftward).
// Every on-screen claim is listed in README.md ("On-screen claims").
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { THEMES, ThemeName, Theme, FONT, SERIF, C, GOLD_GRADIENT } from '../kit/tokens';
import { P, lerp, nudge, prog } from '../kit/motion';
import { AiryBackground } from '../kit/AiryBackground';
import { BlurText } from '../kit/BlurText';
import { HeadlineChain } from '../kit/HeadlineChain';
import { Carousel3D } from '../kit/Carousel3D';
import { Shot } from '../kit/Shot';
import { Cursor, ClickRipple } from '../kit/Cursor';
import { AudioSlot, Cue } from '../kit/AudioSlot';
import { useFormat } from '../kit/useFormat';
import { Browser, SCREEN_W } from '../screens/Browser';
import {
  BUY_BTN,
  CheckScreen,
  FinderScreen,
  InventoryScreen,
  LeadDetailScreen,
  LeadsDiscordScreen,
  ProfitScreen,
  Q4Screen,
  RetailerScreen,
  UngateScreen,
} from '../screens/IcScreens';

export const V2 = {
  hook: [0, 66],
  flow: [66, 338],
  tools: [338, 450],
  offer: [450, 600],
} as const;
export const V2_DURATION = 600;

// Flow-local timings
const ST = [
  { arrive: 0, hold: 50 }, // retailer
  { arrive: 74, hold: 124 }, // live check
  { arrive: 148, hold: 214 }, // profit
  { arrive: 238, hold: 999 }, // lead + buy
];
const CLICK = 262; // Buy click (flow-local) — ignites the cut to Tools

export const V2_CUES: Cue[] = [
  { frame: 0, kind: 'music', label: 'Track starts on a hit' },
  { frame: 0, kind: 'sfx', label: 'Soft riser under hook words' },
  { frame: 60, kind: 'sfx', label: 'WHOOSH — zoom-through into retailer' },
  { frame: 66 + 16, kind: 'sfx', label: 'Highlight ping on retailer price' },
  { frame: 66 + 50, kind: 'sfx', label: 'Whoosh — glide to live check' },
  { frame: 66 + 80, kind: 'sfx', label: 'Tick ×5 as checks go green (every 7f)' },
  { frame: 66 + 124, kind: 'sfx', label: 'Whoosh — glide to profit' },
  { frame: 66 + 192, kind: 'sfx', label: 'Coin tick as profit lands' },
  { frame: 66 + 214, kind: 'sfx', label: 'Whoosh — glide to lead' },
  { frame: 66 + CLICK, kind: 'sfx', label: 'CLICK on Buy (+ success chime) — key SFX' },
  { frame: 332, kind: 'sfx', label: 'WHOOSH — zoom-through into tools carousel' },
  { frame: 445, kind: 'sfx', label: 'Riser into the offer (rack focus)' },
  { frame: 450 + 30, kind: 'sfx', label: 'Price tick-down £69.99 → £49.99' },
  { frame: 450 + 72, kind: 'sfx', label: 'CLICK on CTA' },
  { frame: 450, kind: 'music', label: 'Music hit / drop on the offer' },
  { frame: 600, kind: 'music', label: 'End' },
];

const fogOf = (t: Theme) => (t.name === 'light' ? t.bg : '#0a0a0a');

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
const Hook: React.FC<{ theme: Theme }> = ({ theme }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const W = 520;
  const pitch = W + 50;
  const shift = (f * 5) % (pitch * FLOOR.length);
  const rise = P.out4(prog(f, 0, 30));
  return (
    <AbsoluteFill>
      {/* 3D floor of screens drifting left (the film's current) */}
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
      <AbsoluteFill style={{ top: wide ? 210 : 470, bottom: 'auto' }}>
        <BlurText theme={theme} lines={wide ? ['Christmas stock', 'gets bought _now._'] : ['Christmas', 'stock gets', 'bought _now._']} delay={3} stagger={7} accentPause={6} size={wide ? 124 : 136} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── FLOW (coverflow strip + camera glide) ──────────────────────────────────
// Station geometry per format. Wide: big, runs off the bottom edge.
const flowGeo = (wide: boolean) => {
  const SW = wide ? 1420 : 990;
  return { SW, SH: ((800 + 46) * SW) / SCREEN_W, GAP: wide ? 1780 : 1180, CY: wide ? 770 : 1120, CX: wide ? 960 : 540 };
};

const Flow: React.FC<{ theme: Theme }> = ({ theme }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const { SW, SH, GAP, CY, CX } = flowGeo(wide);
  // camera x in "station units", nudge-curve glides between holds
  let cam = 0;
  for (let i = 1; i < ST.length; i++) cam += nudge(prog(f, ST[i - 1].hold, ST[i].arrive));
  // camera with intent: push into the profit result while it counts
  const zoomIn = P.out4(prog(f, 160, 196)) * (1 - P.in3(prog(f, 206, 222)));
  const pushS = 1 + 0.16 * zoomIn;
  const bought = f >= CLICK;
  const stations = [
    <Browser width={SW} url="northgate-home.example/fairy-lights" chrome="light"><RetailerScreen i={0} /></Browser>,
    <Browser width={SW} url="theinnercirclefba.com/leads/check"><CheckScreen live t0={ST[1].arrive - 6} /></Browser>,
    <Browser width={SW} url="theinnercirclefba.com/tools/profit"><ProfitScreen live t0={ST[2].arrive + 4} /></Browser>,
    <Browser width={SW} url="theinnercirclefba.com/leads"><LeadDetailScreen bought={bought} /></Browser>,
  ];
  const sc = SW / SCREEN_W;
  // retailer price highlight (screen coords ≈ price block)
  const hl = P.out4(prog(f, 14, 26));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ perspective: 2600, transform: `scale(${pushS})`, transformOrigin: wide ? `${960 + 240}px 820px` : `${CX + 120}px ${CY + 60}px` }}>
        {stations.map((el, i) => {
          const off = i - cam; // −1..1 around the current station
          if (Math.abs(off) > 1.6) return null;
          const x = CX + off * GAP - SW / 2;
          const ang = Math.max(-1, Math.min(1, off)) * -32;
          const z = -Math.abs(off) * 420;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: CY - SH / 2,
                transform: `translateZ(${z}px) rotateY(${ang}deg)`,
                opacity: 1 - Math.max(0, Math.abs(off) - 0.9) * 1.4,
              }}
            >
              {el}
              {i === 0 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 600 * sc,
                    top: (46 + 226) * sc,
                    width: 360 * sc,
                    height: 92 * sc,
                    borderRadius: 16,
                    border: `5px solid ${C.gold}`,
                    boxShadow: `0 0 40px ${C.gold}88`,
                    opacity: hl,
                    transform: `scale(${lerp(1.25, 1, hl)})`,
                  }}
                />
              )}
              {i === 3 && <ClickRipple at={CLICK} x={BUY_BTN.x * sc} y={(46 + BUY_BTN.y) * sc} />}
            </div>
          );
        })}
      </AbsoluteFill>
      {/* oversized cursor: enters from below, walks to Buy, clicks (ignites the cut) */}
      <Cursor
        path={[
          { f: 236, x: wide ? 1180 : 760, y: wide ? 1250 : 2080 },
          { f: 256, x: CX - SW / 2 + BUY_BTN.x * sc, y: CY - SH / 2 + (46 + BUY_BTN.y) * sc },
          { f: 300, x: CX - SW / 2 + BUY_BTN.x * sc, y: CY - SH / 2 + (46 + BUY_BTN.y) * sc },
        ]}
        clicks={[CLICK]}
        dark={theme.name === 'light'}
      />
      <AbsoluteFill style={{ top: wide ? 70 : 330, bottom: 'auto' }}>
        <div style={{ textAlign: 'center', fontFamily: FONT, fontSize: wide ? 22 : 26, fontWeight: 700, letterSpacing: 6, color: theme.accent, marginBottom: 14, opacity: P.out4(prog(f, 0, 12)) }}>
          DAILY VERIFIED LEADS · EXAMPLE LEAD
        </div>
        <HeadlineChain
          theme={theme}
          size={wide ? 78 : 88}
          beats={
            wide
              ? [
                  { at: 2, lines: ['Spotted at a _UK retailer._'] },
                  { at: 56, lines: ['Checked against _live Amazon._'] },
                  { at: 130, lines: ['Profit worked out _for you._'] },
                  { at: 220, lines: ['Then you _buy._'] },
                ]
              : [
                  { at: 2, lines: ['Spotted at a', '_UK retailer._'] },
                  { at: 56, lines: ['Checked against', '_live Amazon._'] },
                  { at: 130, lines: ['Profit worked', '_out for you._'] },
                  { at: 220, lines: ['Then you', '_buy._'] },
                ]
          }
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── TOOLS (carousel) ───────────────────────────────────────────────────────
const TOOL_CARDS = [
  ['theinnercirclefba.com/tools/inventory', <InventoryScreen />],
  ['theinnercirclefba.com/tools/ungate', <UngateScreen />],
  ['theinnercirclefba.com/tools/finder', <FinderScreen />],
  ['theinnercirclefba.com/tools/profit', <ProfitScreen />],
  ['theinnercirclefba.com/leads/check', <CheckScreen />],
  ['discord.com/channels/inner-circle', <LeadsDiscordScreen />],
  ['theinnercirclefba.com/leads', <LeadDetailScreen />],
  ['theinnercirclefba.com/tools/inventory', <InventoryScreen />],
  ['theinnercirclefba.com/tools/ungate', <UngateScreen />],
] as const;
const TOOL_NAMES = 'Profit Tracker · Inventory Tracker · Catalogue Scanner · Product Finder · Reverse ASIN Search · Brand Analyzer · Chrome Companion · UK Ungate Database';
const Tools: React.FC<{ theme: Theme }> = ({ theme }) => {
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
          <Carousel3D
            items={TOOL_CARDS.map(([url, el], i) => (
              <Browser key={i} width={CW} url={url}>
                {el}
              </Browser>
            ))}
            cardW={CW}
            cardH={CH}
            rotation={rot}
            fog={fogOf(theme)}
          />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: wide ? 90 : 330, bottom: 'auto', padding: wide ? 0 : '0 70px' }}>
        <BlurText theme={theme} lines={wide ? ['+ the full _tool suite._'] : ['+ the full', '_tool suite._']} delay={4} stagger={6} accentPause={4} size={wide ? 96 : 110} />
        <div
          style={{
            textAlign: 'center',
            fontFamily: FONT,
            fontSize: wide ? 24 : 32,
            lineHeight: 1.5,
            fontWeight: 600,
            color: theme.textSoft,
            marginTop: 20,
            opacity: names,
            filter: names < 0.99 ? `blur(${(1 - names) * 8}px)` : undefined,
          }}
        >
          {TOOL_NAMES}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── OFFER ──────────────────────────────────────────────────────────────────
const Offer: React.FC<{ theme: Theme }> = ({ theme }) => {
  const f = useCurrentFrame();
  const price = lerp(69.99, 49.99, P.out4(prog(f, 24, 50)));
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
  if (!wide) {
    // tall: stacked — logo, price, CTA, then the Q4 page tilted below, running off the bottom
    const tY = 1080;
    return (
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <AbsoluteFill style={{ perspective: 2200 }}>
          <div style={{ position: 'absolute', left: 90, top: 1290, transform: `rotateX(${lerp(26, 14, P.out4(prog(f, 0, 150)))}deg)`, transformOrigin: '50% 0%' }}>
            <Browser width={900} url="theinnercirclefba.com/q4">
              <Q4Screen />
            </Browser>
          </div>
        </AbsoluteFill>
        <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, color: theme.text }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <Img src={staticFile('logo.png')} style={{ width: 84, height: 84 }} />
            <span style={{ fontSize: 36, fontWeight: 800 }}>The Inner Circle FBA</span>
          </div>
          <div style={{ marginTop: 60, fontSize: 30, fontWeight: 700, letterSpacing: 7, color: theme.accent }}>Q4 FOUNDING PRICE</div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 10, marginTop: 4 }}>
            <span style={{ fontSize: 200, fontWeight: 800, letterSpacing: -7, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>£{price.toFixed(2)}</span>
            <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 90, background: theme.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>/mo</span>
          </div>
          <div style={{ fontSize: 34, fontWeight: 600, color: theme.textSoft, marginTop: 14, opacity: sub, lineHeight: 1.4 }}>
            <span style={{ position: 'relative' }}>
              £69.99
              <span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />
            </span>{' '}
            public price
            <br />
            new members until 31 Dec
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
            Lock in £49.99/mo →
            {f >= CLICK_AT && (
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${lerp(-40, 140, sweep)}%`, width: '30%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.7), transparent)', transform: 'skewX(-20deg)' }} />
            )}
          </div>
          <div style={{ fontSize: 32, fontWeight: 600, color: theme.textSoft, marginTop: 20, opacity: cta }}>theinnercirclefba.com/q4</div>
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
      {/* offer page tilted beside the text, running off the right edge */}
      <AbsoluteFill style={{ perspective: 2200 }}>
        <div style={{ position: 'absolute', left: 1060, top: 170, transform: `rotateY(${turn}deg)`, transformOrigin: '0% 50%' }}>
          <Browser width={1150} url="theinnercirclefba.com/q4">
            <Q4Screen />
          </Browser>
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 150, top: 150, fontFamily: FONT, color: theme.text }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Img src={staticFile('logo.png')} style={{ width: 76, height: 76 }} />
          <span style={{ fontSize: 30, fontWeight: 800 }}>The Inner Circle FBA</span>
        </div>
        <div style={{ marginTop: 54, fontSize: 24, fontWeight: 700, letterSpacing: 6, color: theme.accent }}>Q4 FOUNDING PRICE</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 6 }}>
          <span style={{ fontSize: 210, fontWeight: 800, letterSpacing: -7, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>£{price.toFixed(2)}</span>
          <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 92, background: theme.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>/mo</span>
        </div>
        <div style={{ fontSize: 32, fontWeight: 600, color: theme.textSoft, marginTop: 10, opacity: sub }}>
          <span style={{ position: 'relative' }}>
            £69.99
            <span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />
          </span>{' '}
          public price · new members until 31 Dec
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
          Lock in £49.99/mo →
          {f >= CLICK_AT && (
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${lerp(-40, 140, sweep)}%`, width: '30%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.7), transparent)', transform: 'skewX(-20deg)' }} />
          )}
        </div>
        <div style={{ fontSize: 28, fontWeight: 600, color: theme.textSoft, marginTop: 22, opacity: cta }}>theinnercirclefba.com/q4</div>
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

type Props = { theme?: ThemeName; blur?: boolean; blurSamples?: number; music?: string; showCues?: boolean };

export const Ad01Q4LeadsV2: React.FC<Props> = ({ theme: tn = 'light', blur = true, blurSamples = 6, music, showCues = false }) => {
  const theme = THEMES[tn];
  const body = (
    <AbsoluteFill>
      <AiryBackground theme={theme} />
      <Shot from={V2.hook[0]} to={V2.hook[1]} exit="zoom" name="Hook">
        <Hook theme={theme} />
      </Shot>
      <Shot from={V2.flow[0]} to={V2.flow[1]} enter="zoom" exit="zoom" name="Leads flow">
        <Flow theme={theme} />
      </Shot>
      <Shot from={V2.tools[0]} to={V2.tools[1]} enter="zoom" exit="rack" name="Tools">
        <Tools theme={theme} />
      </Shot>
      <Shot from={V2.offer[0]} to={V2.offer[1]} enter="rack" name="Offer">
        <Offer theme={theme} />
      </Shot>
    </AbsoluteFill>
  );
  return (
    <>
      {blur ? (
        <CameraMotionBlur samples={blurSamples} shutterAngle={180}>
          {body}
        </CameraMotionBlur>
      ) : (
        body
      )}
      <AudioSlot music={music} cues={V2_CUES} showCues={showCues} />
    </>
  );
};

