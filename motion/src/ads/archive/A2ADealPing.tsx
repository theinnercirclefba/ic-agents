// ARCHIVED (superseded 2026-10-12 by the Q4 leads ad) — "A2A deal ping". 20s vertical, 1080x1920 @ 30fps.
// Beats: hook → problem → product moment → proof-style moment → logo/CTA.
// All numbers come from ui/exampleDeal.ts and are labelled "Example" on screen.
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import {
  C,
  FONT,
  SAFE_BY_FORMAT,
  AudioSlot,
  CardFlyIn,
  CardGrid,
  CTA,
  Cue,
  GlowBackground,
  KineticHeadline,
  LockClock,
  LogoOutro,
  PhoneMockup,
  ease,
  useEnter,
  useExit,
} from '../../kit';
import { useCurrentFrame } from 'remotion';
import { DealPing } from '../../ui/DealPing';
import { DiscordAlert } from '../../ui/DiscordAlert';
import { ProfitCalc } from '../../ui/ProfitCalc';

// Scene boundaries in frames (30fps). Edit here to re-pace the whole ad.
export const AD01 = {
  hook: [0, 90],
  problem: [90, 180],
  ping: [180, 285],
  alert: [285, 390],
  proof: [390, 510],
  outro: [510, 600],
} as const;
export const A2A_DURATION = 600;

// Where sound should land. Add `file` (path in /public) to bake it in.
export const AD01_CUES: Cue[] = [
  { frame: 0, kind: 'music', label: 'Track starts on a hit — no fade-in' },
  { frame: 0, kind: 'sfx', label: 'Soft whoosh under first word' },
  { frame: 90, kind: 'sfx', label: 'Whoosh — scene change' },
  { frame: 104, kind: 'sfx', label: 'Low "nope" blips as tiles grey out (×4)' },
  { frame: 180, kind: 'sfx', label: 'Whoosh + phone rise' },
  { frame: 223, kind: 'sfx', label: 'NOTIFICATION PING — biggest SFX moment' },
  { frame: 285, kind: 'sfx', label: 'Swipe/whoosh into Discord card' },
  { frame: 390, kind: 'sfx', label: 'Whoosh' },
  { frame: 470, kind: 'sfx', label: 'Cash/coin tick as profit counter lands' },
  { frame: 510, kind: 'music', label: 'Music drop / hit on logo ring' },
  { frame: 600, kind: 'music', label: 'End — let track ring out or hard cut' },
];

const SAFE = SAFE_BY_FORMAT.tall; // vertical-only ad
const len = (s: readonly [number, number]) => s[1] - s[0];

const Top: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = SAFE.top + 20 }) => (
  <AbsoluteFill style={{ top, bottom: 'auto', paddingLeft: SAFE.side, paddingRight: SAFE.side }}>{children}</AbsoluteFill>
);

// ── 1. HOOK ────────────────────────────────────────────────────────────────
const Hook = () => (
  <AbsoluteFill style={{ justifyContent: 'center', padding: SAFE.side }}>
    <KineticHeadline
      lines={['Buy on Amazon.', 'Sell on Amazon.', 'Keep the *difference.*']}
      size={104}
      stagger={4}
      delay={2}
      exitAt={len(AD01.hook) - 10}
    />
  </AbsoluteFill>
);

// ── 2. PROBLEM ─────────────────────────────────────────────────────────────
const REASONS = ['No margin', 'Gated', 'Too slow', 'Price tanked', 'No margin', 'Amazon on it', 'Gated', 'Too slow', 'No margin'];
const DeadTile: React.FC<{ reason: string; i: number }> = ({ reason, i }) => {
  const dead = useEnter(28 + i * 3, 'snap');
  const pts = Array.from({ length: 8 }, (_, k) => `${k * 30},${40 + 22 * Math.sin(k * 1.3 + i * 2.1)}`).join(' ');
  return (
    <div
      style={{
        background: C.surface,
        border: `2px solid ${dead > 0.5 ? `${C.red}55` : C.borderHi}`,
        borderRadius: 22,
        padding: '22px 20px 18px',
        fontFamily: FONT,
      }}
    >
      <svg width="100%" height={80} viewBox="0 0 210 80" preserveAspectRatio="none" style={{ filter: `grayscale(${dead})`, opacity: 1 - dead * 0.6 }}>
        <polyline points={pts} fill="none" stroke={C.blue} strokeWidth={4} />
      </svg>
      <div style={{ marginTop: 10, fontSize: 28, fontWeight: 800, color: dead > 0.5 ? C.red : C.t3 }}>
        {dead > 0.5 ? `✕ ${reason}` : 'Checking…'}
      </div>
    </div>
  );
};
const Problem = () => {
  const out = useExit(len(AD01.problem) - 10, 10);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Top>
        <KineticHeadline eyebrow="The old way" lines={['Hours of *Keepa*', 'charts…']} size={104} />
      </Top>
      <AbsoluteFill style={{ top: 760, bottom: 'auto', alignItems: 'center' }}>
        <CardGrid
          delay={8}
          stagger={2}
          items={REASONS.map((r, i) => (
            <DeadTile key={i} reason={r} i={i} />
          ))}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 1440, bottom: 'auto' }}>
        <KineticHeadline lines={['…and most are *dead ends.*']} size={70} delay={44} color={C.t2} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── 3a. PRODUCT: the ping ──────────────────────────────────────────────────
