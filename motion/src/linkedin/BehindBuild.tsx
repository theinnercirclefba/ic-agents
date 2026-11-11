// LinkedIn "behind the build" cut (16:9, 20s). Our own work only — no third-party
// reference footage. Draft 1 (flat kit) vs kit v2 side by side, then a montage of
// kit output, then the IC logo + URL (no price card on LinkedIn).
import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, THEMES } from '../kit/tokens';
import { P, prog } from '../kit/motion';
import { AiryBackground } from '../kit/AiryBackground';
import { BlurText } from '../kit/BlurText';
import { Shot } from '../kit/Shot';
import { BrandEndScene } from '../ads/template/scenes2';

export const BTS_DURATION = 600;
const theme = THEMES.light;

const Phone: React.FC<{ src: string; startFrom?: number; label?: string; w?: number; delay?: number }> = ({ src, startFrom = 0, label, w = 380, delay = 0 }) => {
  const f = useCurrentFrame();
  const k = P.out4(prog(f, delay - 6, delay + 12));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k, transform: `translateY(${(1 - k) * 60}px)` }}>
      <div style={{ width: w, height: (w * 16) / 9, borderRadius: w * 0.09, overflow: 'hidden', border: '10px solid #1b1b1d', boxShadow: '0 30px 80px rgba(40,30,0,0.25)', background: '#000' }}>
        <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      {label && <div style={{ marginTop: 22, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: theme.text }}>{label}</div>}
    </div>
  );
};

const Title = () => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, letterSpacing: 7, color: theme.accent, marginBottom: 18 }}>BEHIND THE BUILD</div>
    <BlurText theme={theme} lines={['Built in code.', '_Not a video editor._']} delay={-4} stagger={6} accentPause={4} size={120} />
  </AbsoluteFill>
);

const BeforeAfter = () => (
  <AbsoluteFill>
    <div style={{ position: 'absolute', top: 60, left: 0, right: 0 }}>
      <BlurText theme={theme} lines={['Same ad. _Rebuilt._']} delay={-6} stagger={6} accentPause={3} size={84} />
    </div>
    <div style={{ position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 160, alignItems: 'flex-start' }}>
      <Phone src="bts/v1.mp4" startFrom={90} label="Draft 1 · flat" w={400} delay={0} />
      <div style={{ alignSelf: 'center', fontFamily: FONT, fontSize: 90, color: theme.accent, fontWeight: 900, marginTop: -60 }}>→</div>
      <Phone src="bts/v2.mp4" startFrom={66} label="Kit v2 · depth, motion, sound" w={400} delay={10} />
    </div>
  </AbsoluteFill>
);

const Montage = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 60, left: 0, right: 0 }}>
        <BlurText theme={theme} lines={['One kit. _Every format._']} delay={-6} stagger={6} accentPause={3} size={84} />
      </div>
      {f < 132 ? (
        <div style={{ position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 70 }}>
          <Phone src="bts/spot-inventory.mp4" startFrom={90} w={360} delay={0} label="Tool spotlight" />
          <Phone src="bts/proof.mp4" startFrom={160} w={360} delay={6} label="Weekly proof (real data)" />
          <Phone src="bts/spot-companion.mp4" startFrom={90} w={360} delay={12} label="Chrome Companion" />
        </div>
      ) : (
        <div style={{ position: 'absolute', top: 200, left: '50%', marginLeft: -680, width: 1360, height: 765, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px rgba(40,30,0,0.25)', opacity: P.out4(prog(f, 126, 142)), transform: `scale(${0.96 + 0.04 * P.out4(prog(f, 126, 150))})` }}>
          <Sequence from={126} layout="none">
            <OffthreadVideo src={staticFile('bts/bench.mp4')} startFrom={56} muted style={{ width: '100%', height: '100%' }} />
          </Sequence>
          <div style={{ position: 'absolute', left: 20, bottom: 16, fontFamily: FONT, fontSize: 24, fontWeight: 800, color: C.t1, background: 'rgba(0,0,0,0.55)', borderRadius: 99, padding: '6px 16px' }}>16:9 master · 3D carousel</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const BehindBuild: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: theme.bg }}>
    <AiryBackground theme={theme} />
    <Shot from={0} to={80} exit="zoom" name="Title">
      <Title />
    </Shot>
    <Shot from={80} to={260} enter="zoom" exit="curveLeft" name="Before/after">
      <BeforeAfter />
    </Shot>
    <Shot from={260} to={510} enter="curveLeft" exit="rack" name="Montage">
      <Montage />
    </Shot>
    <Shot from={510} to={BTS_DURATION} enter="rack" name="Brand">
      <BrandEndScene theme={theme} />
    </Shot>
  </AbsoluteFill>
);

