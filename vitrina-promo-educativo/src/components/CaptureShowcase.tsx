import React from 'react';
import { Img, staticFile } from 'remotion';

interface HighlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
  color?: string;
  label?: string;
  opacity?: number;
}

interface CaptureShowcaseProps {
  /** Path relative to public/, e.g. 'captures/landing_mobile.png' */
  src: string;
  /** Container dimensions */
  width?: number;
  height?: number;
  /** Pan/zoom inside the capture image */
  imgScale?: number;
  imgX?: number;
  imgY?: number;
  /** Optional glowing X-ray scanline */
  scanlineY?: number;
  scanlineColor?: string;
  /** Optional highlight callout box over a region of the screenshot */
  highlight?: HighlightRect;
  /** Frame style: 'phone' or 'browser' */
  mode?: 'phone' | 'browser';
}

export const CaptureShowcase: React.FC<CaptureShowcaseProps> = ({
  src,
  width = 500,
  height = 960,
  imgScale = 1,
  imgX = 0,
  imgY = 0,
  scanlineY,
  scanlineColor = '#38BDF8',
  highlight,
  mode = 'phone',
}) => {
  const isBrowser = mode === 'browser';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: isBrowser ? 24 : 52,
        background: 'linear-gradient(145deg, #334155 0%, #0F172A 60%, #1E293B 100%)',
        padding: isBrowser ? '38px 10px 10px' : 14,
        boxShadow: '0 32px 85px rgba(0,0,0,0.68), 0 0 0 1px rgba(255,255,255,0.14)',
      }}
    >
      {/* Browser traffic lights */}
      {isBrowser && (
        <div
          style={{
            position: 'absolute',
            top: 13,
            left: 18,
            display: 'flex',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <div style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#EF4444' }} />
          <div style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
          <div style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#10B981' }} />
          <span style={{ marginLeft: 12, fontSize: 13, color: '#94A3B8', fontFamily: 'sans-serif' }}>
            vitrina.app
          </span>
        </div>
      )}

      {/* Inner clipped viewport */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: isBrowser ? 14 : 40,
          overflow: 'hidden',
          backgroundColor: '#F8FAFC',
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transform: `translate(${imgX}px, ${imgY}px) scale(${imgScale})`,
            transformOrigin: '50% 50%',
          }}
        />

        {/* Optional Highlight Box */}
        {highlight && (
          <div
            style={{
              position: 'absolute',
              top: highlight.top,
              left: highlight.left,
              width: highlight.width,
              height: highlight.height,
              borderRadius: 16,
              border: `3px solid ${highlight.color || '#38BDF8'}`,
              backgroundColor: 'rgba(56, 189, 248, 0.08)',
              boxShadow: `0 0 28px ${highlight.color || '#38BDF8'}80`,
              opacity: highlight.opacity ?? 1,
              pointerEvents: 'none',
            }}
          >
            {highlight.label && (
              <div
                style={{
                  position: 'absolute',
                  top: -32,
                  left: 12,
                  backgroundColor: highlight.color || '#38BDF8',
                  color: '#0F172A',
                  fontSize: 16,
                  fontWeight: 800,
                  padding: '3px 12px',
                  borderRadius: 8,
                  fontFamily: 'sans-serif',
                }}
              >
                {highlight.label}
              </div>
            )}
          </div>
        )}

        {/* Laser Scanline */}
        {typeof scanlineY === 'number' && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanlineY,
              height: 4,
              background: scanlineColor,
              boxShadow: `0 0 24px 6px ${scanlineColor}`,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
};
