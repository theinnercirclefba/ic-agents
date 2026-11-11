// Free-lead call to action for VALUE posts (checkup, free-lead reel, recap,
// education carousels, memes). No £ price. Ads / proof / spotlights keep the
// Q4 offer card instead.
import React from 'react';
import { FONT, SERIF, Theme } from './tokens';

export const FREE_CTA = {
  line1: 'Free Amazon UK lead',
  line2: 'every day',
  button: 'Link in bio →',
  url: 'theinnercirclefba.com/free',
} as const;

/** The two-line headline that replaces the price block. */
export const FreeLeadLine: React.FC<{ theme: Theme; size?: number }> = ({ theme, size = 84 }) => (
  <div style={{ fontFamily: FONT, textAlign: 'center', lineHeight: 1.08, whiteSpace: 'nowrap' }}>
    <div style={{ fontSize: size, fontWeight: 900, letterSpacing: -size * 0.035, color: theme.text }}>{FREE_CTA.line1}</div>
    <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: size * 1.05, background: theme.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', paddingRight: 8 }}>
      {FREE_CTA.line2}
    </div>
  </div>
);

export const FreeLeadUrl: React.FC<{ theme: Theme; size?: number; style?: React.CSSProperties }> = ({ theme, size = 34, style }) => (
  <div style={{ fontFamily: FONT, fontSize: size, fontWeight: 700, color: theme.textSoft, textAlign: 'center', ...style }}>{FREE_CTA.url}</div>
);
