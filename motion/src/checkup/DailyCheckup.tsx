// Daily Checkup — yesterday's REAL lead counts per lane, as a 1080x1920 reel.
// Props come from inner-circle-ads/data/current-checkup.json via render-checkup.mjs.
// No 3D, no founder face. 2.5D only: a blurred, tilted river of lead cards
// behind (depth-of-field), blur-in type, count-ups, waterfall lanes, gold accent.
//
// Ledger: one seam — f222 stats → end card, curveUp (elevation = the conclusion).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { C, FONT, SERIF, THEMES, Theme } from '../kit/tokens';
import { FreeLeadLine, FreeLeadUrl } from '../kit/FreeLeadCta';
import { P, lerp, prog } from '../kit/motion';
import { AiryBackground } from '../kit/AiryBackground';
import { BlurText } from '../kit/BlurText';
import { Shot } from '../kit/Shot';
import { AudioSlot, Cue } from '../kit/AudioSlot';
import { CheckupProps } from './checkupData';

export const CHECKUP_DURATION = 330; // 11s
const END = 222;

// In-house synthesised SFX (inner-circle-ads/q4-bundle/sfx, make-sfx.js) — no licence issue.
export const CHECKUP_SFX: Cue[] = [
  { frame: 0, kind: 'sfx', label: 'whoosh in', file: 'sfx/whoosh.wav' },
  { frame: 10, kind: 'sfx', label: 'tick roll under count-up', file: 'sfx/tick.wav' },
  { frame: 62, kind: 'sfx', label: 'hero number lands', file: 'sfx/cash_hit.wav' },
  ...[100, 108, 115, 121].map((frame) => ({ frame, kind: 'sfx' as const, label: 'lane stamp', file: 'sfx/stamp.wav' })),
  { frame: 212, kind: 'sfx', label: 'whoosh to end card', file: 'sfx/whoosh.wav' },
  { frame: 222, kind: 'sfx', label: 'end card hit', file: 'sfx/bass_drop.wav' },
  { frame: 250, kind: 'sfx', label: 'CTA ding', file: 'sfx/ding.wav' },
];

/** Throws on anything that would publish a failed count as a number. */
export const assertCheckupProps = (p: CheckupProps) => {
  const isCount = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0;
  const bad: string[] = [];
  if (!isCount(p.total) || p.total === 0) bad.push(`total ${p.total}`);
  if (!Array.isArray(p.lanes) || p.lanes.length !== 4) bad.push('lanes must be exactly 4');
  else p.lanes.forEach((l) => !isCount(l.value) && bad.push(`lane "${l.label}" = ${l.value}`));
  if (!bad.length && p.lanes.reduce((a, l) => a + l.value, 0) !== p.total) bad.push('total ≠ sum of lanes');
  if (p.ctaMode === 'price' && !/£\d/.test(p.price || '')) bad.push(`price "${p.price}"`);
  if (!p.cta) bad.push('cta missing');
  if (bad.length) throw new Error(`DailyCheckup refused to render: ${bad.join('; ')}`);
};

const dayLabel = (day: string) => {
  const d = new Date(`${day}T12:00:00Z`);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).toUpperCase();
};

// ── background: tilted, blurred river of lead cards (decorative, unreadable) ─
const RiverCard: React.FC<{ i: number }> = ({ i }) => (
  <div style={{ width: 460, height: 150, borderRadius: 16, background: C.discordEmbed, borderLeft: '6px solid #22c55e', padding: '18px 20px', marginBottom: 24, fontFamily: FONT }}>
    <div style={{ width: 260 - (i % 3) * 40, height: 16, borderRadius: 8, background: C.discordLink, opacity: 0.8 }} />
    <div style={{ display: 'flex', gap: 22, marginTop: 22 }}>
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          <div style={{ width: 48, height: 10, borderRadius: 5, background: '#fff', opacity: 0.6 }} />
          <div style={{ width: 60, height: 12, borderRadius: 6, background: k > 1 ? '#4ade80' : '#888', marginTop: 10 }} />
        </div>
      ))}
    </div>
  </div>
);
export const River: React.FC<{ theme: Theme }> = ({ theme }) => {
  const f = useCurrentFrame();
  const col = (offset: number, speed: number, x: number) => (
    <div style={{ position: 'absolute', left: x, top: -((f * speed + offset) % (174 * 6)) }}>
      {Array.from({ length: 18 }, (_, i) => (
        <RiverCard key={i} i={i + offset} />
      ))}
    </div>
  );
  return (
    <AbsoluteFill style={{ perspective: 1600, opacity: theme.name === 'light' ? 0.12 : 0.15 }}>
      <div style={{ position: 'absolute', inset: -200, transform: 'rotateX(24deg) rotateZ(-10deg)', transformOrigin: '50% 40%' }}>
        {col(0, 3.2, 40)}
        {col(300, 4.4, 540)}
        {col(150, 2.6, 1040)}
      </div>
    </AbsoluteFill>
  );
};

