import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CommentBubble } from '../components/CommentBubble';
import { CaptureShowcase } from '../components/CaptureShowcase';
import { TechBadge } from '../components/TechBadge';

/**
 * Scene 1 (0.0s - 14.2s | frames 0 - 426):
 * Beat 1 (0-135): CommentBubble + real landing_mobile.png zooming in
 * Beat 2 (135-300): Real landing_desktop.png in browser frame + cyan X-Ray scanline
 * Beat 3 (300-426): Zoom into live Ferretería Central card + TechBadge
 */
export const Scene1CaptureHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phonePop = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const phoneY = interpolate(phonePop, [0, 1], [110, 0]);

  const showMobile = frame < 145;
  const showDesktop = frame >= 135;

  const desktopPop = spring({ frame: Math.max(0, frame - 135), fps, config: { damping: 14, stiffness: 130 } });
  const scanlineY =
    frame >= 165 && frame <= 265
      ? interpolate(frame, [165, 265], [0, 580], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : undefined;

  // Zoom into the right-hand Ferretería Central card in Beat 3 (frames 290 - 426)
  const zoomScale = interpolate(frame, [290, 355], [1, 1.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const zoomX = interpolate(frame, [290, 355], [0, -180], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      {/* Beat 1: Hook CommentBubble */}
      {frame < 145 && (
        <div
          style={{
            opacity: interpolate(frame, [118, 145], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          <CommentBubble
            author="Tienda_CCS"
            time="hace 1 h"
            text="¿Cómo haces para mostrar precios en $ y Bs sin volverte loco?"
            top={315}
          />
        </div>
      )}

      {/* Beat 1: Real Mobile Landing Capture */}
      {showMobile && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 500 + phoneY,
            transform: 'translateX(-50%)',
            opacity: interpolate(frame, [120, 145], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          <CaptureShowcase src="captures/landing_mobile.png" width={460} height={920} mode="phone" />
        </div>
      )}

      {/* Beats 2 & 3: Real Desktop Landing Capture inside Browser Frame */}
      {showDesktop && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 510,
            transform: `translateX(-50%) scale(${0.92 + 0.08 * desktopPop})`,
            opacity: desktopPop,
          }}
        >
          <CaptureShowcase
            src="captures/landing_desktop.png"
            width={920}
            height={630}
            mode="browser"
            imgScale={zoomScale}
            imgX={zoomX}
            scanlineY={scanlineY}
            highlight={
              frame >= 310
                ? {
                    top: 110,
                    left: 440,
                    width: 440,
                    height: 360,
                    color: '#34D399',
                    label: 'Catálogo en Vivo',
                  }
                : undefined
            }
          />
        </div>
      )}

      {frame >= 300 && (
        <TechBadge value="< 1 seg" unit="Enlace Ultra Liviano" x={540} y={1390} delayFrames={300} accentColor="#38BDF8" />
      )}
    </AbsoluteFill>
  );
};
