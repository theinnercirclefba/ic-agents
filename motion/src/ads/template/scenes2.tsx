// Extra scenes for the weekly proof ad + LinkedIn cuts.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, MONO, SERIF, Theme } from '../../kit/tokens';
import { P, lerp, prog } from '../../kit/motion';
import { BlurText } from '../../kit/BlurText';
import { HeadlineChain } from '../../kit/HeadlineChain';
import { useFormat } from '../../kit/useFormat';
import { Browser, SCREEN_W } from '../../screens/Browser';
import { LEADS } from '../../screens/IcScreens';
import { Headline, markup } from './spec';

const cardBg = (t: Theme) => (t.name === 'light' ? 'rgba(255,255,255,0.86)' : 'rgba(20,20,20,0.9)');
const cardBorder = (t: Theme) => (t.name === 'light' ? '#e8dfcf' : C.borderHi);

/** Week total counting up + "leads into the Discord last week." + serif accent. */
export const CountHookScene: React.FC<{ theme: Theme; total: number; eyebrow: string; line: string; accent: string }> = ({ theme, total, eyebrow, line, accent }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const n = Math.round(total * P.out4(prog(f, 4, 50)));
  const inP = P.out4(prog(f, 0, 14));
  const landed = P.out4(prog(f, 50, 62));
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', marginTop: wide ? -20 : 40 }}>
        <div style={{ fontSize: wide ? 28 : 32, fontWeight: 800, letterSpacing: 7, color: theme.accent, opacity: inP }}>{eyebrow}</div>
        <div
          style={{
            fontSize: wide ? 240 : 300,
            fontWeight: 900,
            letterSpacing: -10,
            lineHeight: 1,
            marginTop: 10,
            fontVariantNumeric: 'tabular-nums',
            background: theme.accentGrad,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            opacity: inP,
            transform: `translateY(${(1 - inP) * 40}px) scale(${1 + 0.04 * landed * (1 - prog(f, 62, 80))})`,
            filter: inP < 0.99 ? `blur(${(1 - inP) * 10}px)` : `drop-shadow(0 0 ${30 * landed}px ${C.gold}66)`,
          }}
        >
          {n.toLocaleString('en-GB')}
        </div>
        <div style={{ marginTop: 16 }}>
          <BlurText theme={theme} lines={[line]} delay={22} stagger={5} size={wide ? 64 : 70} />
        </div>
        <div style={{ marginTop: 18 }}>
          <BlurText theme={theme} lines={[`_${accent}_`]} delay={54} stagger={5} accentPause={0} size={wide ? 70 : 78} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Discord lead channels with a fast-scrolling feed of (example) lead embeds. */
const CHANNELS = ['oa-leads', 'a2a-leads', 'wholesale-leads', 'price-drop-leads', 'eu-2-uk-a2a'];
const FeedScreen: React.FC<{ scroll: number; active: number }> = ({ scroll, active }) => {
  const rows = Array.from({ length: 14 }, (_, i) => LEADS[i % LEADS.length]);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', fontFamily: FONT, background: C.discordBg, color: C.discordText }}>
      <div style={{ width: 72, background: '#1e1f22', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 14, gap: 10 }}>
        <div style={{ width: 48, height: 48, borderRadius: 16, background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Img src={staticFile('logo.png')} style={{ width: 38, height: 38 }} />
        </div>
      </div>
      <div style={{ width: 230, background: '#2b2d31', padding: '16px 10px' }}>
        <div style={{ fontWeight: 800, color: '#fff', fontSize: 16, padding: '0 8px 16px', borderBottom: '1px solid #1f2023' }}>The Inner Circle</div>
        <div style={{ fontSize: 12, fontWeight: 800, color: C.discordMuted, letterSpacing: 1, margin: '16px 8px 6px' }}>LEADS</div>
        {CHANNELS.map((c, i) => (
          <div key={c} style={{ padding: '7px 10px', borderRadius: 6, fontSize: 15, color: i === active ? '#fff' : C.discordMuted, background: i === active ? '#404249' : 'transparent', marginBottom: 2, display: 'flex', justifyContent: 'space-between' }}>
            <span># {c}</span>
            {i !== active && <span style={{ width: 8, height: 8, borderRadius: 99, background: '#fff', alignSelf: 'center' }} />}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <div style={{ height: 50, display: 'flex', alignItems: 'center', fontWeight: 800, color: '#fff', fontSize: 16, borderBottom: '1px solid #26272b', padding: '0 24px', background: C.discordBg, position: 'relative', zIndex: 2 }}>
          # {CHANNELS[active]}
        </div>
        <div style={{ position: 'absolute', left: 24, right: 24, top: 64 - scroll }}>
          {rows.map((l, i) => (
            <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: 99, background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Img src={staticFile('logo.png')} style={{ width: 30, height: 30 }} />
              </div>
              <div style={{ flex: 1, background: C.discordEmbed, borderLeft: '4px solid #22c55e', borderRadius: 6, padding: '10px 14px' }}>
                <div style={{ color: C.discordLink, fontWeight: 800, fontSize: 15 }}>{l.title}</div>
                <div style={{ display: 'flex', gap: 26, marginTop: 8, fontSize: 13 }}>
                  <span>Buy £{l.buy.toFixed(2)}</span>
                  <span>Sell £{l.sell.toFixed(2)}</span>
                  <span style={{ color: '#4ade80', fontWeight: 800 }}>Profit £{l.profit.toFixed(2)}</span>
                  <span style={{ color: '#4ade80', fontWeight: 800 }}>ROI {l.roi}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', right: 16, bottom: 12, fontSize: 12, fontWeight: 700, letterSpacing: 1.5, color: '#888', border: '1px solid #444', borderRadius: 99, padding: '3px 10px', background: '#1e1f22', zIndex: 3 }}>EXAMPLE LEADS</div>
    </div>
  );
};
export const FeedScene: React.FC<{ theme: Theme; frames: number; headline: Headline }> = ({ theme, frames, headline }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const SW = wide ? 1420 : 990;
  const SH = ((800 + 46) * SW) / SCREEN_W;
  const CY = wide ? 770 : 1120;
  const CX = wide ? 960 : 540;
  const scroll = lerp(0, 700, P.in2(prog(f, 6, frames)) * 0.4 + prog(f, 6, frames) * 0.6);
  const active = Math.min(CHANNELS.length - 1, Math.floor(prog(f, 8, frames - 6) * CHANNELS.length));
  const rise = P.out4(prog(f, -8, 14));
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: CX - SW / 2, top: CY - SH / 2, transform: `perspective(2600px) rotateX(${(1 - rise) * 10}deg) translateY(${(1 - rise) * 60}px)` }}>
        <Browser width={SW} url="discord.com/channels/inner-circle">
          <FeedScreen scroll={scroll} active={active} />
        </Browser>
      </div>
      <AbsoluteFill style={{ top: wide ? 70 : 330, bottom: 'auto' }}>
        <div style={{ textAlign: 'center', fontFamily: FONT, fontSize: wide ? 22 : 26, fontWeight: 700, letterSpacing: 6, color: theme.accent, marginBottom: 14 }}>THE LEAD CHANNELS</div>
        <HeadlineChain theme={theme} size={wide ? 78 : 88} beats={[{ at: -6, lines: markup(headline, !wide) }]} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The week split into its lanes. */
export const LanesScene: React.FC<{ theme: Theme; lanes: { label: string; value: number }[]; headline: Headline }> = ({ theme, lanes, headline }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const max = Math.max(...lanes.map((l) => l.value), 1);
  const total = lanes.reduce((a, l) => a + l.value, 0);
  const W = wide ? 1200 : 920;
  const cardIn = P.out4(prog(f, -6, 10));
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text }}>
      <AbsoluteFill style={{ top: wide ? 90 : 340, bottom: 'auto' }}>
        <div style={{ textAlign: 'center', fontSize: wide ? 22 : 26, fontWeight: 700, letterSpacing: 6, color: theme.accent, marginBottom: 14 }}>LAST WEEK · BY LANE</div>
        <HeadlineChain theme={theme} size={wide ? 78 : 88} beats={[{ at: -6, lines: markup(headline, !wide) }]} />
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: (wide ? 1920 : 1080) / 2 - W / 2,
          top: wide ? 340 : 760,
          width: W,
          background: cardBg(theme),
          border: `2px solid ${cardBorder(theme)}`,
          borderRadius: 34,
          padding: '36px 44px',
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 60}px)`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.15)',
        }}
      >
        {lanes.map((l, i) => {
          const at = 8 + i * 9;
          const g = P.out4(prog(f, at, at + 26));
          return (
            <div key={l.label} style={{ marginBottom: i < lanes.length - 1 ? 28 : 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: wide ? 38 : 40, fontWeight: 800 }}>{l.label}</span>
                <span style={{ fontSize: wide ? 50 : 54, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{Math.round(l.value * g).toLocaleString('en-GB')}</span>
              </div>
              <div style={{ marginTop: 10, height: 22, borderRadius: 99, background: theme.name === 'light' ? '#ece4d6' : '#1e1e1e', overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(1.5, (l.value / max) * 100) * g}%`, height: '100%', borderRadius: 99, background: theme.accentGrad }} />
              </div>
            </div>
          );
        })}
        <div style={{ marginTop: 26, paddingTop: 18, borderTop: `3px solid ${theme.accent}`, display: 'flex', justifyContent: 'space-between', fontSize: wide ? 34 : 36, fontWeight: 800, opacity: P.out4(prog(f, 50, 62)) }}>
          <span>Total</span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>{total.toLocaleString('en-GB')}</span>
        </div>
        <div style={{ marginTop: 10, fontSize: 24, color: theme.textSoft, fontWeight: 600, opacity: P.out4(prog(f, 56, 68)) }}>Message counts from the Discord lead channels.</div>
      </div>
    </AbsoluteFill>
  );
};

/** LinkedIn end card: IC logo + URL (no price). */
export const BrandEndScene: React.FC<{ theme: Theme }> = ({ theme }) => {
  const f = useCurrentFrame();
  const { wide } = useFormat();
  const a = P.out4(prog(f, -6, 12));
  const b = P.out4(prog(f, 8, 22));
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text, alignItems: 'center', justifyContent: 'center' }}>
      <Img src={staticFile('logo.png')} style={{ width: wide ? 220 : 260, height: wide ? 220 : 260, opacity: a, transform: `scale(${lerp(0.85, 1, a)})`, filter: a < 0.99 ? `blur(${(1 - a) * 10}px)` : undefined }} />
      <div style={{ fontSize: wide ? 84 : 92, fontWeight: 900, letterSpacing: -2, marginTop: 30, opacity: a }}>The Inner Circle FBA</div>
      <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: wide ? 54 : 60, marginTop: 8, background: theme.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>theinnercirclefba.com</div>
      <div style={{ fontFamily: MONO, fontSize: 22, color: theme.textSoft, marginTop: 30, opacity: b }}>Leads · tools · the UK Ungate Database</div>
    </AbsoluteFill>
  );
};
