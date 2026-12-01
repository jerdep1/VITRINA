import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptureShowcase } from '../components/CaptureShowcase';
import { TechBadge } from '../components/TechBadge';

/**
 * Scene 2 (14.2s - 38.5s | local frames 0 - 729):
 * Beat 1 (0-126): landing_mobile.png zoomed onto Ferretería Central card
 * Beat 2 (126-375): landing_features.png highlighting "Tasa BCV al día"
 * Beat 3 (375-540): landing_mobile.png highlighting "2 productos · $87.50 · Pedir por WhatsApp"
 * Beat 4 (540-729): landing_features.png highlighting "Pedido listo en WhatsApp"
 */
export const Scene2CaptureCatalog: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });

  // Beat 1: Mobile panned to Ferretería Central (0-130)
  // Beat 3: Mobile panned to WhatsApp cart footer (370-545)
  const isMobileBeat = frame < 135 || (frame >= 370 && frame < 550);
  const mobileY =
    frame < 135
      ? interpolate(frame, [0, 90], [-140, -210], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : interpolate(frame, [370, 460], [-190, -240], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Beat 2 & Beat 4: Features capture
  const isFeaturesBeat = (frame >= 125 && frame < 380) || frame >= 540;
  const featuresY =
    frame < 380
      ? interpolate(frame, [125, 220], [-80, -140], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [540, 630], [-140, -220], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });

  return (
    <AbsoluteFill>
      {/* Mobile Catalog Showcase */}
      {isMobileBeat && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 380,
            transform: `translateX(-50%) scale(${0.94 + 0.06 * enter})`,
          }}
        >
          <CaptureShowcase
            src="captures/landing_mobile.png"
            width={490}
            height={960}
            mode="phone"
            imgScale={1.0}
            imgY={0}
            highlight={
              frame < 135
                ? {
                    top: 575,
                    left: 26,
                    width: 410,
                    height: 300,
                    color: '#38BDF8',
                    label: 'Así lo ve tu cliente',
                  }
                : {
                    top: 810,
                    left: 30,
                    width: 402,
                    height: 70,
                    color: '#22C55E',
                    label: 'Carrito + WhatsApp',
                  }
            }
          />
        </div>
      )}

      {/* Features Capture (BCV + WhatsApp) */}
      {isFeaturesBeat && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 380,
            transform: 'translateX(-50%)',
          }}
        >
          <CaptureShowcase
            src="captures/landing_features.png"
            width={490}
            height={960}
            mode="phone"
            imgScale={1.0}
            imgY={0}
            highlight={
              frame < 380
                ? {
                    top: 405,
                    left: 16,
                    width: 430,
                    height: 110,
                    color: '#FBBF24',
                    label: 'Tasa BCV Automática',
                  }
                : {
                    top: 515,
                    left: 16,
                    width: 430,
                    height: 115,
                    color: '#34D399',
                    label: 'Mensaje Ordenado',
                  }
            }
          />
        </div>
      )}

      {frame >= 140 && frame < 375 && (
        <TechBadge value="BCV" unit="Actualizado Cada Mañana" x={540} y={1450} delayFrames={140} accentColor="#FBBF24" />
      )}
      {frame >= 550 && (
        <TechBadge value="WHATSAPP" unit="Cantidades + USD + Bs" x={540} y={1450} delayFrames={550} accentColor="#34D399" />
      )}
    </AbsoluteFill>
  );
};