const PING_AT = 43; // notification lands (cue frame 180 + 43 = 223)
const Ping = () => {
  const frame = useCurrentFrame();
  // after it lands, the notification lifts off the phone toward the viewer
  const zoom = ease(frame, [PING_AT + 22, PING_AT + 40], [0, 1]);
  const out = useExit(len(AD01.ping) - 10, 10);
  return (
    <AbsoluteFill>
      <Top>
        <KineticHeadline lines={['We ping you when', '*one drops.*']} size={100} exitAt={len(AD01.ping) - 10} />
      </Top>
      <AbsoluteFill style={{ top: 620, bottom: 'auto', alignItems: 'center' }}>
        <PhoneMockup delay={6} width={540} exitAt={len(AD01.ping) - 12}>
          <LockClock scale={0.78} />
        </PhoneMockup>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          top: 990,
          bottom: 'auto',
          alignItems: 'center',
          opacity: 1 - out,
          transform: `translateY(${zoom * 30}px) scale(${1 + zoom * 0.5})`,
          transformOrigin: '50% 0%',
        }}
      >
        <DealPing delay={PING_AT} width={490} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── 3b. PRODUCT: the full alert ────────────────────────────────────────────
const Alert = () => (
  <AbsoluteFill>
    <Top top={SAFE.top - 20}>
      <KineticHeadline lines={['Every number,', '*already checked.*']} size={92} exitAt={len(AD01.alert) - 10} />
    </Top>
    <AbsoluteFill style={{ top: 600, bottom: 'auto', alignItems: 'center' }}>
      <CardFlyIn from="up" delay={2} exitAt={len(AD01.alert) - 10} distance={300}>
        <DiscordAlert delay={2} width={960} stagger={4} />
      </CardFlyIn>
    </AbsoluteFill>
  </AbsoluteFill>
);

// ── 4. PROOF-STYLE ─────────────────────────────────────────────────────────
const Proof = () => (
  <AbsoluteFill>
    <Top>
      <KineticHeadline lines={['Profit worked out', '*before you buy.*']} size={96} exitAt={len(AD01.proof) - 10} />
    </Top>
    <AbsoluteFill style={{ top: 700, bottom: 'auto', alignItems: 'center' }}>
      <CardFlyIn from="right" delay={4} exitAt={len(AD01.proof) - 10}>
        <ProfitCalc delay={8} width={940} />
      </CardFlyIn>
    </AbsoluteFill>
  </AbsoluteFill>
);

// ── 5. OUTRO ───────────────────────────────────────────────────────────────
const Outro = () => (
  <LogoOutro delay={0}>
    <CTA label="Join The Inner Circle" sub="theinnercirclefba.com" delay={26} />
  </LogoOutro>
);

type Props = { music?: string; showCues?: boolean };

export const A2ADealPing: React.FC<Props> = ({ music, showCues = false }) => {
  const seq = (s: readonly [number, number], el: React.ReactNode) => (
    <Sequence from={s[0]} durationInFrames={len(s)}>
      {el}
    </Sequence>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <GlowBackground />
      {seq(AD01.hook, <Hook />)}
      {seq(AD01.problem, <Problem />)}
      {seq(AD01.ping, <Ping />)}
      {seq(AD01.alert, <Alert />)}
      {seq(AD01.proof, <Proof />)}
      {seq(AD01.outro, <Outro />)}
      <AudioSlot music={music} cues={AD01_CUES} showCues={showCues} />
    </AbsoluteFill>
  );
};