// ── stats ───────────────────────────────────────────────────────────────────
const Stats: React.FC<{ p: CheckupProps; theme: Theme }> = ({ p, theme }) => {
  const f = useCurrentFrame();
  const heroIn = P.out4(prog(f, 8, 22));
  const n = Math.round(p.total * P.out4(prog(f, 10, 62)));
  const landed = f >= 62;
  const bloom = P.out4(prog(f, 62, 74)) * (1 - 0.5 * prog(f, 74, 120));
  const max = Math.max(...p.lanes.map((l) => l.value), 1);
  const entries = [100, 108, 115, 121]; // accelerating waterfall
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text }}>
      <div style={{ position: 'absolute', top: 330, width: '100%', textAlign: 'center', fontSize: 30, fontWeight: 700, letterSpacing: 7, color: theme.accent, opacity: P.out4(prog(f, 0, 12)), filter: f < 12 ? `blur(${(1 - prog(f, 0, 12)) * 8}px)` : undefined }}>
        YESTERDAY'S NUMBERS · {dayLabel(p.day)}
      </div>
      <div style={{ position: 'absolute', top: 390, width: '100%', textAlign: 'center' }}>
        <span
          style={{
            display: 'inline-block',
            fontSize: 330,
            fontWeight: 900,
            letterSpacing: -12,
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
            background: theme.accentGrad,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            opacity: heroIn,
            transform: `translateY(${(1 - heroIn) * 40}px) scale(${landed ? 1 + 0.04 * (1 - prog(f, 62, 80)) : 1})`,
            filter: `${heroIn < 0.99 ? `blur(${(1 - heroIn) * 10}px) ` : ''}drop-shadow(0 0 ${40 * bloom}px ${C.gold}aa)`,
          }}
        >
          {n.toLocaleString('en-GB')}
        </span>
      </div>
      <div style={{ position: 'absolute', top: 740, width: '100%' }}>
        <BlurText theme={theme} lines={['leads into the _Discord._']} delay={30} stagger={6} accentPause={3} size={70} />
        <div style={{ textAlign: 'center', fontSize: 32, color: theme.textSoft, marginTop: 14, fontWeight: 500, opacity: P.out4(prog(f, 58, 72)) }}>
          in one day · buy link and profit maths on every lead
        </div>
      </div>
      <div style={{ position: 'absolute', top: 990, left: 80, right: 80 }}>
        {p.lanes.map((l, i) => {
          const at = entries[i];
          if (f < at) return <div key={l.label} style={{ height: 128, marginBottom: 20 }} />;
          const e = P.out4(prog(f, at, at + 8));
          const v = Math.round(l.value * P.out4(prog(f, at + 2, at + 24)));
          const bar = P.out4(prog(f, at + 4, at + 30)) * (l.value / max);
          return (
            <div
              key={l.label}
              style={{
                height: 128,
                marginBottom: 20,
                borderRadius: 26,
                background: theme.name === 'light' ? 'rgba(255,255,255,0.75)' : 'rgba(20,20,20,0.82)',
                border: `2px solid ${theme.name === 'light' ? '#e8dfcf' : C.borderHi}`,
                display: 'flex',
                alignItems: 'center',
                padding: '0 34px',
                gap: 30,
                position: 'relative',
                overflow: 'hidden',
                transform: `translateY(${(1 - e) * 70}px)`,
              }}
            >
              <div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${bar * 100}%`, background: theme.accentGrad }} />
              <span style={{ width: 170, fontSize: 76, fontWeight: 900, fontVariantNumeric: 'tabular-nums', letterSpacing: -2, color: theme.text }}>{v}</span>
              <span>
                <div style={{ fontSize: 40, fontWeight: 700, color: theme.text }}>{l.label}</div>
                {l.note && <div style={{ fontSize: 26, color: theme.textSoft, marginTop: 4 }}>{l.note}</div>}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── end card ────────────────────────────────────────────────────────────────
const EndCard: React.FC<{ p: CheckupProps; theme: Theme }> = ({ p, theme }) => {
  const f = useCurrentFrame();
  const [amount, per] = (() => {
    const m = (p.price ?? '').match(/^(.*?)(\/\s*\w+)$/);
    return m ? [m[1], m[2]] : [p.price ?? '', ''];
  })();
  const priceIn = P.out4(prog(f, 14, 28));
  const ctaIn = P.out4(prog(f, 26, 40));
  const sweep = ((f - 40) % 45) / 45;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 470, width: '100%' }}>
        <BlurText theme={theme} lines={['Posted every day,', '_dressed up never._']} delay={-10} stagger={5} accentPause={3} size={84} />
      </div>
      <div style={{ position: 'absolute', top: 800, width: '100%', textAlign: 'center', fontSize: 38, fontWeight: 600, color: theme.textSoft, opacity: P.out4(prog(f, -4, 8)) }}>
        Yesterday: <b style={{ color: theme.text }}>{p.total.toLocaleString('en-GB')} leads</b>
      </div>
      <div style={{ position: 'absolute', top: 900, width: '100%', textAlign: 'center', opacity: priceIn, transform: `translateY(${(1 - priceIn) * 40}px)`, filter: priceIn < 0.99 ? `blur(${(1 - priceIn) * 10}px)` : undefined }}>
        {p.ctaMode === 'price' ? (
          <>
            <span style={{ fontSize: 200, fontWeight: 900, letterSpacing: -6, fontVariantNumeric: 'tabular-nums' }}>{amount}</span>
            <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 100, background: theme.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', paddingRight: 8 }}>{per}</span>
          </>
        ) : (
          <FreeLeadLine theme={theme} />
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1180,
          overflow: 'hidden',
          background: theme.accentGrad,
          color: C.bg,
          fontWeight: 900,
          fontSize: 50,
          letterSpacing: 1,
          padding: '28px 64px',
          borderRadius: 999,
          opacity: ctaIn,
          transform: `translateY(${(1 - ctaIn) * 30}px)`,
          boxShadow: `0 20px 60px ${C.gold}44`,
        }}
      >
        {p.cta}
        {f >= 40 && (
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${lerp(-40, 140, sweep)}%`, width: '30%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.7), transparent)', transform: 'skewX(-20deg)' }} />
        )}
      </div>
      {p.ctaMode !== 'price' && <FreeLeadUrl theme={theme} style={{ position: 'absolute', top: 1340, width: '100%', opacity: ctaIn }} />}
    </AbsoluteFill>
  );
};

