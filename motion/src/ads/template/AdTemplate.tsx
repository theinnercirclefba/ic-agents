// AdTemplate — one parameterised film driven by an AdSpec (ads/specs/<id>.json).
// Scenes play back to back; each scene EXITS on its `exit` seam and the next
// ENTERS on the same seam (vector law). Persistent AiryBackground underneath,
// so no frame is ever empty. Renders silent — build-ad.mjs mixes music + SFX.
import React from 'react';
import { AbsoluteFill, CalculateMetadataFunction } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { FORMATS, THEMES } from '../../kit/tokens';
import { AiryBackground } from '../../kit/AiryBackground';
import { Shot } from '../../kit/Shot';
import { AdSpec, DEFAULT_OFFER } from './spec';
import { CarouselScene, CrossoutScene, FeePeelScene, HeroScene, HookScene, MorphScene, OfferScene, StripScene } from './scenes';
import { WalkthroughScene } from './Walkthrough';
import { BrandEndScene, CountHookScene, FeedScene, LanesScene } from './scenes2';
import { FdChipsScene, FdCloseScene, FdEndScene, FdOpenScene, FdRitualScene } from '../flydrate/scenes';
import { AtwEndScene, AtwShotScene } from '../flydrate/atw';

export type AdTemplateProps = { spec: AdSpec; variant?: string; blur?: boolean; blurSamples?: number };

export const adDuration = (spec: AdSpec) => spec.scenes.reduce((a, s) => a + s.frames, 0);

export const calcAdMetadata: CalculateMetadataFunction<AdTemplateProps> = ({ props }) => ({
  durationInFrames: adDuration(props.spec),
  fps: 30,
  ...FORMATS[props.spec.format ?? 'tall'],
});

export const AdTemplate: React.FC<AdTemplateProps> = ({ spec, variant = 'A', blur = false, blurSamples = 6 }) => {
  const theme = THEMES[spec.theme ?? 'light'];
  const hook = spec.hooks[variant] ?? spec.hooks[Object.keys(spec.hooks)[0]];
  if (!hook) throw new Error(`spec ${spec.id}: no hook variant "${variant}"`);
  const offer = spec.offer ?? DEFAULT_OFFER;
  let t = 0;
  let prevExit: AdSpec['scenes'][number]['exit'] = 'none';
  const shots = spec.scenes.map((s, i) => {
    const from = t;
    t += s.frames;
    const enter = prevExit ?? 'none';
    prevExit = s.exit ?? 'none';
    let el: React.ReactNode = null;
    switch (s.kind) {
      case 'hook':
        el = <HookScene theme={theme} lines={hook.lines} tallLines={hook.tallLines} backdrop={s.backdrop} />;
        break;
      case 'strip':
        el = <StripScene theme={theme} stations={s.stations} eyebrow={s.eyebrow} />;
        break;
      case 'carousel':
        el = <CarouselScene theme={theme} scene={s} />;
        break;
      case 'crossout':
        el = <CrossoutScene theme={theme} headline={s.headline} reasons={s.reasons} frames={s.frames} />;
        break;
      case 'hero':
        el = <HeroScene theme={theme} scene={s} />;
        break;
      case 'feePeel':
        el = <FeePeelScene theme={theme} scene={s} />;
        break;
      case 'morph':
        el = <MorphScene theme={theme} scene={s} />;
        break;
      case 'walkthrough':
        el = <WalkthroughScene theme={theme} scene={s} />;
        break;
      case 'countHook':
        el = <CountHookScene theme={theme} total={s.total} eyebrow={s.eyebrow} line={s.line} accent={s.accent} />;
        break;
      case 'feed':
        el = <FeedScene theme={theme} frames={s.frames} headline={s.headline} />;
        break;
      case 'lanes':
        el = <LanesScene theme={theme} lanes={s.lanes} headline={s.headline} />;
        break;
      case 'brandEnd':
        el = <BrandEndScene theme={theme} />;
        break;
      case 'offer':
        el = <OfferScene theme={theme} offer={offer} />;
        break;
      case 'fdRitual':
        el = <FdRitualScene theme={theme} lines={hook.lines} strike={hook.strike ?? false} frames={s.frames} />;
        break;
      case 'fdOpen':
        el = <FdOpenScene theme={theme} line={s.line} crackAt={s.crackAt} frames={s.frames} />;
        break;
      case 'fdChips':
        el = <FdChipsScene theme={theme} chips={s.chips} step={s.step} eyebrow={s.eyebrow} frames={s.frames} />;
        break;
      case 'fdClose':
        el = <FdCloseScene theme={theme} line={s.line} frames={s.frames} />;
        break;
      case 'fdEnd':
        el = <FdEndScene theme={theme} lines={s.lines} url={s.url} />;
        break;
      case 'atwShot':
        el = <AtwShotScene theme={theme} frames={s.frames} src={s.src} media={s.media} card={s.card} sub={s.sub} push={s.push} flare={s.flare} pos={s.pos} startFrom={s.startFrom} focusX={s.focusX} />;
        break;
      case 'atwEnd':
        el = <AtwEndScene theme={theme} lines={s.lines} url={s.url} />;
        break;
    }
    return (
      <Shot key={i} from={from} to={t} enter={enter} exit={i === spec.scenes.length - 1 ? 'none' : s.exit ?? 'none'} name={`${i + 1}. ${s.kind}`}>
        {el}
      </Shot>
    );
  });
  const body = (
    <AbsoluteFill>
      <AiryBackground theme={theme} />
      {shots}
    </AbsoluteFill>
  );
  return blur ? <CameraMotionBlur samples={blurSamples} shutterAngle={180}>{body}</CameraMotionBlur> : body;
};
