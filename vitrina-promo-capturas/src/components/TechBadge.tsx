import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';

const { fontFamily } = loadFont('normal', { weights: ['600', '800'], subsets: ['latin'] });

export const TechBadge: React.FC<{
  value: string;
  unit?: string;
  x: number;
  y: number;
  delayFrames?: number;
  accentColor?: string;
}> = ({ value, unit, x, y, delayFrames = 0, accentColor = '#FBBF24' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 16, stiffness: 200 },
  });
  if (frame < delayFrames) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * pop})`,
        opacity: pop,
        backgroundColor: 'rgba(15, 23, 42, 0.90)',
        border: '1.5px solid rgba(255, 255, 255, 0.14)',
        borderRadius: 14,
        padding: '10px 22px',
        display: 'flex',
        alignItems: 'baseline',
        gap: 10,
        boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
        zIndex: 30,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ fontFamily, fontWeight: 800, fontSize: 38, color: accentColor }}>{value}</span>
      {unit && <span style={{ fontFamily, fontWeight: 600, fontSize: 26, color: '#E2E8F0' }}>{unit}</span>}
    </div>
  );
};
