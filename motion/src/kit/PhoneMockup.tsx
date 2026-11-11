import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from './tokens';
import { useEnter, useExit } from './motion';

type Props = {
  children?: React.ReactNode;
  delay?: number;
  exitAt?: number;
  /** Phone width in px (height follows a 19.5:9 ratio). */
  width?: number;
  /** Status-bar clock. */
  time?: string;
  /** Lock-screen style wallpaper behind children. */
  wallpaper?: boolean;
  /** Gentle idle float once landed. */
  float?: boolean;
};

/** CSS-drawn phone (no image assets) that rises in on the heavy spring. */
export const PhoneMockup: React.FC<Props> = ({
  children,
  delay = 0,
  exitAt,
  width = 640,
  time = '9:41',
  wallpaper = true,
  float = true,
}) => {
  const frame = useCurrentFrame();
  const p = useEnter(delay, 'heavy');
  const x = useExit(exitAt ?? 1e9, 12);
  const h = width * 2.06;
  const bob = float ? Math.sin((frame - delay) / 28) * 8 * p : 0;
  const radius = width * 0.15;
  return (
    <div
      style={{
        width,
        height: h,
        opacity: Math.min(1, p * 1.5) * (1 - x),
        transform: `translateY(${(1 - p) * 700 + bob + x * 120}px) rotateX(${(1 - p) * 25}deg) scale(${1 - x * 0.08})`,
        transformOrigin: '50% 100%',
        position: 'relative',
        fontFamily: FONT,
      }}
    >
      {/* frame */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: radius,
          background: 'linear-gradient(145deg, #3a3a3c, #1a1a1c 40%, #2c2c2e)',
          padding: width * 0.028,
          boxShadow: `0 60px 140px rgba(0,0,0,0.7), 0 0 120px ${C.gold}18, inset 0 0 0 2px #4a4a4c`,
        }}
      >
        {/* screen */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: radius * 0.82,
            overflow: 'hidden',
            background: wallpaper
              ? `radial-gradient(ellipse 120% 70% at 30% 10%, #2a2412, transparent 60%),
                 radial-gradient(ellipse 100% 60% at 80% 90%, #0d1a2e, transparent 60%), #08080a`
              : C.bg,
          }}
        >
          {/* status bar */}
          <div
            style={{
              position: 'absolute',
              top: width * 0.04,
              left: width * 0.1,
              right: width * 0.1,
              display: 'flex',
              justifyContent: 'space-between',
              color: C.t1,
              fontSize: width * 0.045,
              fontWeight: 700,
              zIndex: 5,
            }}
          >
            <span>{time}</span>
            <span style={{ letterSpacing: 2, fontSize: width * 0.036 }}>●●● 5G ▮</span>
          </div>
          {/* dynamic island */}
          <div
            style={{
              position: 'absolute',
              top: width * 0.03,
              left: '50%',
              width: width * 0.3,
              height: width * 0.085,
              marginLeft: -width * 0.15,
              borderRadius: 999,
              background: '#000',
              zIndex: 6,
            }}
          />
          <div style={{ position: 'absolute', inset: 0, paddingTop: width * 0.16 }}>{children}</div>
        </div>
      </div>
    </div>
  );
};

/** Big lock-screen clock, for phone scenes that need a "lock screen" feel. */
export const LockClock: React.FC<{ time?: string; date?: string; scale?: number }> = ({
  time = '9:41',
  date = 'Monday 12 October',
  scale = 1,
}) => (
  <div style={{ textAlign: 'center', color: C.t1, fontFamily: FONT, marginTop: 30 * scale }}>
    <div style={{ fontSize: 30 * scale, fontWeight: 600, opacity: 0.8 }}>{date}</div>
    <div style={{ fontSize: 150 * scale, fontWeight: 700, letterSpacing: -4 * scale, lineHeight: 1 }}>{time}</div>
  </div>
);
