// Carousel slides — static 1080x1350 stills (rendered at 2x → 2160x2700) in the
// kit style: AiryBackground, Inter + Instrument Serif accents, IC gold, real-layout
// screens. A carousel is a CarouselDoc (JSON-able); render-carousel.mjs renders
// each slide with the CarouselSlide composition.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FONT, MONO, SERIF, THEMES, Theme } from '../kit/tokens';
import { AiryBackground } from '../kit/AiryBackground';
import { ScreenCard } from '../ads/template/screens';
import { ScreenId } from '../ads/template/spec';
import { FREE_CTA } from '../kit/FreeLeadCta';

export type Offer = { price: string; was: string; until: string; url: string; label: string };
export type Slide =
  | { type: 'cover'; eyebrow?: string; title: string; sub?: string; cta?: string }
  | { type: 'stat'; eyebrow?: string; big: string; label: string; sub?: string; bar?: { value: number; max: number } }
  | { type: 'list'; eyebrow?: string; title: string; items: { head: string; desc?: string; icon?: string }[] }
  | { type: 'breakdown'; eyebrow?: string; title: string; start: { label: string; pence: number }; lines: { label: string; pence: number; note?: string }[]; result: string; footnote?: string; showRoiOnPence?: number }
  | { type: 'columns'; eyebrow?: string; title: string; bars: { label: string; value: number; highlight?: boolean }[]; caption?: string }
  | { type: 'compare'; eyebrow?: string; title: string; cols: { name: string; what: string; pros: string[]; cons: string[] }[] }
  | { type: 'tool'; eyebrow?: string; title: string; bullets: string[]; screen?: ScreenId }
  | { type: 'lead'; eyebrow?: string; category: string; dateLabel: string; buy: number; sell: number; fees: number; profit: number; roi: number }
  | { type: 'text'; eyebrow?: string; title: string; body: string[] }
  | { type: 'offer'; title?: string; lines?: string[] }
  /** value-post end slide: free daily lead, no £ price */
  | { type: 'free'; title?: string; lines?: string[] };

export type CarouselDoc = { slug: string; theme?: 'light' | 'dark'; slides: Slide[]; offer: Offer };

const gbp = (p: number) => '£' + (p / 100).toFixed(2);

/** _serif accent_ / *gold* markup → spans (static). */
export const Rich: React.FC<{ text: string; theme: Theme; size: number; weight?: number }> = ({ text, theme, size, weight = 800 }) => {
  const parts = text.split(/(_[^_]+_|\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        const serif = p.startsWith('_');
        const gold = p.startsWith('*');
        if (!serif && !gold) return <span key={i} style={{ fontWeight: weight }}>{p}</span>;
        const t = p.slice(1, -1);
        return (
          <span
            key={i}
            style={{
              fontFamily: serif ? SERIF : FONT,
              fontStyle: serif ? 'italic' : 'normal',
              fontWeight: serif ? 400 : 900,
              fontSize: serif ? size * 1.12 : size,
              background: theme.accentGrad,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              paddingRight: serif ? size * 0.05 : 0,
            }}
          >
            {t}
          </span>
        );
      })}
    </>
  );
};

const card = (t: Theme): React.CSSProperties => ({
  background: t.name === 'light' ? 'rgba(255,255,255,0.86)' : 'rgba(20,20,20,0.9)',
  border: `2px solid ${t.name === 'light' ? '#e8dfcf' : C.borderHi}`,
  borderRadius: 30,
  boxShadow: t.name === 'light' ? '0 20px 50px rgba(60,40,0,0.08)' : '0 20px 50px rgba(0,0,0,0.4)',
});

const Eyebrow: React.FC<{ t: Theme; children: React.ReactNode }> = ({ t, children }) => (
  <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 6, color: t.accent, textTransform: 'uppercase' }}>{children}</div>
);
const Title: React.FC<{ t: Theme; text: string; size?: number }> = ({ t, text, size = 78 }) => (
  <div style={{ fontSize: size, lineHeight: 1.06, letterSpacing: -size * 0.025, marginTop: 14, color: t.text }}>
    <Rich text={text} theme={t} size={size} />
  </div>
);

