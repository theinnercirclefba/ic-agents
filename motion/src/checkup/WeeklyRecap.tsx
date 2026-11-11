// Weekly Recap — the last 7 days of REAL checkup totals (checkup-history.json via
// motion-post.js). Week total count-up → per-lane bars → 7 daily columns with the
// best day lit gold → CTA. 1080x1920, 15s. No 3D.
// Ledger: one seam — f336 recap → end card, curveUp.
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
import { River } from './DailyCheckup';

export const RECAP_DURATION = 450;
const END = 336;

export const RECAP_SFX: Cue[] = [
  { frame: 0, kind: 'sfx', label: 'whoosh in', file: 'sfx/whoosh.wav' },
  { frame: 10, kind: 'sfx', label: 'tick roll', file: 'sfx/tick.wav' },
  { frame: 40, kind: 'sfx', label: 'tick roll', file: 'sfx/tick.wav' },
  { frame: 70, kind: 'sfx', label: 'week total lands', file: 'sfx/cash_hit.wav' },
  ...[104, 113, 122, 131].map((frame) => ({ frame, kind: 'sfx' as const, label: 'lane stamp', file: 'sfx/stamp.wav' })),
  { frame: 186, kind: 'sfx', label: 'columns build', file: 'sfx/tick.wav' },
  { frame: 270, kind: 'sfx', label: 'best day', file: 'sfx/ding.wav' },
  { frame: 326, kind: 'sfx', label: 'whoosh to end card', file: 'sfx/whoosh.wav' },
  { frame: 336, kind: 'sfx', label: 'end card hit', file: 'sfx/bass_drop.wav' },
  { frame: 356, kind: 'sfx', label: 'CTA ding', file: 'sfx/ding.wav' },
];

export type RecapProps = {
  from: string;
  to: string;
  days: { day: string; total: number }[];
  week: { oa: number; wholesale: number; a2a: number; eu: number };
  total: number;
  best: { day: string; total: number };
  price?: string;
  cta: string;
  /** 'free' (default): free-lead CTA, no price. 'price': the £/mo card (needs price). */
  ctaMode?: 'free' | 'price';
  theme?: 'dark' | 'light';
  blur?: boolean;
  sfx?: boolean;
};

export const assertRecapProps = (p: RecapProps) => {
  const isCount = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0;
  const bad: string[] = [];
  if (!Array.isArray(p.days) || p.days.length !== 7) bad.push('need exactly 7 days');
  else p.days.forEach((d) => !isCount(d.total) && bad.push(`${d.day}=${d.total}`));
  for (const k of ['oa', 'wholesale', 'a2a', 'eu'] as const) if (!isCount(p.week?.[k])) bad.push(`week.${k}`);
  if (!bad.length) {
    const lanes = p.week.oa + p.week.wholesale + p.week.a2a + p.week.eu;
    const daysSum = p.days.reduce((a, d) => a + d.total, 0);
    if (lanes !== p.total || daysSum !== p.total || p.total === 0) bad.push('totals do not match');
    if (Math.max(...p.days.map((d) => d.total)) !== p.best.total) bad.push('best is not the max day');
  }
  if (p.ctaMode === 'price' && !/£\d/.test(p.price || '')) bad.push(`price "${p.price}"`);
  if (!p.cta) bad.push('cta missing');
  if (bad.length) throw new Error(`WeeklyRecap refused to render: ${bad.join('; ')}`);
};

const fmtDay = (day: string, opts: Intl.DateTimeFormatOptions) => new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' });

export const RECAP_SAMPLE: RecapProps = {
  from: '2026-10-05',
  to: '2026-10-11',
  days: [
    { day: '2026-10-05', total: 355 },
    { day: '2026-10-06', total: 476 },
    { day: '2026-10-07', total: 455 },
    { day: '2026-10-08', total: 326 },
    { day: '2026-10-09', total: 253 },
    { day: '2026-10-10', total: 199 },
    { day: '2026-10-11', total: 182 },
  ],
  week: { oa: 380, wholesale: 41, a2a: 1736, eu: 89 },
  total: 2246,
  best: { day: '2026-10-06', total: 476 },
  ctaMode: 'free',
  cta: 'Link in bio →',
  theme: 'dark',
  blur: false,
};