export const DailyCheckup: React.FC<CheckupProps> = (props) => {
  assertCheckupProps(props);
  const theme = THEMES[props.theme ?? 'dark'];
  const f = useCurrentFrame();
  const push = lerp(1, 1.04, prog(f, 0, CHECKUP_DURATION));
  const body = (
    <AbsoluteFill>
      <AiryBackground theme={theme} />
      <River theme={theme} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {/* persistent brand mark (2D) */}
        <div style={{ position: 'absolute', top: 150, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: FONT, opacity: P.out4(prog(f, 0, 14)) }}>
          <Img src={staticFile('logo.png')} style={{ width: 70, height: 70 }} />
          <span style={{ fontSize: 34, fontWeight: 800, color: theme.text }}>The Inner Circle FBA</span>
        </div>
        <Shot from={0} to={END} exit="curveUp" name="Stats">
          <Stats p={props} theme={theme} />
        </Shot>
        <Shot from={END} to={CHECKUP_DURATION} enter="curveUp" name="End card">
          <EndCard p={props} theme={theme} />
        </Shot>
      </AbsoluteFill>
    </AbsoluteFill>
  );
  return (
    <>
      {props.blur === false ? body : <CameraMotionBlur samples={3} shutterAngle={180}>{body}</CameraMotionBlur>}
      {props.sfx !== false && <AudioSlot cues={CHECKUP_SFX} />}
    </>
  );
};
