// Ad #1 — "Q4 daily verified leads" → Tools Suite Q4 founding offer.
// Master: 1920x1080 (played full-screen on a monitor and filmed).
// Variant: 1080x1920 (posted directly). Same file; layout branches on useFormat().
// Beats: hook → leads flow (retailer → live Amazon → profit → buy) → + tool suite → offer/CTA.
// Every on-screen claim is listed in README.md ("On-screen claims") for sign-off.
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import {
  C,
  FONT,
  GOLD_GRADIENT,
  AudioSlot,
  CardFlyIn,
  CardGrid,
  CTA,
  Cue,
  GlowBackground,
  KineticHeadline,
  LogoOutro,
  Sparkles,
  ease,
  useEnter,
  useExit,
  useFormat,
} from '../kit';
import { ProfitCalc } from '../ui/ProfitCalc';
import { AmazonCheck, LeadBuy, RetailerCard, TOOLS, ToolTile } from '../ui/LeadFlow';
import { LEAD } from '../ui/exampleDeal';

// Scene boundaries (30fps). Edit here to re-pace.
export const Q4 = {
  hook: [0, 90],
  flow: [90, 420],
  tools: [420, 505],
  offer: [505, 600],
} as const;
// Steps inside the flow, relative to flow start.
const STEPS = [
  { key: 'Retailer', at: 0, line: ['Spotted at a', '*UK retailer.*'] },
  { key: 'Amazon', at: 75, line: ['Checked against', '*live Amazon.*'] },
  { key: 'Profit', at: 165, line: ['Profit worked', '*out for you.*'] },
  { key: 'Buy', at: 265, line: ['Then you', '*buy.*'] },
] as const;
const FLOW_LEN = Q4.flow[1] - Q4.flow[0];
export const Q4_DURATION = 600;

export const Q4_CUES: Cue[] = [
  { frame: 0, kind: 'music', label: 'Track starts on a hit (festive-leaning but modern)' },
  { frame: 0, kind: 'sfx', label: 'Soft whoosh under "Christmas"' },
  { frame: 90, kind: 'sfx', label: 'Whoosh — retailer card in' },
  { frame: 165, kind: 'sfx', label: 'Scanner sweep — live Amazon check' },
  { frame: 184, kind: 'sfx', label: 'Tick ×4 as each check goes green (every 10f)' },
  { frame: 255, kind: 'sfx', label: 'Whoosh — profit card' },
  { frame: 333, kind: 'sfx', label: 'Coin tick as profit counter lands' },
  { frame: 355, kind: 'sfx', label: 'Whoosh — lead card' },
  { frame: 389, kind: 'sfx', label: 'CLICK + success chime on "Buy" — key SFX' },
  { frame: 420, kind: 'sfx', label: 'Fast tick-tick-tick as tool tiles pop' },
  { frame: 505, kind: 'music', label: 'Music hit — logo ring + price' },
  { frame: 600, kind: 'music', label: 'End' },
];

// ── HOOK ───────────────────────────────────────────────────────────────────
const Hook = () => {
  const { wide, safe } = useFormat();
  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: safe.side }}>
      <KineticHeadline
        eyebrow="Q4 · Amazon FBA"
        lines={wide ? ['Christmas stock', 'gets bought *now.*'] : ['Christmas', 'stock gets', 'bought *now.*']}
        size={wide ? 150 : 128}
        stagger={5}
        delay={2}
        exitAt={Q4.hook[1] - 10}
      />
    </AbsoluteFill>
  );
};

// ── LEADS FLOW ─────────────────────────────────────────────────────────────
const stepIndex = (f: number) => STEPS.reduce((acc, s, i) => (f >= s.at ? i : acc), 0);

