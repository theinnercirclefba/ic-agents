// Lead of the Day v3 beats: the animated sales-per-month beat and the DM-hero comment CTA.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { icons } from 'lucide-react';
import { C, FONT, SERIF } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { EX } from '../explainer/Backdrop';

const inP = (f: number, a = 0, d = 14) => P.out4(prog(f, a, a + d));
const pop = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8)) });

/** Count-up "24" + "sales / month" + a rising sparkline (+ source tag). */
export const SalesBeat: React.FC<{ n: number; tag: string; frames: number }> = ({ n, tag, frames }) => {
  const f = useCurrentFrame();
  const count = Math.round(lerp(0, n, P.out4(prog(f, 4, 34))));
  const k = pop(f, 0, 16);
  const draw = P.inOut3 ? P.inOut3(prog(f, 8, Math.min(frames - 6, 44))) : prog(f, 8, 44);
  // gently rising, slightly noisy sparkline (illustrative shape only, not data)
  const pts = Array.from({ length: 24 }, (_, i) => [i * 34, 240 - (i / 23) * 160 - Math.sin(i * 1.7) * 18 - Math.cos(i * 0.9) * 10]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  const area = `${d} L${pts[pts.length - 1][0]},280 L0,280 Z`;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: 'center' }}>
      <div style={{ position: 'absolute', left: 72, right: 72, top: 330, fontSize: 60, fontWeight: 900, letterSpacing: -2, color: EX.ink, opacity: inP(f) }}>
        How fast <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite }}>it sells</span>
      </div>
      <div style={{ position: 'absolute', top: 520, width: '100%', textAlign: 'center', transform: `scale(${k})` }}>
        <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 18 }}>
          <span style={{ fontSize: 300, fontWeight: 900, letterSpacing: -12, lineHeight: 1, fontVariantNumeric: 'tabular-nums', background: `linear-gradient(180deg, ${EX.goldLite}, ${EX.gold})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: `drop-shadow(0 0 40px ${C.gold}55)` }}>
            {count}
          </span>
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, color: EX.ink, letterSpacing: -1.5, marginTop: -10 }}>
          sales <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: EX.goldLite }}>/ month</span>
        </div>
      </div>
      <svg width={782} height={290} style={{ position: 'absolute', top: 960, left: 149, overflow: 'visible' }}>
        <defs>
          <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.green} stopOpacity={0.35} />
            <stop offset="100%" stopColor={C.green} stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#sg)" opacity={draw} />
        <path d={d} fill="none" stroke={C.green} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} style={{ filter: `drop-shadow(0 0 12px ${C.green})` }} />
        {draw > 0.97 && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={14} fill={C.green} style={{ filter: `drop-shadow(0 0 16px ${C.green})` }} />}
      </svg>
      <div style={{ position: 'absolute', top: 1270, fontSize: 24, fontWeight: 800, letterSpacing: 4, color: EX.soft, opacity: inP(f, 20) }}>{tag.toUpperCase()}</div>
    </AbsoluteFill>
  );
};

/** CTA hero: type LEAD → send → DM notification → opens into a big DM thread with the source link. */
export const DmCta: React.FC<{ keyword?: string; frames: number; dateLabel: string }> = ({ keyword = 'LEAD', frames, dateLabel }) => {
  const f = useCurrentFrame();
  const head = inP(f, 0, 12);
  const typeStart = 10;
  const typed = Math.max(0, Math.min(keyword.length, Math.floor((f - typeStart) / 4)));
  const sendAt = typeStart + keyword.length * 4 + 5;
  const sent = f >= sendAt;
  const press = f >= sendAt && f < sendAt + 4;
  const notifAt = sendAt + 12;
  const openAt = notifAt + 22;
  const notif = pop(f, notifAt, 14);
  const open = P.out4(prog(f, openAt, openAt + 16));
  const msg1 = pop(f, openAt + 10, 14);
  const msg2 = pop(f, openAt + 20, 14);
  const glow = 0.5 + 0.5 * Math.sin(f / 6);
  // secondary line: fades in after the DM's link card lands (smaller than the hero CTA)
  const sec = P.out4(prog(f, openAt + 40, openAt + 56));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* headline */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 258, textAlign: 'center', opacity: head, transform: `translateY(${(1 - head) * -30}px)` }}>
        <div style={{ fontSize: 100, fontWeight: 900, letterSpacing: -3, color: EX.ink, lineHeight: 1 }}>
          Comment <span style={{ color: EX.goldLite }}>“{keyword}”</span>
        </div>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 56, color: EX.goldLite, marginTop: 6 }}>we’ll DM you the link</div>
        <div style={{ display: 'inline-block', marginTop: 12, padding: '8px 22px', borderRadius: 999, border: `2px solid ${EX.gold}`, background: 'rgba(212,175,55,0.14)', color: EX.ink, fontSize: 30, fontWeight: 900 }}>Lead of the Day · {dateLabel}</div>
      </div>
      {/* comment box (shrinks away as the DM opens) */}
      <div style={{ position: 'absolute', left: 110, right: 110, top: 560, opacity: 1 - open, transform: `scale(${1 - open * 0.15}) translateY(${open * 60}px)` }}>
        <div style={{ borderRadius: 32, background: '#16130f', border: `1.5px solid ${EX.cardBorder}`, padding: '24px 26px', boxShadow: '0 40px 100px rgba(0,0,0,0.6)' }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: EX.soft, marginBottom: 16 }}>Add a comment</div>
          {sent && (
            <div style={{ display: 'flex', gap: 14, marginBottom: 16, transform: `scale(${pop(f, sendAt + 1, 10)})`, transformOrigin: 'left center' }}>
              <div style={{ width: 52, height: 52, borderRadius: 99, background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})` }} />
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: EX.goldLite }}>you</div>
                <div style={{ fontSize: 34, fontWeight: 900, color: EX.ink }}>{keyword}</div>
              </div>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', borderRadius: 999, background: '#0b0a08', border: `3px solid ${typed > 0 && !sent ? EX.gold : '#2a2620'}` }}>
            <span style={{ flex: 1, fontSize: 40, fontWeight: 800, color: typed > 0 && !sent ? EX.ink : EX.soft }}>
              {sent ? 'Comment sent' : typed > 0 ? keyword.slice(0, typed) : 'Add a comment…'}
              {!sent && typed < keyword.length && f % 14 < 8 ? <span style={{ color: EX.goldLite }}>|</span> : null}
            </span>
            <div style={{ width: 70, height: 70, borderRadius: 99, background: typed === keyword.length && !sent ? `linear-gradient(135deg, ${C.goldLite}, ${C.gold})` : '#2a2620', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press ? 0.85 : 1})` }}>
              <icons.Send size={34} color={typed === keyword.length && !sent ? '#1a1406' : EX.soft} />
            </div>
          </div>
        </div>
      </div>
      {/* notification banner (slides down, then expands into the DM) */}
      <div
        style={{
          position: 'absolute',
          left: lerp(70, 60, open),
          right: lerp(70, 60, open),
          top: lerp(170 + (1 - notif) * -200, 540, open),
          height: lerp(150, 660, open),
          borderRadius: lerp(30, 40, open),
          background: 'rgba(26,22,16,0.97)',
          border: `2px solid ${EX.gold}`,
          boxShadow: `0 40px 100px rgba(0,0,0,0.65), 0 0 ${40 + glow * 30}px ${C.gold}55`,
          opacity: notif > 0.02 ? 1 : 0,
          overflow: 'hidden',
        }}
      >
        {/* header row: works as the banner AND as the DM header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '24px 26px', borderBottom: open > 0.5 ? `1px solid ${EX.cardBorder}` : 'none' }}>
          <div style={{ width: 80, height: 80, borderRadius: 22, background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <icons.MessageCircle size={46} color="#1a1406" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: EX.ink }}>The Inner Circle</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: EX.goldLite }}>{open > 0.5 ? 'Direct message' : 'sent you a message · now'}</div>
          </div>
        </div>
        {/* DM thread */}
        <div style={{ padding: '30px 28px', opacity: open }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 22 }}>
            <div style={{ padding: '14px 22px', borderRadius: 24, background: '#2a2620', fontSize: 34, fontWeight: 800, color: EX.ink }}>{keyword}</div>
          </div>
          <div style={{ maxWidth: 820, padding: '22px 26px', borderRadius: 28, background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})`, color: '#1a1406', fontSize: 42, fontWeight: 900, lineHeight: 1.15, transform: `scale(${msg1})`, transformOrigin: 'left top', opacity: msg1 > 0.02 ? 1 : 0, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            Here are our recent free leads, find this one:{' '}
            <span style={{ whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              {dateLabel} <icons.ArrowRight size={40} strokeWidth={3} />
            </span>
          </div>
          <div style={{ marginTop: 22, borderRadius: 26, border: `2px solid ${EX.gold}`, background: '#0f0d0a', padding: '22px 26px', display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${msg2})`, transformOrigin: 'left top', opacity: msg2 > 0.02 ? 1 : 0 }}>
            <icons.Link size={44} color={EX.goldLite} />
            <div>
              <div style={{ fontSize: 36, fontWeight: 900, color: EX.ink }}>theinnercirclefba.com/leads</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: EX.soft }}>Recent free leads, by date</div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1236, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: sec, transform: `translateY(${(1 - sec) * 16}px)` }}>
        <icons.Users size={30} color={EX.soft} />
        <span style={{ fontSize: 32, fontWeight: 700, color: EX.soft }}>
          New free lead every day in our <span style={{ color: EX.ink, fontWeight: 800 }}>Discord</span>
        </span>
      </div>
    </AbsoluteFill>
  );
};
