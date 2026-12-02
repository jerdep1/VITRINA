import React from 'react';

interface PhoneFrameProps {
  width?: number;
  height?: number;
  xrayAmount?: number;
  scanlineY?: number;
  accentColor?: string;
  children?: React.ReactNode;
}

/**
 * Sleek metallic/glass 2.5D smartphone chassis with optional cyan X-Ray cutaway mode.
 * Zero thick cartoon outlines — uses gradients, specular highlights, and blueprint edges.
 */
export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  width = 480,
  height = 920,
  xrayAmount = 0,
  scanlineY,
  accentColor = '#38BDF8',
  children,
}) => {
  const clampedXray = Math.max(0, Math.min(1, xrayAmount));
  const shellOpacity = 1 - clampedXray * 0.9;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: 56,
        background: 'linear-gradient(145deg, #334155 0%, #0F172A 55%, #1E293B 100%)',
        padding: 16,
        boxShadow:
          clampedXray > 0.2
            ? `0 30px 80px rgba(0,0,0,0.65), 0 0 42px rgba(56, 189, 248, ${0.35 * clampedXray})`
            : '0 32px 75px rgba(0,0,0,0.68)',
        border: `2px solid ${
          clampedXray > 0.2 ? `rgba(56, 189, 248, ${0.4 + 0.5 * clampedXray})` : 'rgba(255,255,255,0.18)'
        }`,
      }}
    >
      {/* Inner screen */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 42,
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #0B1324 0%, #050914 100%)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Dynamic island / notch */}
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 126,
            height: 28,
            borderRadius: 16,
            backgroundColor: '#020617',
            border: '1px solid rgba(255,255,255,0.08)',
            zIndex: 25,
          }}
        />

        {/* Screen content */}
        <div style={{ position: 'relative', width: '100%', height: '100%', opacity: shellOpacity }}>
          {children}
        </div>

        {/* X-Ray Blueprint Overlay */}
        {clampedXray > 0.02 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: clampedXray,
              backgroundImage:
                'linear-gradient(rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.12) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
        )}

        {/* Laser X-Ray Scanline */}
        {typeof scanlineY === 'number' && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanlineY,
              height: 4,
              background: accentColor,
              boxShadow: `0 0 24px 6px ${accentColor}`,
              zIndex: 30,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
};
