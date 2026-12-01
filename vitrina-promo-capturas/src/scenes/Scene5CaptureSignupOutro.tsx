import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptureShowcase } from '../components/CaptureShowcase';
import { TechBadge } from '../components/TechBadge';

/**
 * Scene 5 (88.5s - 104.16s | local frames 0 - 470):
 * Beat 1 (0-240): registro_mobile.png ("En 1 minuto tendrás tu enlace propio")
 * Beat 2 (240-470): landing_rubros.png dark CTA card ("¿Listo para tener tu enlace propio? Comenzar gratis")
 */
export const Scene5CaptureSignupOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const showOutro = frame >= 240;

  return (
    <AbsoluteFill>
      {/* Beat 1: Signup Screen */}
      {!showOutro && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 380,
            transform: `translateX(-50%) scale(${0.92 + 0.08 * pop})`,
          }}
        >
          <CaptureShowcase
            src="captures/registro_mobile.png"
            width={490}
            height={960}
            mode="phone"
            imgScale={1.04}
            highlight={{
              top: 575,
              left: 38,
              width: 386,
              height: 68,
              color: '#34D399',
              label: 'Listo en 1 Minuto',
            }}
          />
        </div>
      )}

      {/* Beat 2: Hero CTA Outro */}
      {showOutro && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 380,
            transform: 'translateX(-50%)',
            opacity: interpolate(frame, [240, 260], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          <CaptureShowcase
            src="captures/landing_rubros.png"
            width={490}
            height={960}
            mode="phone"
            imgScale={1.0}
            imgY={0}
            highlight={{
              top: 665,
              left: 18,
              width: 426,
              height: 195,
              color: '#34D399',
              label: 'Crea tu tienda hoy',
            }}
          />
        </div>
      )}

      {!showOutro && (
        <TechBadge value="1 MIN" unit="Tu Enlace Propio" x={540} y={1450} delayFrames={25} accentColor="#34D399" />
      )}
      {showOutro && (
        <TechBadge value="VITRINA" unit="Comienza Gratis Hoy" x={540} y={1450} delayFrames={260} accentColor="#38BDF8" />
      )}
    </AbsoluteFill>
  );
};
