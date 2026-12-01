import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';
import { PhoneFrame } from '../components/PhoneFrame';
import { TechBadge } from '../components/TechBadge';

const { fontFamily } = loadFont('normal', { weights: ['500', '700', '800'], subsets: ['latin'] });

/**
 * Scene 5 (93.0s - 111.0s | local frames 0 - 540):
 * Beat 1 (0-210): Multi-industry carousel (Ropa, Tecnología, Alimentos, Repuestos, Ferretería, Mayor)
 * Beat 2 (210-355): Precision clockwork gears behind VitrinaBCV
 * Beat 3 (355-540): Hero CTA outro ("VitrinaBCV · Piloto Automático")
 */
export const Scene5Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const industries = [
    { title: 'Ropa y Moda', color: '#EC4899' },
    { title: 'Tecnología', color: '#38BDF8' },
    { title: 'Alimentos', color: '#34D399' },
    { title: 'Repuestos', color: '#F59E0B' },
    { title: 'Ferretería', color: '#FB923C' },
    { title: 'Ventas al Mayor', color: '#A78BFA' },
  ];

  // Horizontal carousel scroll (frames 0 - 210)
  const carouselX = interpolate(frame, [0, 210], [180, -1380], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Hero outro entrance (frames 215 - 540)
  const heroPop = spring({
    frame: Math.max(0, frame - 215),
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  const gearRotation = frame * 1.4;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Beat 1: Multi-Rubro Horizontal Carousel */}
      {frame < 225 && (
        <div
          style={{
            position: 'absolute',
            top: 560,
            left: 0,
            display: 'flex',
            gap: 32,
            transform: `translateX(${carouselX}px)`,
            opacity: interpolate(frame, [195, 225], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          {industries.map((ind, i) => (
            <div
              key={i}
              style={{
                width: 360,
                height: 440,
                borderRadius: 28,
                background: 'linear-gradient(145deg, #1E293B, #0F172A)',
                border: `2px solid ${ind.color}`,
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 24px 55px rgba(0,0,0,0.55)',
              }}
            >
              <div style={{ color: ind.color, fontSize: 20, fontWeight: 700 }}>RUBRO #{i + 1}</div>
              <div style={{ color: '#FFFFFF', fontSize: 38, fontWeight: 800, lineHeight: 1.15 }}>{ind.title}</div>
              <div
                style={{
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  borderRadius: 12,
                  padding: '10px 16px',
                  color: '#E2E8F0',
                  fontSize: 20,
                  fontWeight: 600,
                }}
              >
                Tasa BCV + WhatsApp
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Beats 2 & 3: Precision Clockwork + Hero Smartphone Outro */}
      {frame >= 215 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: heroPop,
          }}
        >
          {/* Rotating blueprint precision rings behind phone */}
          <svg
            width="900"
            height="900"
            viewBox="0 0 900 900"
            style={{
              position: 'absolute',
              left: '50%',
              top: 440,
              transform: `translateX(-50%) rotate(${gearRotation}deg)`,
              opacity: 0.35,
            }}
          >
            <circle cx="450" cy="450" r="360" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="18 14" />
            <circle cx="450" cy="450" r="290" fill="none" stroke="#34D399" strokeWidth="2" strokeDasharray="8 10" />
          </svg>

          {/* Hero Phone */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 450,
              transform: `translateX(-50%) scale(${0.92 + 0.08 * heroPop})`,
            }}
          >
            <PhoneFrame width={450} height={820} xrayAmount={0.25}>
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 36,
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: 28,
                    background: 'linear-gradient(135deg, #38BDF8, #0284C7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    fontSize: 52,
                    fontWeight: 800,
                    marginBottom: 28,
                    boxShadow: '0 0 40px rgba(56,189,248,0.45)',
                  }}
                >
                  V
                </div>
                <div style={{ color: '#FFFFFF', fontSize: 44, fontWeight: 800 }}>VitrinaBCV</div>
                <div style={{ color: '#94A3B8', fontSize: 22, marginTop: 12, lineHeight: 1.4 }}>
                  Catálogo digital con tasa BCV automática y pedidos por WhatsApp
                </div>
                <div
                  style={{
                    marginTop: 34,
                    backgroundColor: '#34D399',
                    color: '#052E16',
                    padding: '16px 34px',
                    borderRadius: 16,
                    fontSize: 24,
                    fontWeight: 800,
                  }}
                >
                  Piloto Automático
                </div>
              </div>
            </PhoneFrame>
          </div>
        </div>
      )}

      {frame >= 355 && (
        <TechBadge value="VITRINABCV" unit="Crea tu catálogo hoy" x={540} y={1460} delayFrames={355} accentColor="#38BDF8" />
      )}
    </AbsoluteFill>
  );
};
