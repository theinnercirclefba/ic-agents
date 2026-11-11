// IC video effects registry + compositions.
//   <Effect>          one effect: props { effect, src, frames, c }
//   <EffectsShowcase> every effect in both input modes (footage + faceless), labelled
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { C, FONT } from '../kit/tokens';
import { P, prog } from '../kit/motion';
import { ChecklistFx, CouchWall, DigitalZoom, FrameBreak, HeadlineWall, Orbit, PhoneMockupFx, UIWorld, ZoomThrough } from './effectsA';
import type { FxP } from './effectsA';
import { ChartGrow, CoverStory, DoodleBot, GlassType, GreenScreen, PaperCut, PullBack, Vertigo } from './effectsB';
import type { Src } from './source';

export const EFFECTS: { id: string; n: number; name: string; C: React.FC<FxP> }[] = [
  { id: 'orbit', n: 1, name: 'Orbit', C: Orbit },
  { id: 'couchWall', n: 2, name: 'Couch wall', C: CouchWall },
  { id: 'uiWorld', n: 3, name: 'UI world', C: UIWorld },
  { id: 'frameBreak', n: 4, name: 'Frame break', C: FrameBreak },
  { id: 'digitalZoom', n: 5, name: 'Digital zoom', C: DigitalZoom },
  { id: 'phoneMockup', n: 6, name: 'Phone mockup', C: PhoneMockupFx },
  { id: 'checklist', n: 7, name: 'Checklist', C: ChecklistFx },
  { id: 'headlineWall', n: 8, name: 'Headline wall', C: HeadlineWall },
  { id: 'zoomThrough', n: 9, name: 'Zoom-through cut', C: ZoomThrough },
  { id: 'chartGrow', n: 10, name: 'Chart grow', C: ChartGrow },
  { id: 'pullBack', n: 11, name: 'Pull-back reveal', C: PullBack },
  { id: 'greenScreen', n: 12, name: 'Green screen', C: GreenScreen },
  { id: 'paperCut', n: 13, name: 'Paper cut', C: PaperCut },
  { id: 'doodleBot', n: 14, name: 'Doodle bot', C: DoodleBot },
  { id: 'vertigo', n: 15, name: 'Vertigo', C: Vertigo },
  { id: 'coverStory', n: 16, name: 'Cover story', C: CoverStory },
  { id: 'glassType', n: 17, name: 'Glass type', C: GlassType },
];

export type EffectProps = { effect: string; src: Src; frames: number; c?: any };

export const Effect: React.FC<EffectProps> = ({ effect, src, frames, c }) => {
  const e = EFFECTS.find((x) => x.id === effect);
  if (!e) throw new Error(`unknown effect "${effect}" (have: ${EFFECTS.map((x) => x.id).join(', ')})`);
  return <e.C src={src} frames={frames} c={c} />;
};

export const SHOW_SEG = 66;
const FOOTAGE: Src = { kind: 'footage', id: 'rory-aisle' };
const SCREEN: Src = { kind: 'screen', screen: 'profit' };

const Label: React.FC<{ n: number; name: string; mode: string }> = ({ n, name, mode }) => {
  const f = useCurrentFrame();
  const k = P.out4(prog(f, 0, 8));
  return (
    <div style={{ position: 'absolute', left: 50, top: 150, display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT, opacity: k, transform: `translateY(${(1 - k) * -20}px)` }}>
      <span style={{ fontSize: 30, fontWeight: 900, color: '#1a1406', background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold})`, borderRadius: 12, padding: '6px 14px' }}>{String(n).padStart(2, '0')}</span>
      <span style={{ fontSize: 40, fontWeight: 900, color: '#fff', textShadow: '0 3px 12px rgba(0,0,0,0.8)' }}>{name}</span>
      <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: 4, color: C.goldLite, textShadow: '0 3px 12px rgba(0,0,0,0.8)' }}>{mode}</span>
    </div>
  );
};

export const showcaseDuration = (modes = 2) => EFFECTS.length * modes * SHOW_SEG;

export const EffectsShowcase: React.FC<{ footage?: Src; modes?: ('footage' | 'screen')[] }> = ({ footage = FOOTAGE, modes = ['footage', 'screen'] }) => {
  let i = 0;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {EFFECTS.flatMap((e) =>
        modes.map((m) => {
          const from = i++ * SHOW_SEG;
          const src = m === 'footage' ? footage : SCREEN;
          return (
            <Sequence key={`${e.id}-${m}`} from={from} durationInFrames={SHOW_SEG}>
              <e.C src={src} frames={SHOW_SEG} />
              <Label n={e.n} name={e.name} mode={m === 'footage' ? 'TALKING HEAD' : 'FACELESS'} />
              {m === 'footage' && <div style={{ position: 'absolute', right: 40, bottom: 60, fontFamily: FONT, fontSize: 18, fontWeight: 800, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>TEST FOOTAGE · AI CHARACTER</div>}
            </Sequence>
          );
        }),
      )}
    </AbsoluteFill>
  );
};
