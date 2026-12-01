import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { CaptureShowcase } from '../components/CaptureShowcase';
import { TechBadge } from '../components/TechBadge';

/**
 * Scene 3 (38.5s - 67.0s | local frames 0 - 855):
 * Beat 1 (0-351): "Carga tus precios con IA" + violet laser scanline
 * Beat 2 (351-600): "Búsqueda sin rodeos" (SKU, talla, marca, en desorden)
 * Beat 3 (600-855): "Diseñado a tu estilo" + color theme swatches
 */
export const Scene3CaptureFeatures: React.FC = () => {
  const frame = useCurrentFrame();

  const imgY = interpolate(frame, [0, 350, 600, 855], [-260, -320, -450, -560], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const scanlineY =
    frame >= 110 && frame <= 260
      ? interpolate(frame, [110, 260], [625, 735], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : undefined;

  const highlight =
    frame < 351
      ? {
          top: 630,
          left: 16,
          width: 430,
          height: 110,
          color: '#A78BFA',
          label: 'Importador IA',
        }
      : frame < 600
        ? {
            top: 745,
            left: 16,
            width: 430,
            height: 110,
            color: '#38BDF8',
            label: 'Búsqueda Inteligente',
          }
        : {
            top: 850,
            left: 16,
            width: 430,
            height: 95,
            color: '#34D399',
            label: 'Tu Logo y Color',
          };

  return (
    <AbsoluteFill>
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
          scanlineY={scanlineY}
          scanlineColor="#A78BFA"
          highlight={highlight}
        />
      </div>

      {frame < 351 && (
        <TechBadge value="IA" unit="Pega lista o sube CSV" x={540} y={1450} delayFrames={20} accentColor="#A78BFA" />
      )}
      {frame >= 351 && frame < 600 && (
        <TechBadge value="SKU · TALLA" unit="Encuentra al instante" x={540} y={1450} delayFrames={360} accentColor="#38BDF8" />
      )}
      {frame >= 600 && (
        <TechBadge value="TU MARCA" unit="Cuadrícula o Lista" x={540} y={1450} delayFrames={610} accentColor="#34D399" />
      )}
    </AbsoluteFill>
  );
};
