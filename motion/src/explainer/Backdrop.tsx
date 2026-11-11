// Persistent stage for "The Inner Circle Explains": near-black, warm gold glow,
// a 2.5D warehouse floor (CSS perspective plane — no WebGL) with plain gold
// parcels sliding along the aisles, a glowing route trail drawing across it, and
// free-floating light trails. Original motif set: no marketplace logos, no
// branded boxes, no swoosh-under-type lockups.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import { C } from '../kit/tokens';

export const EX = {
  bg: '#07060a',
  ink: '#f4efe4',
  soft: '#a59d8c',
  gold: C.gold,
  goldLite: C.goldLite,
  line: 'rgba(212,175,55,0.16)',
  card: 'rgba(22,19,14,0.82)',
  cardBorder: 'rgba(212,175,55,0.28)',
} as const;

const PLANE = 2600; // floor plane size (px, before perspective)
const CELL = 130;

// aisles parcels travel along (plane coords)
const LANES = [
  { y: 3, dir: 1, speed: 3.1, n: 4 },
  { y: 7, dir: -1, speed: 2.4, n: 3 },
  { y: 11, dir: 1, speed: 3.6, n: 4 },
  { y: 15, dir: -1, speed: 2.8, n: 3 },
];

/** A plain parcel seen from above-ish: gold top + darker sides via shadows. */
const Parcel: React.FC<{ size: number; glow: number }> = ({ size, glow }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 6,
      background: `linear-gradient(135deg, ${C.goldLite}, ${C.gold} 55%, ${C.goldDark})`,
      boxShadow: `${size * 0.18}px ${size * 0.18}px 0 #6b5410, 0 0 ${30 * glow}px ${C.gold}aa`,
      position: 'relative',
    }}
  >
    {/* plain tape line, no marks */}
    <div style={{ position: 'absolute', left: '46%', top: 0, bottom: 0, width: '8%', background: 'rgba(120,90,10,0.35)' }} />
  </div>
);

// route trail across the floor (plane coords, cells)
const ROUTE = [
  [1, 17], [5, 17], [5, 13], [10, 13], [10, 9], [14, 9], [14, 5], [19, 5],
] as const;
const routePath = ROUTE.map(([x, y], i) => `${i ? 'L' : 'M'}${x * CELL},${y * CELL}`).join(' ');

/** Free-floating light trail (screen space): a glowing curve that draws and fades. */
const Trail: React.FC<{ d: string; t: number; width?: number; hue?: string }> = ({ d, t, width = 6, hue = C.goldLite }) => {
  const head = Math.min(1, t * 1.4);
  const tail = Math.max(0, t * 1.4 - 0.45);
  return (
    <path
      d={d}
      fill="none"
      stroke={hue}
      strokeWidth={width}
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={`${Math.max(0.0001, head - tail)} 2`}
      strokeDashoffset={-tail}
      style={{ filter: `drop-shadow(0 0 ${width * 2}px ${C.gold}) drop-shadow(0 0 ${width * 5}px ${C.gold}88)` }}
      opacity={t >= 1.03 ? 0 : 1}
    />
  );
};

export const TRAILS = [
  'M -100 1500 C 300 1300, 500 1650, 1180 1180',
  'M 1180 420 C 800 520, 520 260, -100 520',
  'M -100 980 C 260 760, 820 1220, 1180 860',
];

export const Backdrop: React.FC<{ beatFrames: number[]; dim?: number }> = ({ beatFrames, dim = 0.55 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // camera drift + a push at every beat boundary
  const lastBeat = [...beatFrames].reverse().find((b) => b <= f) ?? 0;
  const since = f - lastBeat;
  const push = lastBeat > 0 ? Math.exp(-since / 10) : 0;
  const dx = noise2D('cx', f * 0.004, 0) * 60 - f * 0.35;
  const dy = noise2D('cy', f * 0.004, 1) * 40;
  const route = (f % 240) / 240;
  return (
    <AbsoluteFill style={{ background: EX.bg, overflow: 'hidden' }}>
      {/* warm glow pools */}
      <AbsoluteFill style={{ background: `radial-gradient(circle 760px at ${50 + noise2D('g1', f * 0.003, 0) * 12}% 30%, rgba(212,175,55,0.22), transparent 70%), radial-gradient(circle 900px at 30% 95%, rgba(168,138,28,0.18), transparent 70%)` }} />
      {/* 2.5D warehouse floor */}
      <div
        style={{
          position: 'absolute',
          left: width / 2 - PLANE / 2,
          top: height * 0.5 - PLANE / 2,
          width: PLANE,
          height: PLANE,
          transform: `perspective(1600px) rotateX(${62 - push * 3}deg) rotateZ(-32deg) translate(${dx}px, ${dy}px) scale(${1 + push * 0.06})`,
          transformOrigin: '50% 50%',
          backgroundImage: `linear-gradient(${EX.line} 2px, transparent 2px), linear-gradient(90deg, ${EX.line} 2px, transparent 2px)`,
          backgroundSize: `${CELL}px ${CELL}px`,
          maskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 68%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 68%)',
        }}
      >
        {/* racking blocks */}
        {Array.from({ length: 30 }, (_, i) => {
          const x = (i * 7) % 19;
          const y = 1 + ((i * 5) % 17);
          if (LANES.some((l) => l.y === y)) return null;
          return <div key={i} style={{ position: 'absolute', left: x * CELL + 10, top: y * CELL + 10, width: CELL * 2 - 20, height: CELL - 20, borderRadius: 8, background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.14)' }} />;
        })}
        {/* route trail */}
        <svg width={PLANE} height={PLANE} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={routePath} fill="none" stroke="rgba(212,175,55,0.18)" strokeWidth={8} />
          <path d={routePath} fill="none" stroke={C.goldLite} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="0.18 2" strokeDashoffset={-route * 1.2 + 0.18} style={{ filter: `drop-shadow(0 0 18px ${C.gold})` }} />
        </svg>
        {/* parcels on the aisles */}
        {LANES.flatMap((l, li) =>
          Array.from({ length: l.n }, (_, k) => {
            const span = PLANE + 200;
            const x = ((((f * l.speed + (k * span) / l.n + li * 300) % span) + span) % span) - 100;
            return (
              <div key={`${li}-${k}`} style={{ position: 'absolute', top: l.y * CELL + 24, left: l.dir > 0 ? x : PLANE - x }}>
                <Parcel size={CELL * 0.62} glow={0.6 + 0.4 * Math.sin((f + k * 20) / 12)} />
              </div>
            );
          }),
        )}
      </div>
      {/* floating light trails, one per beat window */}
      <svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
        {beatFrames.map((b, i) => (
          <Trail key={i} d={TRAILS[i % TRAILS.length]} t={(f - b + 2) / 34} width={i % 2 ? 5 : 7} />
        ))}
      </svg>
      {/* readability veil (stage area) */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(7,6,10,${dim * 0.6}) 0%, rgba(7,6,10,${dim}) 45%, rgba(7,6,10,${dim * 0.9}) 75%, rgba(7,6,10,0.85) 100%)` }} />
    </AbsoluteFill>
  );
};
