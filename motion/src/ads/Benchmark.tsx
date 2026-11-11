// Benchmark shot vs the Eli Brandow reel ("A real website, in minutes." carousel):
// full-frame screens rack-cut → last screen pulls back into a rotating 3D ring
// of IC screens → headline blurs in word by word with a serif accent → rack
// focus to the logo line. 1920x1080 master. Theme: light (reference) or dark.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { THEMES, ThemeName, FONT, SERIF } from '../kit/tokens';
import { P, lerp, prog } from '../kit/motion';
import { AiryBackground } from '../kit/AiryBackground';
import { BlurText } from '../kit/BlurText';
import { Carousel3D } from '../kit/Carousel3D';
import { Shot } from '../kit/Shot';
import { Browser } from '../screens/Browser';
import {
  CheckScreen,
  FinderScreen,
  InventoryScreen,
  LeadsDiscordScreen,
  ProfitScreen,
  Q4Screen,
  RetailerScreen,
  UngateScreen,
} from '../screens/IcScreens';

export const BENCH_DURATION = 232;

const CARD_W = 700;
const CARD_H = ((800 + 46) * CARD_W) / 1280;
const RING_Y = 700; // centre of the front card on screen
const ZOOM = 2.79; // camera scale at which the front card fills the frame

/** A screen filling the frame (same geometry as the ring's front card at ZOOM). */
const FullFrame: React.FC<{
  children: React.ReactNode;
  url?: string;
  chrome?: 'dark' | 'light';
  push?: [number, number];
  /** Extra crop into the screen (1 = whole screen) and where to aim it (%). */
  crop?: number;
  focus?: [number, number];
}> = ({ children, url, chrome, push = [0, 30], crop = 1, focus = [50, 50] }) => {
  const f = useCurrentFrame();
  const s = lerp(1, 1.05, prog(f, push[0], push[1])) * crop;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, transformOrigin: `${focus[0]}% ${focus[1]}%` }}>
      <Browser width={CARD_W * ZOOM} url={url} chrome={chrome} radius={0} shadow={false}>
        {children}
      </Browser>
    </AbsoluteFill>
  );
};

const card = (el: React.ReactNode, url: string, chrome: 'dark' | 'light' = 'dark') => (
  <Browser width={CARD_W} url={url} chrome={chrome}>
    {el}
  </Browser>
);

const RING = [
  card(<ProfitScreen />, 'theinnercirclefba.com/tools/profit'), // front card (index 0)
  card(<InventoryScreen />, 'theinnercirclefba.com/tools/inventory'),
  card(<RetailerScreen i={1} />, 'kestrel-toys.example/advent', 'light'),
  card(<UngateScreen />, 'theinnercirclefba.com/tools/ungate'),
  card(<Q4Screen />, 'theinnercirclefba.com/q4'),
  card(<FinderScreen />, 'theinnercirclefba.com/tools/finder'),
  card(<RetailerScreen i={2} />, 'marlow-crafts.example/art-set', 'light'),
  card(<CheckScreen />, 'theinnercirclefba.com/leads/check'),
  card(<LeadsDiscordScreen />, 'discord.com/channels/inner-circle'),
  card(<RetailerScreen i={0} />, 'northgate-home.example/fairy-lights', 'light'),
];

const CarouselShot: React.FC<{ theme: (typeof THEMES)[ThemeName] }> = ({ theme }) => {
  const f = useCurrentFrame();
  // Opens zoomed deep into the front card (hidden by the rack-focus entry
  // blur), then pulls back — inverse zoom = arrival.
  const SWAP = 0;
  const PULL = 30;
  const Z0 = ZOOM * 1.3;
  // camera: ZOOM → 1 (inverse zoom = arrival), expo.out
  const k = P.expoOut(prog(f, SWAP, SWAP + PULL));
  const push = lerp(1, 1.045, prog(f, SWAP + PULL, 120)); // slow push while holding
  // exit: the ring collapses into the centre as focus racks to the logo
  const col = P.in3(prog(f, 104, 122));
  const s = lerp(Z0, 1, k) * push * lerp(1, 0.32, col);
  const dy = lerp(540 - RING_Y, 0, k) + (540 - RING_Y) * col;
  // ring spins: starts already moving (momentum from the pull), settles to a steady glide
  const rot = -(f - SWAP) * 1.35 - 22 * P.out4(prog(f, SWAP, SWAP + PULL));
  const fog = theme.name === 'light' ? theme.bg : '#0a0a0a';
  return (
    <AbsoluteFill>
      {(
        <AbsoluteFill style={{ transform: `translateY(${dy}px) scale(${s})`, transformOrigin: `960px ${RING_Y}px` }}>
          <div style={{ position: 'absolute', left: 960 - CARD_W / 2, top: RING_Y - CARD_H / 2 }}>
            <Carousel3D items={RING} cardW={CARD_W} cardH={CARD_H} rotation={rot} fog={fog} />
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ top: 120, bottom: 'auto', transform: `scale(${push * lerp(1, 0.8, col)}) translateY(${col * 260}px)`, opacity: 1 - col }}>
        <BlurText theme={theme} lines={['Real leads,', '_checked live._']} delay={SWAP + 14} stagger={9} accentPause={10} size={96} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const LogoShot: React.FC<{ theme: (typeof THEMES)[ThemeName] }> = ({ theme }) => {
  const f = useCurrentFrame();
  const p = 1; // present at the cut — the rack-focus entry blur reveals it
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT }}>
      <Img
        src={staticFile('logo.png')}
        style={{ width: 190, height: 190, opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${0.9 + 0.1 * p})`, filter: p < 0.99 ? `blur(${(1 - p) * 10}px)` : undefined }}
      />
      <div style={{ marginTop: 26 }}>
        <BlurText theme={theme} lines={['Built for _Amazon sellers._']} delay={2} stagger={6} accentPause={4} size={88} />
      </div>
    </AbsoluteFill>
  );
};

export const Benchmark: React.FC<{ theme?: ThemeName; blur?: boolean }> = ({ theme: tn = 'light', blur = true }) => {
  const theme = THEMES[tn];
  const body = (
    <AbsoluteFill>
      <AiryBackground theme={theme} />
      <Shot from={0} to={22} exit="rack" surface name="Retailer">
        <FullFrame url="northgate-home.example/fairy-lights" chrome="light" crop={1.55} focus={[62, 38]}>
          <RetailerScreen i={0} />
        </FullFrame>
      </Shot>
      <Shot from={22} to={46} enter="rack" exit="rack" surface name="Discord leads">
        <FullFrame url="discord.com/channels/inner-circle/oa-leads" crop={1.6} focus={[66, 28]}>
          <LeadsDiscordScreen />
        </FullFrame>
      </Shot>
      <Shot from={46} to={168} enter="rack" exit="rack" surface name="Carousel">
        <CarouselShot theme={theme} />
      </Shot>
      <Shot from={168} to={BENCH_DURATION} enter="rack" name="Logo">
        <LogoShot theme={theme} />
      </Shot>
    </AbsoluteFill>
  );
  return blur ? (
    <CameraMotionBlur samples={6} shutterAngle={180}>
      {body}
    </CameraMotionBlur>
  ) : (
    body
  );
};
