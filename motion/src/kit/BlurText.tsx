import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT, SERIF, Theme } from './tokens';
import { P, prog } from './motion';

type Props = {
  /**
   * Lines of text. Markup:
   *   _words_  → italic serif accent in the theme's gold (the "in minutes." look)
   *   *words*  → bold sans in gold
   */
  lines: string[];
  theme: Theme;
  delay?: number;
  /** Frames between words. Reference reels run ~6–9f per word. */
  stagger?: number;
  /** Extra frames before the first accent word (a beat before the payoff). */
  accentPause?: number;
  size?: number;
  align?: 'center' | 'left';
  weight?: number;
};

/**
 * Word-by-word blur-in (cut-the-curve text numbers): each word goes
 * blur 10px→0, opacity 0→1, y 0.2em→0 over 12 frames, power4.out.
 * Accent (serif italic) words sit ~1.12x larger, like the reference.
 */
export const BlurText: React.FC<Props> = ({
  lines,
  theme,
  delay = 0,
  stagger = 7,
  accentPause = 8,
  size = 96,
  align = 'center',
  weight = 600,
}) => {
  const f = useCurrentFrame();
  let i = 0;
  let serif = false;
  let gold = false;
  let t = delay;
  let pausedOnce = false;
  return (
    <div style={{ textAlign: align, fontFamily: FONT, color: theme.text }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: size * 0.24, lineHeight: 1.08 }}>
          {line.split(' ').map((raw, wi) => {
            if (raw.startsWith('_')) serif = true;
            if (raw.startsWith('*')) gold = true;
            const isSerif = serif;
            const isGold = gold;
            if (raw.endsWith('_') || raw.endsWith('_,') || raw.endsWith('_.')) serif = false;
            if (raw.endsWith('*')) gold = false;
            const word = raw.replace(/[_*]/g, '');
            if (isSerif && !pausedOnce) {
              t += accentPause;
              pausedOnce = true;
            }
            const start = t;
            t += stagger;
            i++;
            const p = P.out4(prog(f, start, start + 12));
            const accent = isSerif || isGold;
            return (
              <span
                key={wi}
                style={{
                  display: 'inline-block',
                  fontFamily: isSerif ? SERIF : FONT,
                  fontStyle: isSerif ? 'italic' : 'normal',
                  fontWeight: isSerif ? 400 : isGold ? 800 : weight,
                  fontSize: isSerif ? size * 1.14 : size,
                  letterSpacing: isSerif ? 0 : -size * 0.025,
                  opacity: p,
                  filter: p < 0.99 ? `blur(${(1 - p) * 10}px)` : undefined,
                  transform: `translateY(${(1 - p) * size * 0.2}px)`,
                  background: accent ? theme.accentGrad : undefined,
                  WebkitBackgroundClip: accent ? 'text' : undefined,
                  WebkitTextFillColor: accent ? 'transparent' : undefined,
                  paddingRight: isSerif ? size * 0.04 : 0,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
