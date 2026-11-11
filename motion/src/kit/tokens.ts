// Brand tokens — mirrored from inner-circle-website/DESIGN.md + app/globals.css.
// Change a colour here and every scene + UI recreation follows.
import '@fontsource-variable/inter';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/instrument-serif/400.css';

export const C = {
  bg: '#0a0a0a',
  bg2: '#0f0f0f',
  surface: '#141414',
  surface2: '#1c1c1c',
  border: '#1e1e1e',
  borderHi: '#2a2a2a',
  gold: '#D4AF37',
  goldLite: '#F5D77E',
  goldDark: '#A88A1C',
  green: '#5fffaa',
  amber: '#ffaa5f',
  red: '#ff5f5f',
  blue: '#3A8AE0',
  t1: '#ffffff',
  t2: '#cccccc',
  t3: '#888888',
  t4: '#555555',
  // Discord dark theme (for the deal-alert recreation)
  discordBg: '#313338',
  discordEmbed: '#2b2d31',
  discordText: '#dbdee1',
  discordMuted: '#949ba4',
  discordLink: '#00a8fc',
} as const;

export const FONT = "'Inter Variable', Inter, -apple-system, BlinkMacSystemFont, sans-serif";
export const SERIF = "'Instrument Serif', Georgia, serif";
export const MONO = "ui-monospace, 'Cascadia Mono', Consolas, monospace";

export const GOLD_GRADIENT = `linear-gradient(135deg, ${C.gold}, ${C.goldLite})`;

// Canvas. Landscape is the MASTER: it plays full-screen on a monitor/laptop
// and the phone filming that screen makes the vertical post. Tall (9:16) is a
// secondary output for posting directly.
export const FPS = 30;
export const FORMATS = {
  wide: { width: 1920, height: 1080 },
  tall: { width: 1080, height: 1920 },
} as const;
export type Format = keyof typeof FORMATS;

// Keep key content inside these margins. Wide: the monitor bezel + filming
// crop eat the edges. Tall: TikTok/Reels UI + caption overlay.
export const SAFE_BY_FORMAT = {
  wide: { top: 90, bottom: 90, side: 140 },
  tall: { top: 260, bottom: 380, side: 80 },
} as const;

// Scene themes. Dark = IC's site look. Light = warm, airy "reference reel" look
// with IC gold kept as the single accent.
export const THEMES = {
  dark: {
    name: 'dark',
    bg: C.bg,
    text: C.t1,
    textSoft: C.t2,
    accent: C.gold,
    accentGrad: GOLD_GRADIENT,
    blobs: [`${C.gold}40`, `${C.blue}22`, `${C.goldDark}30`],
  },
  light: {
    name: 'light',
    bg: '#f7f2ea',
    text: '#17140f',
    textSoft: '#5c5548',
    accent: '#a37a0f',
    accentGrad: 'linear-gradient(135deg, #9a7208, #c99a1e)',
    blobs: ['#f5d77e88', '#e6dcff', '#ffd8c4aa'],
  },
  // FLYDRATE (client ads, src/ads/flydrate): teal #21A7B1 on paper, ink #0F1111.
  flydrate: {
    name: 'flydrate',
    bg: '#F3F9F9',
    text: '#0F1111',
    textSoft: '#4E5A5C',
    accent: '#21A7B1',
    accentGrad: 'linear-gradient(135deg, #1B8F98, #2BBFC9)',
    blobs: ['#21A7B14D', '#BFE7EA', '#DDF2F4'],
  },
} as const;
export type ThemeName = keyof typeof THEMES;
export type Theme = (typeof THEMES)[ThemeName];
