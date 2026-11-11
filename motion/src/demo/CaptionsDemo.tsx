// Captions demo (@remotion/captions, MIT-licensed Remotion package).
// TikTok-style word-highlight captions from a Caption[] JSON. The sample below
// is hand-timed; real timings would come from tools/transcribe.mjs (whisper.cpp
// via @remotion/install-whisper-cpp — not run yet, it downloads the binary and a
// model). DEMO ONLY: not wired into any ad, renderer or queue.
import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { createTikTokStyleCaptions } from '@remotion/captions';
import type { Caption } from '@remotion/captions';
import { AiryBackground } from '../kit/AiryBackground';
import { C, FONT, THEMES } from '../kit/tokens';
import sample from './sample-captions.json';

const SWITCH_MS = 1100; // group words into pages roughly this long

const Page: React.FC<{ page: ReturnType<typeof createTikTokStyleCaptions>['pages'][number] }> = ({ page }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = page.startMs + (f / fps) * 1000;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 90px' }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.1, textAlign: 'center', letterSpacing: -2, whiteSpace: 'pre-wrap' }}>
        {page.tokens.map((t, i) => {
          const active = nowMs >= t.fromMs && nowMs < t.toMs;
          return (
            <React.Fragment key={i}>
              {t.text.startsWith(' ') ? ' ' : ''}
              <span style={{ color: active ? C.gold : '#141414', transform: active ? 'scale(1.06)' : undefined, display: 'inline-block' }}>{t.text.trimStart()}</span>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const CAPTIONS_DURATION = 30 * 7;

export const CaptionsDemo: React.FC = () => {
  const { fps } = useVideoConfig();
  const { pages } = useMemo(() => createTikTokStyleCaptions({ captions: sample as Caption[], combineTokensWithinMilliseconds: SWITCH_MS }), []);
  return (
    <AbsoluteFill>
      <AiryBackground theme={THEMES.light} />
      {pages.map((p, i) => {
        const from = Math.round((p.startMs / 1000) * fps);
        const next = pages[i + 1];
        const end = next ? Math.round((next.startMs / 1000) * fps) : CAPTIONS_DURATION;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, end - from)}>
            <Page page={p} />
          </Sequence>
        );
      })}
      <div style={{ position: 'absolute', bottom: 120, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 26, letterSpacing: 4, color: C.t3 }}>CAPTIONS DEMO · SAMPLE TIMINGS</div>
    </AbsoluteFill>
  );
};
