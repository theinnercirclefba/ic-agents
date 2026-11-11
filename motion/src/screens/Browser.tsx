// Browser-window chrome around a "screen". Screens are authored at a fixed app
// resolution (SCREEN_W x SCREEN_H) so they look dense and real; the Browser
// scales the whole thing to whatever width it's shown at.
import React from 'react';
import { Lock } from 'lucide-react'; // ISC licence
import { C, FONT } from '../kit/tokens';

export const SCREEN_W = 1280;
export const SCREEN_H = 800;
const BAR = 46;

type Props = {
  children: React.ReactNode;
  /** Displayed width in px (height follows). */
  width: number;
  url?: string;
  /** 'dark' chrome for IC app screens, 'light' for retailer/other sites. */
  chrome?: 'dark' | 'light';
  radius?: number;
  shadow?: boolean;
  style?: React.CSSProperties;
};

export const Browser: React.FC<Props> = ({
  children,
  width,
  url = 'theinnercirclefba.com',
  chrome = 'dark',
  radius = 14,
  shadow = true,
  style,
}) => {
  const s = width / SCREEN_W;
  const dark = chrome === 'dark';
  return (
    <div
      style={{
        width,
        height: (SCREEN_H + BAR) * s,
        borderRadius: radius,
        overflow: 'hidden',
        position: 'relative',
        boxShadow: shadow ? '0 30px 80px rgba(20,14,0,0.35), 0 8px 20px rgba(0,0,0,0.25)' : undefined,
        background: dark ? C.bg : '#fff',
        ...style,
      }}
    >
      <div style={{ width: SCREEN_W, height: SCREEN_H + BAR, transform: `scale(${s})`, transformOrigin: '0 0', fontFamily: FONT }}>
        <div
          style={{
            height: BAR,
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            padding: '0 18px',
            background: dark ? '#1b1b1d' : '#ececee',
            borderBottom: `1px solid ${dark ? '#2a2a2c' : '#d9d9dc'}`,
          }}
        >
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <span key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />
          ))}
          <div
            style={{
              marginLeft: 70,
              marginRight: 120,
              flex: 1,
              height: 28,
              borderRadius: 8,
              background: dark ? '#2a2a2d' : '#fff',
              color: dark ? '#a0a0a5' : '#555',
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Lock size={12} strokeWidth={2.5} />
            {url}
          </div>
        </div>
        <div style={{ position: 'relative', width: SCREEN_W, height: SCREEN_H, overflow: 'hidden' }}>{children}</div>
      </div>
    </div>
  );
};
