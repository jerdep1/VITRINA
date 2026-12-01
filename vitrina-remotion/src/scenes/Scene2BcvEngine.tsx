import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';
import { TechBadge } from '../components/TechBadge';

const { fontFamily } = loadFont('normal', { weights: ['500', '700', '800'], subsets: ['latin'] });

/**
 * Scene 2 (14.5s - 36.0s | local frames 0 - 645):
 * Beat 1 (0-130): 3-layer exploded architecture (UI, Logic, Cloud BCV)
 * Beat 2 (130-300): Cloud Cron Engine fetching BCV rate daily + glowing pulse traces
 * Beat 3 (300-460): Macro zoom into product card recalculating Bs in milliseconds
 * Beat 4 (460-645): Crossed-out old habits (Edit, PDF, Calculator) replaced by verified green state
 */
export const Scene2BcvEngine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Exploded layer separation
  const explode = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const layerGap = interpolate(explode, [0, 1], [0, 175]);

  // Pulse traveling up from Cloud BCV to UI layer
  const pulseProgress = (frame % 45) / 45;
  const pulseY = interpolate(pulseProgress, [0, 1], [1160, 560]);

  // Odometer Bs calculation in Beat 3 (frames 300-440)
  const bsPrice = interpolate(frame, [305, 375], [1050.0, 1485.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Beat 3 macro card focus
  const showMacroCard = frame >= 290 && frame < 480;
  const macroOpacity = interpolate(frame, [290, 310, 455, 480], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 4 myth busters
  const showMyths = frame >= 475;
  const mythsOpacity = interpolate(frame, [475, 495], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Exploded 3-Layer Stack (visible frames 0 - 300) */}
      {frame < 310 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: interpolate(frame, [280, 310], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          {/* Glowing data beam connecting layers */}
          <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
            <line
              x1="540"
              y1="560"
              x2="540"
              y2="1180"
              stroke="rgba(56,189,248,0.35)"
              strokeWidth="4"
              strokeDasharray="10 10"
            />
            <circle cx="540" cy={pulseY} r="12" fill="#38BDF8" />
            <circle cx="540" cy={pulseY} r="24" fill="rgba(56,189,248,0.25)" />
          </svg>

          {/* Layer 1: Storefront UI */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 520 - layerGap * 0.4,
              transform: 'translateX(-50%) perspective(900px) rotateX(18deg)',
              width: 680,
              height: 220,
              borderRadius: 24,
              background: 'linear-gradient(145deg, rgba(30,41,59,0.92), rgba(15,23,42,0.96))',
              border: '2px solid rgba(56,189,248,0.6)',
              padding: '24px 32px',
              boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ color: '#38BDF8', fontSize: 20, fontWeight: 700 }}>CAPA 1 · INTERFAZ CLIENTE</div>
            <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 800, marginTop: 8 }}>
              Catálogo Web Dinámico
            </div>
            <div style={{ color: '#94A3B8', fontSize: 22, marginTop: 8 }}>
              Precios vivos en $ USD y Bs
            </div>
          </div>

          {/* Layer 2: Recalculation Logic */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 740,
              transform: 'translateX(-50%) perspective(900px) rotateX(18deg)',
              width: 680,
              height: 220,
              borderRadius: 24,
              background: 'linear-gradient(145deg, rgba(20,83,45,0.85), rgba(6,78,59,0.92))',
              border: '2px solid rgba(52,211,153,0.65)',
              padding: '24px 32px',
              boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ color: '#34D399', fontSize: 20, fontWeight: 700 }}>CAPA 2 · MOTOR DE CÁLCULO</div>
            <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 800, marginTop: 8 }}>
              Conversión Instantánea
            </div>
            <div style={{ color: '#A7F3D0', fontSize: 22, marginTop: 8 }}>
              precio_bs = precio_usd × tasa_bcv
            </div>
          </div>

          {/* Layer 3: Cloud Cron BCV */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 960 + layerGap * 0.4,
              transform: 'translateX(-50%) perspective(900px) rotateX(18deg)',
              width: 680,
              height: 220,
              borderRadius: 24,
              background: 'linear-gradient(145deg, rgba(15,23,42,0.95), rgba(2,6,23,0.98))',
              border: '2px solid rgba(251,191,36,0.7)',
              padding: '24px 32px',
              boxShadow: '0 25px 50px rgba(0,0,0,0.55)',
            }}
          >
            <div style={{ color: '#FBBF24', fontSize: 20, fontWeight: 700 }}>CAPA 3 · NUBE & CRON DIARIO</div>
            <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 800, marginTop: 8 }}>
              Consulta Oficial BCV
            </div>
            <div style={{ color: '#FDE68A', fontSize: 22, marginTop: 8 }}>
              Sincronización automática cada día
            </div>
          </div>
        </div>
      )}

      {/* Beat 3: Macro Product Card Recalculation */}
      {showMacroCard && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 500,
            transform: 'translateX(-50%)',
            width: 760,
            opacity: macroOpacity,
            borderRadius: 32,
            background: 'linear-gradient(145deg, #1E293B, #0F172A)',
            border: '2px solid rgba(56,189,248,0.5)',
            padding: 40,
            boxShadow: '0 30px 80px rgba(0,0,0,0.65)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <span style={{ color: '#38BDF8', fontSize: 22, fontWeight: 700 }}>FERRETERÍA · SKU-104</span>
            <span
              style={{
                backgroundColor: 'rgba(52,211,153,0.18)',
                color: '#34D399',
                padding: '6px 16px',
                borderRadius: 99,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              ACTUALIZADO EN VIVO
            </span>
          </div>

          <div style={{ color: '#FFFFFF', fontSize: 42, fontWeight: 800, marginBottom: 28 }}>
            Taladro Percutor 20V
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: 'rgba(2, 6, 23, 0.7)',
              borderRadius: 20,
              padding: '28px 32px',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <div>
              <div style={{ color: '#94A3B8', fontSize: 20, fontWeight: 600 }}>PRECIO BASE</div>
              <div style={{ color: '#FFFFFF', fontSize: 54, fontWeight: 800 }}>$25.00</div>
            </div>
            <div style={{ fontSize: 42, color: '#38BDF8' }}>→</div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#FBBF24', fontSize: 20, fontWeight: 700 }}>EN BOLÍVARES (BCV)</div>
              <div style={{ color: '#FBBF24', fontSize: 54, fontWeight: 800 }}>
                Bs {bsPrice.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Beat 4: No manual editing, no PDFs, no calculator errors */}
      {showMyths && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 470,
            transform: 'translateX(-50%)',
            width: 780,
            opacity: mythsOpacity,
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          {[
            { label: 'Sin editar imágenes', delay: 480 },
            { label: 'Sin reenviar catálogos PDF', delay: 520 },
            { label: 'Sin errores de calculadora', delay: 560 },
          ].map((item, i) => {
            const p = spring({ frame: Math.max(0, frame - item.delay), fps, config: { damping: 14, stiffness: 180 } });
            return (
              <div
                key={i}
                style={{
                  transform: `translateX(${(1 - p) * 60}px)`,
                  opacity: p,
                  background: 'linear-gradient(145deg, rgba(15,23,42,0.92), rgba(30,41,59,0.88))',
                  border: '1.5px solid rgba(52,211,153,0.45)',
                  borderRadius: 22,
                  padding: '28px 34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ color: '#F8FAFC', fontSize: 34, fontWeight: 700 }}>{item.label}</span>
                <span
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(52,211,153,0.2)',
                    color: '#34D399',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 30,
                    fontWeight: 800,
                  }}
                >
                  ✓
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Callout Badges */}
      {frame >= 130 && frame < 305 && (
        <TechBadge value="CRON" unit="Tasa BCV Diaria" x={540} y={1460} delayFrames={130} accentColor="#FBBF24" />
      )}
      {frame >= 305 && frame < 480 && (
        <TechBadge value="< 5 ms" unit="Recálculo Exacto" x={540} y={1460} delayFrames={305} accentColor="#34D399" />
      )}
    </AbsoluteFill>
  );
};
