import React from 'react';
import { Composition, Still } from 'remotion';
import { FORMATS, FPS } from './kit/tokens';
import { Ad01Q4Leads, Q4_DURATION } from './ads/Ad01Q4Leads';
import { A2ADealPing, A2A_DURATION } from './ads/archive/A2ADealPing';
import { KitShowcase, SHOWCASE_DURATION } from './KitShowcase';
import { Benchmark, BENCH_DURATION } from './ads/Benchmark';
import { Ad01Q4LeadsV2, V2_DURATION } from './ads/Ad01Q4LeadsV2';
import { DailyCheckup, CHECKUP_DURATION } from './checkup/DailyCheckup';
import { SAMPLE_PROPS } from './checkup/checkupData';
import { AdTemplate, calcAdMetadata } from './ads/template/AdTemplate';
import ad01Spec from '../ads/specs/ad01-q4-leads.json';
import { CarouselSlide } from './carousel/Slides';
import { BehindBuild, BTS_DURATION } from './linkedin/BehindBuild';
import { FreeLeadBreakdown, FREELEAD_DURATION, FREELEAD_SAMPLE } from './checkup/FreeLeadBreakdown';
import { WeeklyRecap, RECAP_DURATION, RECAP_SAMPLE } from './checkup/WeeklyRecap';
import { CaptionsDemo, CAPTIONS_DURATION } from './demo/CaptionsDemo';
import { Meme, memeDuration } from './memes/Meme';
import { Explainer } from './explainer/Explainer';
import { Effect, EffectsShowcase, showcaseDuration } from './effects';
import { LeadOfDay, LOTD_DURATION, lotdDuration } from './lotd/LeadOfDay';
import lotdSample from '../ads/lotd/sample-props.json';
import memeSample from '../ads/memes/meme-sellers-say.json';

// Register every ad here, wide (master, for filming off a monitor) + tall
// (direct-post variant). id = what you pass to render.mjs / still.mjs.
const adProps = { music: undefined, showCues: false };

