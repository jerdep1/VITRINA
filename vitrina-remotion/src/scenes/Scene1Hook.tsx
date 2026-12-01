import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';
import { CommentBubble } from '../components/CommentBubble';
import { PhoneFrame } from '../components/PhoneFrame';
import { TechBadge } from '../components/TechBadge';

const { fontFamily } = loadFont('normal', { weights: ['500', '700', '800'], subsets: ['latin'] });

/**
 * Scene 1 (0.0s - 14.5s | frames 0 - 435):
 * Beat 1 (0-65): CommentBubble + chaotic "¿Precio?" pings on PDF phone
 * Beat 2 (65-145): Rapid Bs counter + crossed-out PDF & calculator
 * Beat 3 (145-295): Rising USD chart vs static cracked PDF
 * Beat 4 (295-435): Cyan X-Ray scanline sweep revealing VitrinaBCV internal blueprint
 */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Continuous phone entrance + subtle float
  const phonePop = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const phoneY = interpolate(phonePop, [0, 1], [120, 0]) + Math.sin(frame * 0.06) * 6;

  // Beat 2: Rising Bs rate counter (frames 60-280)
  const bcvRate = interpolate(frame, [60, 270], [42.1, 68.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 2: Red X stamp on old PDF (starts frame 80)
  const xStamp = spring({ frame: Math.max(0, frame - 80), fps, config: { damping: 12, stiffness: 220 } });

  // Beat 4: X-Ray scanline sweep (frames 295-410)
  const xrayAmount = interpolate(frame, [295, 360], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const scanlineY =
    frame >= 290 && frame <= 385
      ? interpolate(frame, [290, 385], [0, 900], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : undefined;

  const chats = [
    { text: '¿Precio del taladro en Bs?', delay: 8 },
    { text: '¿A qué tasa estás calculando hoy?', delay: 24 },
    { text: 'Ese PDF dice otro precio...', delay: 42 },
  ];

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Beat 1 Hook Comment Bubble (0 - 155 frames) */}
      {frame < 165 && (
        <div
          style={{
            opacity: interpolate(frame, [135, 165], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          <CommentBubble
            author="Tienda_CCS"
            time="hace 1 h"
            text="¿Cómo haces para no volverte loco cambiando precios todos los días?"
            top={315}
          />
        </div>
      )}

      {/* Center Smartphone */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 520 + phoneY,
          transform: 'translateX(-50%)',
        }}
      >
        <PhoneFrame width={470} height={880} xrayAmount={xrayAmount} scanlineY={scanlineY}>
          {/* Normal / Chaotic PDF Screen */}
          <div style={{ padding: '68px 26px 26px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 20,
              }}
            >
              <span style={{ color: '#94A3B8', fontSize: 22, fontWeight: 700 }}>Lista_Precios_V4.pdf</span>
              <span
                style={{
                  backgroundColor: 'rgba(239,68,68,0.2)',
                  color: '#FCA5A5',
                  padding: '4px 12px',
                  borderRadius: 8,
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                DESACTUALIZADO
              </span>
            </div>

            {/* Incoming chaotic messages */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 26 }}>
              {chats.map((c, idx) => {
                const msgPop = spring({
                  frame: Math.max(0, frame - c.delay),
                  fps,
                  config: { damping: 14, stiffness: 190 },
                });
                return (
                  <div
                    key={idx}
                    style={{
                      transform: `translateY(${(1 - msgPop) * 24}px) scale(${0.92 + 0.08 * msgPop})`,
                      opacity: msgPop,
                      backgroundColor: 'rgba(30, 41, 59, 0.92)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 16,
                      padding: '14px 18px',
                      color: '#F8FAFC',
                      fontSize: 22,
                      fontWeight: 600,
                    }}
                  >
                    {c.text}
                  </div>
                );
              })}
            </div>

            {/* Static PDF block with red X */}
            <div
              style={{
                position: 'relative',
                height: 330,
                borderRadius: 20,
                background: 'linear-gradient(145deg, #1E293B, #0F172A)',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: 20, color: '#94A3B8', marginBottom: 10 }}>CATÁLOGO ESTÁTICO</div>
                <div style={{ height: 14, width: '80%', backgroundColor: '#334155', borderRadius: 6, marginBottom: 12 }} />
                <div style={{ height: 14, width: '60%', backgroundColor: '#334155', borderRadius: 6, marginBottom: 12 }} />
                <div style={{ height: 14, width: '72%', backgroundColor: '#334155', borderRadius: 6 }} />
              </div>

              {/* Dollar spike mini-chart */}
              <svg width="100%" height="120" viewBox="0 0 360 120">
                <polyline
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="4"
                  strokeLinecap="round"
                  points="10,100 80,88 150,76 220,52 290,34 350,14"
                  strokeDasharray={420}
                  strokeDashoffset={interpolate(frame, [145, 250], [420, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })}
                />
              </svg>

              {/* Red X Stamp */}
              {frame > 80 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${1.4 - 0.4 * xStamp})`,
                    opacity: xStamp * (1 - xrayAmount),
                  }}
                >
                  <div
                    style={{
                      border: '6px solid #EF4444',
                      color: '#EF4444',
                      borderRadius: 18,
                      padding: '8px 26px',
                      fontSize: 44,
                      fontWeight: 800,
                      transform: 'rotate(-10deg)',
                      backgroundColor: 'rgba(15, 23, 42, 0.85)',
                    }}
                  >
                    OBSOLETO
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* X-Ray Blueprint Internals revealed in Beat 4 */}
          {xrayAmount > 0.05 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                padding: '76px 28px',
                opacity: xrayAmount,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                zIndex: 20,
              }}
            >
              <div
                style={{
                  border: '1.5px solid #38BDF8',
                  borderRadius: 16,
                  padding: 18,
                  backgroundColor: 'rgba(8, 47, 73, 0.55)',
                }}
              >
                <div style={{ color: '#38BDF8', fontSize: 18, fontWeight: 700, letterSpacing: 1.5 }}>
                  ARQUITECTURA VITRINABCV
                </div>
                <div style={{ color: '#E0F2FE', fontSize: 28, fontWeight: 800, marginTop: 4 }}>
                  Sincronización Automática
                </div>
              </div>

              {/* Glowing internal PCB traces */}
              <svg width="100%" height="440" viewBox="0 0 400 440">
                <rect x="30" y="20" width="340" height="90" rx="14" fill="rgba(15,23,42,0.8)" stroke="#38BDF8" strokeWidth="2" />
                <text x="54" y="72" fill="#E0F2FE" fontSize="22" fontWeight="700">1. Motor Tasa BCV (CRON)</text>

                <line x1="200" y1="110" x2="200" y2="170" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 6" />
                <rect x="30" y="170" width="340" height="90" rx="14" fill="rgba(15,23,42,0.8)" stroke="#38BDF8" strokeWidth="2" />
                <text x="54" y="222" fill="#E0F2FE" fontSize="22" fontWeight="700">2. Importador Gemini AI</text>

                <line x1="200" y1="260" x2="200" y2="320" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 6" />
                <rect x="30" y="320" width="340" height="90" rx="14" fill="rgba(15,23,42,0.8)" stroke="#34D399" strokeWidth="2" />
                <text x="54" y="372" fill="#D1FAE5" fontSize="22" fontWeight="700">3. Pedido WhatsApp</text>
              </svg>
            </div>
          )}
        </PhoneFrame>
      </div>

      {/* Lower Technical Callouts (safe zone y <= 1500) */}
      {frame >= 60 && frame < 295 && (
        <TechBadge
          value={`Bs ${bcvRate.toFixed(2)}`}
          unit="/ USD"
          x={540}
          y={1465}
          delayFrames={60}
          accentColor="#EF4444"
        />
      )}
      {frame >= 305 && (
        <TechBadge
          value="RAYOS X"
          unit="Modo Blueprint"
          x={540}
          y={1465}
          delayFrames={305}
          accentColor="#38BDF8"
        />
      )}
    </AbsoluteFill>
  );
};
