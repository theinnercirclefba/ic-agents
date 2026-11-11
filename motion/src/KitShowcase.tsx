// Every kit scene + UI recreation back to back, 3s each — for QA and for
// grabbing a scene to drop into a new ad.
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import {
  C,
  FONT,
  CardFlyIn,
  Card,
  CardGrid,
  Counter,
  CTA,
  GlowBackground,
  KineticHeadline,
  LockClock,
  LogoOutro,
  PhoneMockup,
  RollingNumber,
  GOLD_GRADIENT,
} from './kit';
import { DealPing } from './ui/DealPing';
import { DiscordAlert } from './ui/DiscordAlert';
import { ProfitCalc } from './ui/ProfitCalc';
import { RepricerChange } from './ui/RepricerChange';
import { AmazonCheck, LeadBuy, RetailerCard, TOOLS, ToolTile } from './ui/LeadFlow';
import { LEAD } from './ui/exampleDeal';

const Label: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ position: 'absolute', bottom: 50, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 30, color: C.t3, letterSpacing: 4 }}>
    {n}
  </div>
);
const Center: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>{children}</AbsoluteFill>
);

const SCENES: [string, React.ReactNode][] = [
  ['KineticHeadline', <Center><KineticHeadline eyebrow="Kinetic headline" lines={['Word by word,', '*on the beat.*']} /></Center>],
  ['CardFlyIn', <Center><CardFlyIn from="left"><Card glow style={{ width: 800, fontFamily: FONT, fontSize: 56, fontWeight: 800, color: C.t1 }}>Any card flies in.</Card></CardFlyIn></Center>],
  ['PhoneMockup + DealPing', <Center><PhoneMockup width={440}><LockClock scale={0.8} /><div style={{ display: 'flex', justifyContent: 'center', marginTop: 40 }}><DealPing delay={30} width={390} scale={0.8} /></div></PhoneMockup></Center>],
  ['Counter', <Center><Counter to={1250} prefix="£" size={220} gold duration={45} /></Center>],
  ['RollingNumber (Remocn, MIT)', <Center><RollingNumber to={12480} size={220} gradient={GOLD_GRADIENT} duration={60} /></Center>],
  ['CardGrid', <Center><CardGrid items={Array.from({ length: 12 }, (_, i) => <Card key={i} style={{ height: 160, padding: 20 }}><span /></Card>)} /></Center>],
  ['CTA', <Center><CTA label="Join The Inner Circle" sub="theinnercirclefba.com" /></Center>],
  ['RetailerCard', <Center><RetailerCard /></Center>],
  ['AmazonCheck', <Center><AmazonCheck /></Center>],
  ['ProfitCalc (LEAD)', <Center><ProfitCalc deal={LEAD} /></Center>],
  ['LeadBuy', <Center><LeadBuy /></Center>],
  ['ToolTile grid', <Center><CardGrid columns={4} width={1500} items={TOOLS.map(([i, n]) => <ToolTile key={n} icon={i} name={n} />)} /></Center>],
  ['DiscordAlert', <Center><DiscordAlert /></Center>],
  ['ProfitCalc', <Center><ProfitCalc /></Center>],
  ['RepricerChange (not for ads yet)', <Center><RepricerChange /></Center>],
  ['LogoOutro', <LogoOutro />],
];
export const SHOWCASE_SCENE = 90;
export const SHOWCASE_DURATION = SCENES.length * SHOWCASE_SCENE;

export const KitShowcase: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <GlowBackground />
    {SCENES.map(([name, el], i) => (
      <Sequence key={name} from={i * SHOWCASE_SCENE} durationInFrames={SHOWCASE_SCENE}>
        {el}
        <Label n={name} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
