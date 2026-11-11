// Lead of the Day extras: voice-synced captions (with spoken-number → digits mapping) and the
// illustrated "comment LEAD → get it in your DMs" CTA.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { icons } from 'lucide-react';
import { C, FONT, SERIF } from '../kit/tokens';
import { P, prog } from '../kit/motion';
import { EX } from '../explainer/Backdrop';

export type Word = { text: string; start: number; end: number };
const FPS = 30;
const inP = (f: number, a = 0, d = 14) => P.out4(prog(f, a, a + d));
const pop = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8)) });

// compare case-insensitively, ignoring only TRAILING punctuation (quotes stay significant, so '"lead"' ≠ 'lead:')
const bare = (s: string) => s.toLowerCase().replace(/[.,!?;:]+$/, '');

/** Replace spoken sequences with display text: "seventeen pounds forty-eight" → "£17.48". */
export const mapWords = (words: Word[], map: { from: string; to: string }[]): Word[] => {
  const out: Word[] = [];
  for (let i = 0; i < words.length; i++) {
    const hit = map.find((m) => m.from.split(' ').every((p, k) => words[i + k] && bare(words[i + k].text) === bare(p)));
    if (hit) {
      const n = hit.from.split(' ').length;
      const last = words[i + n - 1].text;
      const trail = (last.match(/[.,!?;:]+$/) || [''])[0];
      out.push({ text: hit.to + trail, start: words[i].start, end: words[i + n - 1].end });
      i += n - 1;
    } else out.push(words[i]);
  }
  return out;
};

type Page = { words: (Word & { i: number })[]; start: number };
const paginate = (words: Word[]): Page[] => {
  const pages: Page[] = [];
  let cur: Page | null = null;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (!cur || cur.words.length >= 4 || (prev && /[.?!,:;]$/.test(prev.text)) || (prev && w.start - prev.end > 0.35)) {
      if (cur) pages.push(cur);
      cur = { words: [], start: w.start };
    }
    cur!.words.push({ ...w, i });
  });
  if (cur) pages.push(cur);
  return pages;
};

