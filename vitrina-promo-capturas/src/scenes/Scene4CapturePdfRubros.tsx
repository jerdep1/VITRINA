import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { CaptureShowcase } from '../components/CaptureShowcase';
import { TechBadge } from '../components/TechBadge';

/**
 * Scene 4 (67.0s - 88.5s | local frames 0 - 645):
 * Beat 1 (0-300): "PDF con tu marca" in landing_rubros.png
 * Beat 2 (300-516): 6 real sector pills in landing_mobile.png (Ropa, Tecnología, Alimentos, Ferretería, Repuestos, Mayoristas)
 * Beat 3 (516-645): "Empieza gratis con hasta 20 productos" in landing_features.png
 */
export const Scene4CapturePdfRubros: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      {/* Beat 1: PDF con tu marca */}
      {frame < 305 && (
        <div style={{ position: 'absolute', left: '50%', top: 380, transform: 'translateX(-50%)' }}>
          <CaptureShowcase
            src="captures/landing_rubros.png"
            width={490}
            height={960}
            mode="phone"
            imgScale={1.0}
            imgY={0}
            highlight={{
              top: 525,
              left: 16,
              width: 430,
              height: 115,
              color: '#34D399',
              label: 'PDF con 1 Clic',
            }}
          />
        </div>
      )}

      {/* Beat 2: 6 Rubros */}
      {frame >= 305 && frame < 520 && (
        <div style={{ position: 'absolute', left: '50%', top: 380, transform: 'translateX(-50%)' }}>
          <CaptureShowcase
            src="captures/landing_mobile.png"
            width={490}
            height={960}
            mode="phone"
            imgScale={1.0}
            imgY={0}
            highlight={{
              top: 475,
              left: 16,
              width: 430,
              height: 105,
              color: '#38BDF8',
              label: 'Multi-Rubro',
            }}
          />
        </div>
      )}

      {/* Beat 3: Empieza gratis con hasta 20 productos */}
      {frame >= 520 && (
        <div style={{ position: 'absolute', left: '50%', top: 380, transform: 'translateX(-50%)' }}>
          <CaptureShowcase
            src="captures/landing_features.png"
            width={490}
            height={960}
            mode="phone"
            imgScale={1.0}
            imgY={0}
            highlight={{
              top: 335,
              left: 16,
              width: 430,
              height: 70,
              color: '#FBBF24',
              label: 'Plan Inicial Gratis',
            }}
          />
        </div>
      )}

      {frame < 305 && (
        <TechBadge value="PDF" unit="Con Fotos, Logo y $" x={540} y={1450} delayFrames={25} accentColor="#34D399" />
      )}
      {frame >= 305 && frame < 520 && (
        <TechBadge value="6 RUBROS" unit="Mayor y Detal" x={540} y={1450} delayFrames={315} accentColor="#38BDF8" />
      )}
      {frame >= 520 && (
        <TechBadge value="GRATIS" unit="Hasta 20 Productos" x={540} y={1450} delayFrames={530} accentColor="#FBBF24" />
      )}
    </AbsoluteFill>
  );
};
