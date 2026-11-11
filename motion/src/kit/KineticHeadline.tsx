import React from 'react';
import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { C, FONT, GOLD_GRADIENT } from './tokens';
import { SPRINGS, useExit } from './motion';

type Props = {
  /**
   * Lines of text. Wrap a word in *asterisks* to make it gold, e.g.
   * ["Buy on Amazon.", "Sell on *Amazon.*"]
   */
  lines: string[];
  /** Frame the first word starts. */
  delay?: number;
  /** Frames between each word. */
  stagger?: number;
  size?: number;
  align?: 'center' | 'left';
  /** Frame (relative) the whole headline starts exiting, or undefined to hold. */
  exitAt?: number;
  /** Optional small eyebrow label above. */
  eyebrow?: string;
  color?: string;
};

/** Word-by-word headline reveal: each word rises out of a mask with a blur. */
export const KineticHeadline: React.FC<Props> = ({
  lines,
  delay = 0,
  stagger = 4,
  size = 112,
  align = 'center',
  exitAt,
  eyebrow,
  color = C.t1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exit = useExit(exitAt ?? 1e9, 10);
  let i = 0;
  let inGold = false; // *gold* spans may cover several words
  const eyebrowP = spring({ frame: frame - delay + 6, fps, config: SPRINGS.snap });

  return (
    <div
      style={{
        fontFamily: FONT,
        textAlign: align,
        opacity: 1 - exit,
        transform: `translateY(${-exit * 40}px) scale(${1 - exit * 0.04})`,
        filter: exit > 0.02 ? `blur(${exit * 10}px)` : undefined,
      }}
    >
      {eyebrow && (
        <div
          style={{
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 6,
            textTransform: 'uppercase',
            color: C.gold,
            marginBottom: 28,
            opacity: eyebrowP,
            transform: `translateY(${(1 - eyebrowP) * 16}px)`,
          }}
        >
          {eyebrow}
        </div>
      )}
      {lines.map((line, li) => (
        <div
          key={li}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: align === 'center' ? 'center' : 'flex-start',
            columnGap: size * 0.26,
            lineHeight: 1.04,
          }}
        >
          {line.split(' ').map((raw, wi) => {
            if (raw.startsWith('*')) inGold = true;
            const gold = inGold;
            if (raw.endsWith('*')) inGold = false;
            const word = raw.replace(/\*/g, '');
            const p = spring({ frame: frame - delay - i++ * stagger, fps, config: SPRINGS.snap });
            return (
              <span key={wi} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.12 }}>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: size,
                    fontWeight: 900,
                    letterSpacing: -size * 0.035,
                    color: gold ? undefined : color,
                    background: gold ? GOLD_GRADIENT : undefined,
                    WebkitBackgroundClip: gold ? 'text' : undefined,
                    WebkitTextFillColor: gold ? 'transparent' : undefined,
                    transform: `translateY(${(1 - p) * 105}%)`,
                    opacity: Math.min(1, p * 1.6),
                    filter: p < 0.97 ? `blur(${(1 - p) * 6}px)` : undefined,
                  }}
                >
                  {word}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
