import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, SERIF, Theme } from './tokens';
import { P, lerp, prog } from './motion';

/** A headline beat: appears at `at` (frames, local). Same markup as BlurText (_serif_, *gold*). */
export type HeadlineBeat = { at: number; lines: string[] };

type Props = {
  beats: HeadlineBeat[];
  theme: Theme;
  size?: number;
  align?: 'center' | 'left';
  /** Frame the last beat exits (optional). */
  endAt?: number;
};

type Word = { text: string; serif: boolean; gold: boolean; line: number };
const parse = (lines: string[]): Word[] => {
  const out: Word[] = [];
  let serif = false;
  let gold = false;
  lines.forEach((line, li) =>
    line.split(' ').forEach((raw) => {
      if (raw.startsWith('_')) serif = true;
      if (raw.startsWith('*')) gold = true;
      out.push({ text: raw.replace(/[_*]/g, ''), serif, gold, line: li });
      if (/_[.,!?]?$/.test(raw)) serif = false;
      if (/\*[.,!?]?$/.test(raw)) gold = false;
    }),
  );
  return out;
};

/**
 * Headlines chained with the WATERFALL CUT (cut-the-curve §4): outgoing words
 * ramp LEFT on power4.in (10f, fade 6f, +0.7f stagger); incoming words cascade
 * in from the right mid-flight (power4.out 9f, opacity 0.35→1, gaps 1.5f ×0.84).
 * The first beat arrives with a blur-in (no previous words to hand off from).
 */
export const HeadlineChain: React.FC<Props> = ({ beats, theme, size = 92, align = 'center', endAt }) => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const travel = width * 0.12;
  return (
    <div style={{ position: 'relative', fontFamily: FONT, color: theme.text }}>
      {beats.map((beat, bi) => {
        const next = beats[bi + 1]?.at ?? endAt;
        const words = parse(beat.lines);
        const EXIT = 10;
        if (f < beat.at - 1 || (next !== undefined && f >= next)) return null;
        // entry times: accelerating cascade
        const entries: number[] = [];
        let t = beat.at;
        let gap = bi === 0 ? 6 : 1.5;
        words.forEach((w, i) => {
          if (bi === 0 && w.serif && (i === 0 || !words[i - 1].serif)) t += 8; // beat before the payoff
          entries.push(t);
          t += gap;
          gap = bi === 0 ? gap : Math.max(0.6, gap * 0.84);
        });
        const lines = beat.lines.map((_, li) => words.map((w, i) => ({ w, i })).filter((x) => x.w.line === li));
        return (
          <div key={bi} style={{ position: bi === 0 ? 'relative' : 'absolute', top: 0, left: 0, right: 0 }}>
            {lines.map((ws, li) => (
              <div key={li} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: size * 0.24, lineHeight: 1.08 }}>
                {ws.map(({ w, i }) => {
                  let x = 0,
                    o = 1,
                    b = 0,
                    y = 0;
                  const e0 = entries[i];
                  if (bi === 0) {
                    const p = P.out4(prog(f, e0, e0 + 12));
                    o = p;
                    b = (1 - p) * 10;
                    y = (1 - p) * size * 0.2;
                  } else if (f < e0 + 9) {
                    const p = P.out4(prog(f, e0, e0 + 9));
                    x = travel * (1 - p);
                    o = f < e0 ? 0 : lerp(0.35, 1, Math.min(1, prog(f, e0, e0 + 4)));
                  }
                  if (next !== undefined && f >= next - EXIT) {
                    const s0 = next - EXIT + i * 0.7;
                    const p = prog(f, s0, s0 + EXIT);
                    x = -travel * P.in4(p);
                    o = Math.min(o, 1 - prog(f, s0, s0 + 6));
                  }
                  const accent = w.serif || w.gold;
                  return (
                    <span
                      key={i}
                      style={{
                        display: 'inline-block',
                        fontFamily: w.serif ? SERIF : FONT,
                        fontStyle: w.serif ? 'italic' : 'normal',
                        fontWeight: w.serif ? 400 : w.gold ? 800 : 600,
                        fontSize: w.serif ? size * 1.14 : size,
                        letterSpacing: w.serif ? 0 : -size * 0.025,
                        opacity: o,
                        transform: `translate(${x}px, ${y}px)`,
                        filter: b > 0.3 ? `blur(${b}px)` : undefined,
                        background: accent ? theme.accentGrad : undefined,
                        WebkitBackgroundClip: accent ? 'text' : undefined,
                        WebkitTextFillColor: accent ? 'transparent' : undefined,
                        paddingRight: w.serif ? size * 0.04 : 0,
                      }}
                    >
                      {w.text}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};