export const RemotionRoot = () => (
  <>
    {/* Daily Checkup reel — props from inner-circle-ads/data/current-checkup.json via render-checkup.mjs */}
    <Composition id="BehindBuild" component={BehindBuild} durationInFrames={BTS_DURATION} fps={FPS} {...FORMATS.wide} />
    {/* Carousel slides (stills, rendered at 2x by render-carousel.mjs) */}
    <Still id="CarouselSlide" component={CarouselSlide as any} width={1080} height={1350} defaultProps={{ doc: { slug: 'preview', slides: [{ type: 'cover', title: 'Preview _slide._' }], offer: { price: '£49.99', was: '£69.99', until: '31 Dec', url: 'theinnercirclefba.com/q4', label: 'Q4 FOUNDING PRICE' } }, index: 0 }} />
    {/* Spec-driven ad template — build-ad.mjs passes { spec, variant } */}
    <Composition id="AdTemplate" component={AdTemplate as any} durationInFrames={600} fps={FPS} {...FORMATS.tall} defaultProps={{ spec: ad01Spec as any, variant: 'A', blur: false }} calculateMetadata={calcAdMetadata as any} />
    <Composition id="FreeLeadBreakdown" component={FreeLeadBreakdown as any} durationInFrames={FREELEAD_DURATION} fps={FPS} {...FORMATS.tall} defaultProps={FREELEAD_SAMPLE} />
    <Composition id="WeeklyRecap" component={WeeklyRecap as any} durationInFrames={RECAP_DURATION} fps={FPS} {...FORMATS.tall} defaultProps={RECAP_SAMPLE} />
    <Composition id="DailyCheckup" component={DailyCheckup as any} durationInFrames={CHECKUP_DURATION} fps={FPS} {...FORMATS.tall} defaultProps={SAMPLE_PROPS} />
    <Composition id="Ad01v2-Light" component={Ad01Q4LeadsV2 as any} durationInFrames={V2_DURATION} fps={FPS} {...FORMATS.wide} defaultProps={{ theme: 'light', blur: true, ...adProps }} />
    <Composition id="Ad01v2-Light-Vertical" component={Ad01Q4LeadsV2 as any} durationInFrames={V2_DURATION} fps={FPS} {...FORMATS.tall} defaultProps={{ theme: 'light', blur: true, blurSamples: 4, ...adProps }} />
    <Composition id="Ad01v2-Dark-Vertical" component={Ad01Q4LeadsV2 as any} durationInFrames={V2_DURATION} fps={FPS} {...FORMATS.tall} defaultProps={{ theme: 'dark', blur: true, blurSamples: 4, ...adProps }} />
    <Composition id="Ad01v2-Dark" component={Ad01Q4LeadsV2 as any} durationInFrames={V2_DURATION} fps={FPS} {...FORMATS.wide} defaultProps={{ theme: 'dark', blur: true, ...adProps }} />
    <Composition id="Ad01-Q4Leads" component={Ad01Q4Leads as any} durationInFrames={Q4_DURATION} fps={FPS} {...FORMATS.wide} defaultProps={adProps} />
    <Composition id="Ad01-Q4Leads-Vertical" component={Ad01Q4Leads as any} durationInFrames={Q4_DURATION} fps={FPS} {...FORMATS.tall} defaultProps={adProps} />
    <Composition id="LeadOfDay" component={LeadOfDay as any} durationInFrames={LOTD_DURATION} fps={FPS} {...FORMATS.tall} defaultProps={lotdSample as any} calculateMetadata={({ props }: any) => ({ durationInFrames: lotdDuration(props) })} />
    <Composition id="EffectsShowcase" component={EffectsShowcase as any} durationInFrames={showcaseDuration()} fps={FPS} {...FORMATS.tall} defaultProps={{}} />
    <Composition id="Effect" component={Effect as any} durationInFrames={90} fps={FPS} {...FORMATS.tall} defaultProps={{ effect: 'orbit', src: { kind: 'screen', screen: 'profit' }, frames: 90 } as any} calculateMetadata={({ props }: any) => ({ durationInFrames: props.frames })} />
    <Composition id="Explainer" component={Explainer as any} durationInFrames={900} fps={FPS} {...FORMATS.tall} defaultProps={{ episode: { id: 'empty', number: 0, title: 'Empty, explained', hookLine: '', beats: [{ at: 0, scene: 'titleCard' }] }, words: [{ text: 'Empty.', start: 0.1, end: 0.6 }], beatFrames: [0], bodyFrames: 60, totalFrames: 156 } as any} calculateMetadata={({ props }: any) => ({ durationInFrames: props.totalFrames })} />
    <Composition id="Meme" component={Meme as any} durationInFrames={300} fps={FPS} {...FORMATS.tall} defaultProps={{ spec: memeSample as any, theme: 'light' }} calculateMetadata={({ props }: any) => ({ durationInFrames: memeDuration(props.spec) })} />
    <Composition id="CaptionsDemo" component={CaptionsDemo} durationInFrames={CAPTIONS_DURATION} fps={FPS} {...FORMATS.tall} />
    <Composition id="KitShowcase" component={KitShowcase} durationInFrames={SHOWCASE_DURATION} fps={FPS} {...FORMATS.wide} />
    <Composition id="Benchmark-Light" component={Benchmark as any} durationInFrames={BENCH_DURATION} fps={FPS} {...FORMATS.wide} defaultProps={{ theme: 'light', blur: true }} />
    <Composition id="Benchmark-Dark" component={Benchmark as any} durationInFrames={BENCH_DURATION} fps={FPS} {...FORMATS.wide} defaultProps={{ theme: 'dark', blur: true }} />
    {/* Archived: first draft of Ad #1 (A2A ping), vertical-only. */}
    <Composition id="Archive-A2ADealPing" component={A2ADealPing as any} durationInFrames={A2A_DURATION} fps={FPS} {...FORMATS.tall} defaultProps={adProps} />
  </>
);