const StepRail: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const f = useCurrentFrame();
  const cur = stepIndex(f);
  const p = useEnter(0, 'snap');
  return (
    <div style={{ display: 'flex', gap: compact ? 10 : 14, opacity: p, fontFamily: FONT, flexWrap: 'nowrap' }}>
      {STEPS.map((s, i) => {
        const done = i < cur;
        const active = i === cur;
        const lit = ease(f, [s.at, s.at + 10], [0, 1]);
        return (
          <React.Fragment key={s.key}>
            <div
              style={{
                fontSize: compact ? 24 : 28,
                fontWeight: 800,
                padding: compact ? '8px 14px' : '10px 20px',
                borderRadius: 999,
                whiteSpace: 'nowrap',
                color: active ? C.bg : done ? C.green : C.t3,
                background: active ? GOLD_GRADIENT : 'transparent',
                border: `2px solid ${active ? 'transparent' : done ? C.green : C.borderHi}`,
                transform: `scale(${active ? 1 + 0.06 * (1 - lit) : 1})`,
              }}
            >
              {done ? '✓ ' : ''}
              {s.key}
            </div>
            {i < STEPS.length - 1 && (
              <span style={{ alignSelf: 'center', color: i < cur ? C.green : C.t4, fontSize: compact ? 22 : 28, fontWeight: 800 }}>→</span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const StepHeadline: React.FC<{ size: number; align: 'left' | 'center' }> = ({ size, align }) => (
  <>
    {STEPS.map((s, i) => {
      const end = i < STEPS.length - 1 ? STEPS[i + 1].at : FLOW_LEN;
      return (
        <Sequence key={s.key} from={s.at} durationInFrames={end - s.at} layout="none">
          <div style={{ position: 'absolute', left: 0, right: 0 }}>
            <KineticHeadline lines={[...s.line]} size={size} align={align} stagger={4} exitAt={end - s.at - 8} />
          </div>
        </Sequence>
      );
    })}
  </>
);

const StepCards: React.FC<{ width: number }> = ({ width }) => {
  const span = (i: number) => (i < STEPS.length - 1 ? STEPS[i + 1].at : FLOW_LEN) - STEPS[i].at;
  const cards = [
    <RetailerCard width={width} delay={4} />,
    <AmazonCheck width={width} delay={4} />,
    <ProfitCalc width={width} delay={6} deal={LEAD} />,
    <LeadBuy width={width} delay={2} clickAt={32} />,
  ];
  return (
    <>
      {cards.map((card, i) => (
        <Sequence key={i} from={STEPS[i].at} durationInFrames={span(i)} layout="none">
          <CardFlyIn from={i === 0 ? 'up' : 'right'} distance={220} exitAt={span(i) - 8}>
            {card}
          </CardFlyIn>
        </Sequence>
      ))}
    </>
  );
};

const Flow = () => {
  const { wide, safe } = useFormat();
  const out = useExit(FLOW_LEN - 8, 8);
  const eyebrow = (
    <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 700, letterSpacing: 6, color: C.gold, marginBottom: 24 }}>
      DAILY VERIFIED LEADS
    </div>
  );
  if (wide) {
    return (
      <AbsoluteFill style={{ opacity: 1 - out }}>
        <div style={{ position: 'absolute', left: safe.side, top: 250, width: 760 }}>
          {eyebrow}
          <StepRail />
          <div style={{ position: 'relative', marginTop: 70 }}>
            <StepHeadline size={104} align="left" />
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            right: safe.side - 20,
            top: 0,
            bottom: 0,
            width: 860,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ transform: 'scale(1.1)' }}>
            <StepCards width={800} />
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: safe.top - 40, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {eyebrow}
        <StepRail compact />
        <div style={{ position: 'relative', width: '100%', marginTop: 50 }}>
          <StepHeadline size={96} align="center" />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center' }}>
        <StepCards width={940} />
      </div>
    </AbsoluteFill>
  );
};

// ── + TOOL SUITE ───────────────────────────────────────────────────────────
const Tools = () => {
  const { wide, safe } = useFormat();
  const len = Q4.tools[1] - Q4.tools[0];
  const out = useExit(len - 8, 8);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, alignItems: 'center', paddingTop: wide ? 120 : safe.top }}>
      <KineticHeadline lines={wide ? ['+ the full *tool suite*'] : ['+ the full', '*tool suite*']} size={wide ? 104 : 110} />
      <div style={{ marginTop: wide ? 70 : 90 }}>
        <CardGrid
          columns={wide ? 4 : 2}
          width={wide ? 1640 : 940}
          gap={wide ? 26 : 22}
          delay={8}
          stagger={2}
          order="linear"
          items={TOOLS.map(([icon, name]) => (
            <ToolTile key={name} icon={icon} name={name} />
          ))}
        />
      </div>
    </AbsoluteFill>
  );
};

// ── OFFER / CTA ────────────────────────────────────────────────────────────
const Price: React.FC<{ size: number }> = ({ size }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [14, 44], [69.99, 49.99], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const strike = ease(f, [44, 54], [0, 1]);
  const p = useEnter(8, 'snap');
  return (
    <div style={{ fontFamily: FONT, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ fontSize: size * 0.24, fontWeight: 700, letterSpacing: 5, color: C.gold }}>Q4 FOUNDING PRICE</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: size * 0.2, marginTop: 10 }}>
        <span
          style={{
            fontSize: size,
            fontWeight: 900,
            letterSpacing: -size * 0.03,
            fontVariantNumeric: 'tabular-nums',
            background: GOLD_GRADIENT,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          £{v.toFixed(2)}
        </span>
        <span style={{ fontSize: size * 0.32, fontWeight: 700, color: C.t2 }}>/mo</span>
      </div>
      <div style={{ fontSize: size * 0.26, color: C.t3, fontWeight: 600, marginTop: 6, opacity: strike }}>
        <span style={{ position: 'relative' }}>
          £69.99
          <span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />
        </span>{' '}
        public price
      </div>
      <div style={{ fontSize: size * 0.2, color: C.t2, fontWeight: 600, marginTop: 8, opacity: strike }}>
        Founding price for new members until 31 Dec
      </div>
    </div>
  );
};

const Offer = () => {
  const { wide, safe } = useFormat();
  if (wide) {
    return (
      <AbsoluteFill>
        <div style={{ position: 'absolute', left: safe.side - 140, top: 0, width: 900, height: 1080, transform: 'scale(0.82)' }}>
          <LogoOutro delay={0} />
        </div>
        <div style={{ position: 'absolute', left: 940, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Price size={190} />
          <div style={{ marginTop: 60, display: 'flex' }}>
            <CTA label="Lock in £49.99/mo →" sub="theinnercirclefba.com/q4" delay={30} size={50} />
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 80, height: 1100, transform: 'scale(0.78)' }}>
        <LogoOutro delay={0} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <Price size={150} />
        <div style={{ marginTop: 50 }}>
          <CTA label="Lock in £49.99/mo →" sub="theinnercirclefba.com/q4" delay={30} size={46} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

type Props = { music?: string; showCues?: boolean };

export const Ad01Q4Leads: React.FC<Props> = ({ music, showCues = false }) => {
  const seq = (s: readonly [number, number], el: React.ReactNode) => (
    <Sequence from={s[0]} durationInFrames={s[1] - s[0]}>
      {el}
    </Sequence>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <GlowBackground focus={[62, 45]} />
      <Sparkles count={50} opacity={0.55} />
      {seq(Q4.hook, <Hook />)}
      {seq(Q4.flow, <Flow />)}
      {seq(Q4.tools, <Tools />)}
      {seq(Q4.offer, <Offer />)}
      <AudioSlot music={music} cues={Q4_CUES} showCues={showCues} />
    </AbsoluteFill>
  );
};
