import React from 'react';
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

interface ModuleCardProps {
  src: string;
  width?: number;
  accentColor?: string;
  badgeText?: string;
  scanlineY?: number;
  top?: number;
}

/**
 * Displays a single isolated UI module on the dark studio stage with zero clutter around it.
 */
export const ModuleCard: React.FC<ModuleCardProps> = ({
  src,
  width = 860,
  accentColor = '#38BDF8',
  badgeText,
  scanlineY,
  top = 560,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const scale = 0.92 + 0.08 * pop + Math.min(0.05, frame * 0.0005);

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity: pop,
        width,
        borderRadius: 28,
        backgroundColor: '#FFFFFF',
        padding: 18,
        border: `2.5px solid ${accentColor}`,
        boxShadow: `0 28px 75px rgba(0,0,0,0.68), 0 0 36px ${accentColor}38`,
        overflow: 'visible',
      }}
    >
      {badgeText && (
        <div
          style={{
            position: 'absolute',
            top: -22,
            left: 28,
            backgroundColor: accentColor,
            color: '#0F172A',
            fontSize: 22,
            fontWeight: 800,
            padding: '5px 18px',
            borderRadius: 10,
            fontFamily: 'sans-serif',
            boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
          }}
        >
          {badgeText}
        </div>
      )}

      <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden' }}>
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
          }}
        />

        {typeof scanlineY === 'number' && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanlineY,
              height: 4,
              background: accentColor,
              boxShadow: `0 0 22px 6px ${accentColor}`,
            }}
          />
        )}
      </div>
    </div>
  );
};