const SlideBody: React.FC<{ s: Slide; t: Theme; offer: Offer }> = ({ s, t, offer }) => {
  switch (s.type) {
    case 'cover':
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 330 }}>
          {s.eyebrow && <Eyebrow t={t}>{s.eyebrow}</Eyebrow>}
          <Title t={t} text={s.title} size={116} />
          {s.sub && <div style={{ fontSize: 40, color: t.textSoft, marginTop: 34, lineHeight: 1.35, fontWeight: 500 }}>{s.sub}</div>}
          <div style={{ marginTop: 60, display: 'inline-block', fontSize: 30, fontWeight: 800, color: C.bg, background: t.accentGrad, borderRadius: 999, padding: '16px 34px' }}>{s.cta ?? 'Swipe →'}</div>
        </div>
      );
    case 'stat':
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 250 }}>
          {s.eyebrow && <Eyebrow t={t}>{s.eyebrow}</Eyebrow>}
          <div style={{ ...card(t), marginTop: 30, padding: '60px 56px' }}>
            <div style={{ fontSize: 210, fontWeight: 900, letterSpacing: -8, lineHeight: 1, fontVariantNumeric: 'tabular-nums', background: t.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.big}</div>
            <div style={{ fontSize: 50, fontWeight: 800, marginTop: 20, color: t.text }}>{s.label}</div>
            {s.bar && (
              <div style={{ marginTop: 34, height: 22, borderRadius: 99, background: t.name === 'light' ? '#ece4d6' : '#1e1e1e', overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(2, (s.bar.value / Math.max(1, s.bar.max)) * 100)}%`, height: '100%', background: t.accentGrad }} />
              </div>
            )}
            {s.sub && <div style={{ fontSize: 34, color: t.textSoft, marginTop: 26, lineHeight: 1.4, fontWeight: 500 }}>{s.sub}</div>}
          </div>
        </div>
      );
    case 'list':
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 210 }}>
          {s.eyebrow && <Eyebrow t={t}>{s.eyebrow}</Eyebrow>}
          <Title t={t} text={s.title} size={74} />
          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 22 }}>
            {s.items.map((it, i) => (
              <div key={i} style={{ ...card(t), padding: s.items.length > 4 ? '18px 28px' : '26px 30px', display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                <div style={{ width: 66, height: 66, borderRadius: 18, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: it.icon ? 34 : 32, fontWeight: 900, color: t.accent, background: t.name === 'light' ? '#f6eed8' : '#2a2410', border: `2px solid ${t.accent}55` }}>{it.icon ?? i + 1}</div>
                <div>
                  <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.2, color: t.text }}><Rich text={it.head} theme={t} size={38} /></div>
                  {it.desc && <div style={{ fontSize: 30, color: t.textSoft, marginTop: 8, lineHeight: 1.4, fontWeight: 500 }}>{it.desc}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    case 'breakdown': {
      const total = s.start.pence - s.lines.reduce((a, l) => a + l.pence, 0);
      const roi = s.showRoiOnPence ? (total * 100) / s.showRoiOnPence : null;
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 200 }}>
          {s.eyebrow && <Eyebrow t={t}>{s.eyebrow}</Eyebrow>}
          <Title t={t} text={s.title} size={72} />
          <div style={{ ...card(t), marginTop: 34, padding: '34px 40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 14 }}>
              <span style={{ fontSize: 38, fontWeight: 700, color: t.textSoft }}>{s.start.label}</span>
              <span style={{ fontSize: 64, fontWeight: 900, color: t.text, fontVariantNumeric: 'tabular-nums' }}>{gbp(s.start.pence)}</span>
            </div>
            {s.lines.map((l) => (
              <div key={l.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderTop: `2px solid ${t.name === 'light' ? '#ece4d6' : C.border}` }}>
                <span style={{ fontSize: 34, color: t.textSoft, fontWeight: 600 }}>
                  {l.label}
                  {l.note && <div style={{ fontSize: 25, fontWeight: 500, opacity: 0.8, marginTop: 4 }}>{l.note}</div>}
                </span>
                <span style={{ fontSize: 36, fontWeight: 800, color: C.red, fontVariantNumeric: 'tabular-nums' }}>−{gbp(l.pence)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 20, borderTop: `3px solid ${t.accent}` }}>
              <span style={{ fontSize: 40, fontWeight: 800, color: t.text }}>{s.result}</span>
              <span style={{ fontSize: 76, fontWeight: 900, color: C.green, fontVariantNumeric: 'tabular-nums' }}>
                {gbp(total)}
                {roi !== null && <span style={{ fontSize: 36, color: t.textSoft, marginLeft: 14 }}>{Math.round(roi)}% ROI</span>}
              </span>
            </div>
          </div>
          {s.footnote && <div style={{ fontSize: 26, color: t.textSoft, marginTop: 22, lineHeight: 1.4 }}>{s.footnote}</div>}
        </div>
      );
    }
    case 'columns': {
      const max = Math.max(...s.bars.map((b) => b.value), 1);
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 220 }}>
          {s.eyebrow && <Eyebrow t={t}>{s.eyebrow}</Eyebrow>}
          <Title t={t} text={s.title} size={74} />
          <div style={{ ...card(t), marginTop: 40, padding: '40px 34px 26px', height: 620, display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              {s.bars.map((b) => (
                <div key={b.label} style={{ width: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  <div style={{ fontSize: 30, fontWeight: 900, marginBottom: 10, color: b.highlight ? t.accent : t.textSoft, fontVariantNumeric: 'tabular-nums' }}>{b.value.toLocaleString('en-GB')}</div>
                  <div style={{ width: 84, height: (b.value / max) * 420, borderRadius: 14, background: b.highlight ? t.accentGrad : t.name === 'light' ? '#cfc4b0' : '#3a3a3a' }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
              {s.bars.map((b) => (
                <div key={b.label} style={{ width: 110, textAlign: 'center', fontSize: 28, fontWeight: 700, color: t.textSoft }}>{b.label}</div>
              ))}
            </div>
          </div>
          {s.caption && <div style={{ fontSize: 38, fontWeight: 700, marginTop: 30, color: t.text }}><Rich text={s.caption} theme={t} size={38} /></div>}
        </div>
      );
    }
    case 'compare':
      return (
        <div style={{ position: 'absolute', left: 70, right: 70, top: 200 }}>
          {s.eyebrow && <Eyebrow t={t}>{s.eyebrow}</Eyebrow>}
          <Title t={t} text={s.title} size={70} />
          <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {s.cols.map((c) => (
              <div key={c.name} style={{ ...card(t), padding: '24px 30px' }}>
                <div style={{ fontSize: 40, fontWeight: 900, color: t.text }}>{c.name}</div>
                <div style={{ fontSize: 27, color: t.textSoft, marginTop: 6, lineHeight: 1.35 }}>{c.what}</div>
                <div style={{ display: 'flex', gap: 22, marginTop: 14 }}>
                  <div style={{ flex: 1, fontSize: 26, lineHeight: 1.45, color: t.text }}>{c.pros.map((p) => <div key={p}>✓ {p}</div>)}</div>
                  <div style={{ flex: 1, fontSize: 26, lineHeight: 1.45, color: t.textSoft }}>{c.cons.map((p) => <div key={p}>✕ {p}</div>)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    case 'tool':
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 210 }}>
          {s.eyebrow && <Eyebrow t={t}>{s.eyebrow}</Eyebrow>}
          <Title t={t} text={s.title} size={80} />
          <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {s.bullets.map((b) => (
              <div key={b} style={{ fontSize: 31, lineHeight: 1.32, color: t.text, display: 'flex', gap: 16 }}>
                <span style={{ color: t.accent, fontWeight: 900 }}>→</span>
                <span>{b}</span>
              </div>
            ))}
          </div>
          {s.screen && (
            <div style={{ position: 'absolute', left: 30, top: 420, transform: 'perspective(2200px) rotateX(10deg)', transformOrigin: '50% 0%' }}>
              <ScreenCard id={s.screen} width={860} />
            </div>
          )}
        </div>
      );
    case 'lead': {
      const roi = s.roi;
      const R = 110;
      const circ = 2 * Math.PI * R;
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 210 }}>
          <Eyebrow t={t}>{s.eyebrow ?? `${s.dateLabel} · PRODUCT HIDDEN`}</Eyebrow>
          <div style={{ ...card(t), marginTop: 26, padding: '30px 34px', display: 'flex', gap: 26, alignItems: 'center' }}>
            <div style={{ width: 150, height: 150, borderRadius: 22, background: 'linear-gradient(150deg, #f3d9e6, #c9a7e0 50%, #8fb8e8)', filter: 'blur(1px)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'inline-block', fontSize: 28, fontWeight: 800, color: t.accent, border: `2px solid ${t.accent}`, borderRadius: 99, padding: '5px 16px' }}>{s.category}</div>
              <div style={{ marginTop: 18, height: 26, width: '90%', borderRadius: 8, background: t.name === 'light' ? '#2a2620' : '#e6e6e6', opacity: 0.85 }} />
              <div style={{ marginTop: 10, height: 26, width: '60%', borderRadius: 8, background: t.name === 'light' ? '#2a2620' : '#e6e6e6', opacity: 0.85 }} />
            </div>
          </div>
          <div style={{ ...card(t), marginTop: 26, padding: '30px 38px' }}>
            {[
              ['Buy', gbp(s.buy), t.text],
              ['Sells on Amazon', gbp(s.sell), t.text],
              ['Est. fees', '−' + gbp(s.fees), C.red],
            ].map(([k, v, col]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: `2px solid ${t.name === 'light' ? '#ece4d6' : C.border}` }}>
                <span style={{ fontSize: 38, color: t.textSoft, fontWeight: 600 }}>{k}</span>
                <span style={{ fontSize: 46, fontWeight: 900, color: col, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
              <div>
                <div style={{ fontSize: 34, fontWeight: 700, color: t.textSoft }}>Profit</div>
                <div style={{ fontSize: 120, fontWeight: 900, color: C.green, letterSpacing: -4, lineHeight: 1 }}>{gbp(s.profit)}</div>
              </div>
              <div style={{ position: 'relative', width: 250, height: 250 }}>
                <svg width={250} height={250} style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx={125} cy={125} r={R} fill="none" stroke={t.name === 'light' ? '#ece4d6' : C.borderHi} strokeWidth={22} />
                  <circle cx={125} cy={125} r={R} fill="none" stroke={C.green} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - Math.min(1, roi / 100))} />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 62, fontWeight: 900, color: t.text }}>{Math.round(roi)}%</span>
                  <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: 3, color: t.textSoft }}>ROI</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    case 'text':
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 380 }}>
          {s.eyebrow && <Eyebrow t={t}>{s.eyebrow}</Eyebrow>}
          <Title t={t} text={s.title} size={96} />
          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 22 }}>
            {s.body.map((b) => (
              <div key={b} style={{ fontSize: 38, lineHeight: 1.4, color: t.textSoft, fontWeight: 500 }}><Rich text={b} theme={t} size={38} weight={600} /></div>
            ))}
          </div>
        </div>
      );
    case 'free':
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 230 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Img src={staticFile('logo.png')} style={{ width: 96, height: 96 }} />
            <span style={{ fontSize: 40, fontWeight: 900, color: t.text }}>The Inner Circle FBA</span>
          </div>
          <Title t={t} text={s.title ?? 'See a real lead, _every day._'} size={88} />
          {s.lines && (
            <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {s.lines.map((l) => (
                <div key={l} style={{ fontSize: 34, color: t.textSoft, fontWeight: 600 }}>✓ {l}</div>
              ))}
            </div>
          )}
          <div style={{ ...card(t), marginTop: 40, padding: '38px 40px' }}>
            <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 6, color: t.accent }}>FREE TIER</div>
            <div style={{ fontSize: 84, fontWeight: 900, letterSpacing: -3, color: t.text, lineHeight: 1.05, marginTop: 10 }}>{FREE_CTA.line1}</div>
            <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 92, lineHeight: 1.05, background: t.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', paddingRight: 8 }}>{FREE_CTA.line2}</div>
            <div style={{ fontSize: 30, color: t.textSoft, marginTop: 14, fontWeight: 600 }}>No card · Discord sign-in only</div>
          </div>
          <div style={{ marginTop: 34, display: 'inline-block', fontSize: 40, fontWeight: 900, color: C.bg, background: t.accentGrad, borderRadius: 22, padding: '24px 46px' }}>{FREE_CTA.button}</div>
          <div style={{ fontSize: 30, color: t.textSoft, marginTop: 18, fontWeight: 600 }}>{FREE_CTA.url}</div>
        </div>
      );
    case 'offer':
      return (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 230 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Img src={staticFile('logo.png')} style={{ width: 96, height: 96 }} />
            <span style={{ fontSize: 40, fontWeight: 900, color: t.text }}>The Inner Circle FBA</span>
          </div>
          <Title t={t} text={s.title ?? 'Leads + Tools, _one membership._'} size={88} />
          {s.lines && (
            <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {s.lines.map((l) => (
                <div key={l} style={{ fontSize: 34, color: t.textSoft, fontWeight: 600 }}>✓ {l}</div>
              ))}
            </div>
          )}
          <div style={{ ...card(t), marginTop: 40, padding: '34px 40px' }}>
            <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 6, color: t.accent }}>{offer.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 8 }}>
              <span style={{ fontSize: 150, fontWeight: 900, letterSpacing: -5, color: t.text, lineHeight: 1 }}>{offer.price}</span>
              <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 74, background: t.accentGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>/mo</span>
            </div>
            <div style={{ fontSize: 32, color: t.textSoft, marginTop: 12, fontWeight: 600 }}>
              <s>{offer.was}</s> public price · new members until {offer.until}
            </div>
          </div>
          <div style={{ marginTop: 34, display: 'inline-block', fontSize: 40, fontWeight: 900, color: C.bg, background: t.accentGrad, borderRadius: 22, padding: '24px 46px' }}>Link in bio →</div>
          <div style={{ fontSize: 30, color: t.textSoft, marginTop: 18, fontWeight: 600 }}>{offer.url}</div>
        </div>
      );
  }
};

export const CarouselSlide: React.FC<{ doc: CarouselDoc; index: number }> = ({ doc, index }) => {
  const t = THEMES[doc.theme ?? 'light'];
  const s = doc.slides[index];
  const n = doc.slides.length;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: t.text }}>
      <AiryBackground theme={t} speed={0} />
      <div style={{ position: 'absolute', left: 80, right: 80, top: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Img src={staticFile('logo.png')} style={{ width: 54, height: 54 }} />
          <span style={{ fontSize: 26, fontWeight: 900, letterSpacing: 3, color: t.text }}>THE INNER CIRCLE FBA</span>
        </div>
        <span style={{ fontSize: 26, fontWeight: 800, color: t.textSoft, fontFamily: MONO }}>{index + 1} / {n}</span>
      </div>
      {s && <SlideBody s={s} t={t} offer={doc.offer} />}
      <div style={{ position: 'absolute', left: 80, right: 80, bottom: 60, display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 700, color: t.textSoft }}>
        <span>{index === 0 ? '💾 Save this for later' : index === n - 1 ? '' : 'theinnercirclefba.com'}</span>
        <span>{index < n - 1 ? 'Swipe →' : ''}</span>
      </div>
    </AbsoluteFill>
  );
};