const Recap: React.FC<{ p: RecapProps; theme: Theme }> = ({ p, theme }) => {
  const f = useCurrentFrame();
  const heroIn = P.out4(prog(f, 8, 22));
  const n = Math.round(p.total * P.out4(prog(f, 10, 70)));
  const lanes: [string, number][] = [
    ['Online arbitrage', p.week.oa],
    ['Wholesale', p.week.wholesale],
    ['Amazon-to-Amazon flips', p.week.a2a],
    ['EU → UK arbitrage', p.week.eu],
  ];
  const laneMax = Math.max(...lanes.map((l) => l[1]), 1);
  const dayMax = Math.max(...p.days.map((d) => d.total), 1);
  const range = `${fmtDay(p.from, { day: 'numeric', month: 'short' })} – ${fmtDay(p.to, { day: 'numeric', month: 'short' })}`.toUpperCase();
  const card = theme.name === 'light' ? 'rgba(255,255,255,0.78)' : 'rgba(20,20,20,0.85)';
  const cardBorder = theme.name === 'light' ? '#e8dfcf' : C.borderHi;
  const bestIn = P.out4(prog(f, 270, 284));
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text }}>
      <div style={{ position: 'absolute', top: 280, width: '100%', textAlign: 'center', fontSize: 30, fontWeight: 700, letterSpacing: 7, color: theme.accent, opacity: P.out4(prog(f, 0, 12)) }}>
        THIS WEEK · {range}
      </div>
      <div style={{ position: 'absolute', top: 330, width: '100%', textAlign: 'center' }}>
        <span
          style={{
            display: 'inline-block',
            fontSize: 290,
            fontWeight: 900,
            letterSpacing: -10,
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
            background: theme.accentGrad,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            opacity: heroIn,
            transform: `translateY(${(1 - heroIn) * 40}px)`,
            filter: heroIn < 0.99 ? `blur(${(1 - heroIn) * 10}px)` : `drop-shadow(0 0 ${30 * P.out4(prog(f, 70, 82)) * (1 - 0.5 * prog(f, 82, 130))}px ${C.gold}aa)`,
          }}
        >
          {n.toLocaleString('en-GB')}
        </span>
      </div>
      <div style={{ position: 'absolute', top: 640, width: '100%' }}>
        <BlurText theme={theme} lines={['leads into the _Discord._']} delay={36} stagger={6} accentPause={3} size={66} />
      </div>
      {/* per-lane bars */}
      <div style={{ position: 'absolute', top: 790, left: 90, right: 90, background: card, border: `2px solid ${cardBorder}`, borderRadius: 30, padding: '30px 36px', opacity: P.out4(prog(f, 96, 110)), transform: `translateY(${(1 - P.out4(prog(f, 96, 110))) * 60}px)` }}>
        {lanes.map(([label, v], i) => {
          const at = 104 + i * 9;
          const g = P.out4(prog(f, at, at + 30));
          return (
            <div key={label} style={{ marginBottom: i < 3 ? 22 : 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 700 }}>
                <span>{label}</span>
                <span style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.round(v * g).toLocaleString('en-GB')}</span>
              </div>
              <div style={{ marginTop: 10, height: 16, borderRadius: 99, background: theme.name === 'light' ? '#ece4d6' : '#1e1e1e', overflow: 'hidden' }}>
                <div style={{ width: `${(v / laneMax) * 100 * g}%`, height: '100%', borderRadius: 99, background: theme.accentGrad }} />
              </div>
            </div>
          );
        })}
      </div>
      {/* 7 daily columns, best day lit */}
      <div style={{ position: 'absolute', top: 1270, left: 90, right: 90, height: 360, background: card, border: `2px solid ${cardBorder}`, borderRadius: 30, padding: '26px 30px 20px', opacity: P.out4(prog(f, 176, 190)), transform: `translateY(${(1 - P.out4(prog(f, 176, 190))) * 60}px)` }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 250 }}>
          {p.days.map((d, i) => {
            const at = 186 + i * 6;
            const g = P.out4(prog(f, at, at + 24));
            const isBest = d.day === p.best.day && d.total === p.best.total;
            return (
              <div key={d.day} style={{ width: 96, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                <div style={{ fontSize: 26, fontWeight: 800, marginBottom: 8, opacity: g, color: isBest && bestIn > 0.5 ? theme.accent : theme.textSoft, fontVariantNumeric: 'tabular-nums' }}>{d.total}</div>
                <div
                  style={{
                    width: 70,
                    height: (d.total / dayMax) * 180 * g,
                    borderRadius: 12,
                    background: isBest ? theme.accentGrad : theme.name === 'light' ? '#cfc4b0' : '#3a3a3a',
                    boxShadow: isBest ? `0 0 ${40 * bestIn}px ${C.gold}99` : undefined,
                  }}
                />
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
          {p.days.map((d) => (
            <div key={d.day} style={{ width: 96, textAlign: 'center', fontSize: 24, fontWeight: 700, color: theme.textSoft }}>
              {fmtDay(d.day, { weekday: 'short' })}
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1660, width: '100%', textAlign: 'center', fontSize: 40, fontWeight: 700, opacity: bestIn, transform: `translateY(${(1 - bestIn) * 30}px)` }}>
        Best day: <span style={{ color: theme.accent }}>{fmtDay(p.best.day, { weekday: 'long', day: 'numeric', month: 'short' })} · {p.best.total}</span>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ p: RecapProps; theme: Theme }> = ({ p, theme }) => {
  const f = useCurrentFrame();
  const [amount, per] = (() => {
    const m = (p.price ?? '').match(/^(.*?)(\/\s*\w+)$/);
    return m ? [m[1], m[2]] : [p.price ?? '', ''];
  })();
  const priceIn = P.out4(prog(f, 8, 22));
  const ctaIn = P.out4(prog(f, 20, 34));
  const sweep = ((f - 34) % 45) / 45;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 470, width: '100%' }}>
        <BlurText theme={theme} lines={[`${p.total.toLocaleString('en-GB')} leads this week.`, '_Counted, not claimed._']} delay={-10} stagger={5} accentPause={3} size={80} />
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
      <div style={{ position: 'absolute', top: 1180, overflow: 'hidden', background: theme.accentGrad, color: C.bg, fontWeight: 900, fontSize: 50, padding: '28px 64px', borderRadius: 999, opacity: ctaIn, transform: `translateY(${(1 - ctaIn) * 30}px)`, boxShadow: `0 20px 60px ${C.gold}44` }}>
        {p.cta}
        {f >= 34 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${lerp(-40, 140, sweep)}%`, width: '30%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.7), transparent)', transform: 'skewX(-20deg)' }} />}
      </div>
      {p.ctaMode !== 'price' && <FreeLeadUrl theme={theme} style={{ position: 'absolute', top: 1340, width: '100%', opacity: ctaIn }} />}
    </AbsoluteFill>
  );
};

export const WeeklyRecap: React.FC<RecapProps> = (props) => {
  assertRecapProps(props);
  const theme = THEMES[props.theme ?? 'dark'];
  const f = useCurrentFrame();
  const push = lerp(1, 1.04, prog(f, 0, RECAP_DURATION));
  const body = (
    <AbsoluteFill>
      <AiryBackground theme={theme} />
      <River theme={theme} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: 'absolute', top: 150, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: FONT, opacity: P.out4(prog(f, 0, 14)) }}>
          <Img src={staticFile('logo.png')} style={{ width: 70, height: 70 }} />
          <span style={{ fontSize: 34, fontWeight: 800, color: theme.text }}>The Inner Circle FBA</span>
        </div>
        <Shot from={0} to={END} exit="curveUp" name="Recap">
          <Recap p={props} theme={theme} />
        </Shot>
        <Shot from={END} to={RECAP_DURATION} enter="curveUp" name="End card">
          <EndCard p={props} theme={theme} />
        </Shot>
      </AbsoluteFill>
    </AbsoluteFill>
  );
  return (
    <>
      {props.blur ? <CameraMotionBlur samples={3} shutterAngle={180}>{body}</CameraMotionBlur> : body}
      {props.sfx !== false && <AudioSlot cues={RECAP_SFX} />}
    </>
  );
};