export const VoiceCaptions: React.FC<{ words: Word[]; map?: { from: string; to: string }[] }> = ({ words, map = [] }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const shown = React.useMemo(() => mapWords(words, map), [words, map]);
  const pages = React.useMemo(() => paginate(shown), [shown]);
  const idx = pages.findIndex((p, i) => t >= p.start - 0.05 && t < (pages[i + 1]?.start ?? p.words[p.words.length - 1].end + 0.6) - 0.05);
  const page = pages[idx];
  if (!page) return null;
  const k = P.out4(prog(f, page.start * FPS - 2, page.start * FPS + 4));
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top: 1340, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 68, lineHeight: 1.12, letterSpacing: -1.5, opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
      {page.words.map((w) => {
        const active = t >= w.start && t < w.end + 0.05;
        return (
          <span key={w.i} style={{ display: 'inline-block', margin: '0 10px', color: active ? EX.goldLite : t >= w.start ? EX.ink : 'rgba(244,239,228,0.55)', transform: `scale(${active ? 1.08 : 1})`, textShadow: active ? `0 0 26px ${EX.gold}99, 0 4px 18px rgba(0,0,0,0.8)` : '0 4px 18px rgba(0,0,0,0.85)' }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/** Illustrated CTA: a comment box types LEAD → sends → a DM with today's lead link slides in. */
export const CommentCta: React.FC<{ keyword?: string; frames: number }> = ({ keyword = 'LEAD', frames }) => {
  const f = useCurrentFrame();
  const head = inP(f, 0, 14);
  const typeStart = 14;
  const typed = Math.max(0, Math.min(keyword.length, Math.floor((f - typeStart) / 4)));
  const sendAt = typeStart + keyword.length * 4 + 6;
  const sent = f >= sendAt;
  const posted = pop(f, sendAt + 2, 12);
  const dmAt = Math.min(frames - 40, sendAt + 22);
  const dm = pop(f, dmAt, 16);
  const press = f >= sendAt && f < sendAt + 4;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: head, transform: `translateY(${(1 - head) * -30}px)` }}>
        <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: -3, color: EX.ink, lineHeight: 1 }}>
          Comment <span style={{ color: EX.goldLite }}>“{keyword}”</span>
        </div>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 62, color: EX.goldLite, marginTop: 10 }}>and we’ll DM you the lead</div>
      </div>
      {/* comment sheet */}
      <div style={{ position: 'absolute', left: 90, right: 90, top: 560, borderRadius: 34, background: '#16130f', border: `1.5px solid ${EX.cardBorder}`, padding: '26px 28px', boxShadow: '0 40px 100px rgba(0,0,0,0.6)', opacity: inP(f, 4, 12), transform: `translateY(${(1 - inP(f, 4, 14)) * 60}px)` }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: EX.soft, marginBottom: 18 }}>Comments</div>
        {/* anonymous placeholder rows: no invented usernames or comments */}
        {[0, 1].map((i) => (
          <div key={i} style={{ display: 'flex', gap: 16, marginBottom: 18, opacity: 0.5 }}>
            <div style={{ width: 54, height: 54, borderRadius: 99, background: '#2a2620' }} />
            <div style={{ flex: 1, paddingTop: 6 }}>
              <div style={{ width: [140, 110][i], height: 16, borderRadius: 8, background: '#2a2620' }} />
              <div style={{ width: [300, 220][i], height: 22, borderRadius: 10, background: '#221e18', marginTop: 10 }} />
            </div>
          </div>
        ))}
        {posted > 0.01 && (
          <div style={{ display: 'flex', gap: 16, marginBottom: 18, transform: `scale(${posted})`, transformOrigin: 'left center' }}>
            <div style={{ width: 54, height: 54, borderRadius: 99, background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})` }} />
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: EX.goldLite }}>you</div>
              <div style={{ fontSize: 30, fontWeight: 800, color: EX.ink }}>{keyword}</div>
            </div>
          </div>
        )}
        {/* input */}
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 999, background: '#0b0a08', border: `2px solid ${typed > 0 && !sent ? EX.gold : '#2a2620'}` }}>
          <span style={{ flex: 1, fontSize: 32, fontWeight: 700, color: typed > 0 && !sent ? EX.ink : EX.soft }}>
            {sent ? 'Add a comment…' : typed > 0 ? keyword.slice(0, typed) : 'Add a comment…'}
            {!sent && typed < keyword.length && f % 16 < 9 && f > typeStart - 6 ? <span style={{ color: EX.goldLite }}>|</span> : null}
          </span>
          <div style={{ width: 58, height: 58, borderRadius: 99, background: typed === keyword.length && !sent ? `linear-gradient(135deg, ${C.goldLite}, ${C.gold})` : '#2a2620', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press ? 0.88 : 1})` }}>
            <icons.Send size={28} color={typed === keyword.length && !sent ? '#1a1406' : EX.soft} />
          </div>
        </div>
      </div>
      {/* DM arrives */}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1030, borderRadius: 30, background: 'rgba(28,24,18,0.96)', border: `2px solid ${EX.gold}`, padding: '22px 26px', display: 'flex', gap: 20, alignItems: 'center', boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 50px ${C.gold}44`, transform: `translateY(${(1 - dm) * -120}px) scale(${0.9 + dm * 0.1})`, opacity: dm > 0.02 ? 1 : 0 }}>
        <div style={{ width: 76, height: 76, borderRadius: 20, background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <icons.MessageCircle size={44} color="#1a1406" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 3, color: EX.goldLite }}>THE INNER CIRCLE · DM</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: EX.ink, lineHeight: 1.2 }}>Here’s today’s lead + the link</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: EX.soft }}>theinnercirclefba.com/links</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', fontSize: 26, fontWeight: 700, color: EX.soft, opacity: dm }}>or tap the link in bio</div>
    </AbsoluteFill>
  );
};
