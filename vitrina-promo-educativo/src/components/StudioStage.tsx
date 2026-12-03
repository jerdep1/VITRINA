import React from 'react';
import { AbsoluteFill } from 'remotion';

export type StudioTheme = 'tile' | 'wood' | 'night' | 'paper';

interface StudioStageProps {
  theme?: StudioTheme;
  spotlightColor?: string;
  cameraX?: number;
  cameraY?: number;
  cameraScale?: number;
  shakeX?: number;
  shakeY?: number;
  children: React.ReactNode;
}

const THEME_BG: Record<StudioTheme, string> = {
  tile: 'linear-gradient(180deg, #111B1E 0%, #060A0B 100%)',
  wood: 'linear-gradient(180deg, #2D180A 0%, #140A04 100%)',
  night: 'linear-gradient(180deg, #091122 0%, #03060E 100%)',
  paper: 'linear-gradient(180deg, #F3EDE0 0%, #DFD6C3 100%)',
};

export const StudioStage: React.FC<StudioStageProps> = ({
  theme = 'night',
  spotlightColor = 'rgba(56, 189, 248, 0.14)',
  cameraX = 0,
  cameraY = 0,
  cameraScale = 1,
  shakeX = 0,
  shakeY = 0,
  children,
}) => {
  return (
    <AbsoluteFill style={{ background: THEME_BG[theme], overflow: 'hidden' }}>
      {/* Subtle Grid/Texture */}
      {(theme === 'tile' || theme === 'paper' || theme === 'night') && (
        <AbsoluteFill
          style={{
            backgroundImage:
              theme === 'paper'
                ? 'linear-gradient(rgba(100,116,139,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(100,116,139,0.16) 1px, transparent 1px)'
                : 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: theme === 'paper' ? '42px 42px' : '90px 90px',
          }}
        />
      )}

      {/* Overhead Spotlight */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 38%, ${spotlightColor} 0%, transparent 62%)`,
        }}
      />

      {/* Camera Choreography Layer */}
      <AbsoluteFill
        style={{
          transform: `translate(${cameraX + shakeX}px, ${cameraY + shakeY}px) scale(${cameraScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Studio Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 52%, rgba(0,0,0,0.62) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
