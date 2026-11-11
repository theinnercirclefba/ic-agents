import React from 'react';

/** CSS-drawn generic product (a kitchen scale) — no real brand imagery. */
export const ProductThumb: React.FC<{ size?: number }> = ({ size = 140 }) => {
  const s = size / 140;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 18 * s,
        background: '#f4f4f2',
        position: 'relative',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 18 * s,
          right: 18 * s,
          top: 40 * s,
          bottom: 30 * s,
          borderRadius: 14 * s,
          background: 'linear-gradient(160deg, #e9e9ea, #b9bcc2)',
          boxShadow: `0 ${8 * s}px ${14 * s}px rgba(0,0,0,0.25)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 42 * s,
          right: 42 * s,
          top: 76 * s,
          height: 22 * s,
          borderRadius: 4 * s,
          background: '#1b2a1e',
          color: '#7dffb0',
          fontSize: 15 * s,
          fontWeight: 800,
          fontFamily: 'ui-monospace, monospace',
          textAlign: 'center',
          lineHeight: `${22 * s}px`,
        }}
      >
        0.00
      </div>
    </div>
  );
};
