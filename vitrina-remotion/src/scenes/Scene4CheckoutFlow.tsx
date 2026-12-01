import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';
import { PhoneFrame } from '../components/PhoneFrame';
import { TechBadge } from '../components/TechBadge';

const { fontFamily } = loadFont('normal', { weights: ['500', '700', '800'], subsets: ['latin'] });

/**
 * Scene 4 (60.0s - 93.0s | local frames 0 - 990):
 * Beat 1 (0-135): Buyer enters from smartphone
 * Beat 2 (135-320): Instant search + category filter + clear USD/Bs prices
 * Beat 3 (320-470): CartDrawer slides in with 3 items summing in USD & Bs
 * Beat 4 (470-750): Tap "Pedir por WhatsApp" -> X-Ray JSON packet -> clean WhatsApp message
 * Beat 5 (750-990): Split comparison: chaotic voice notes vs structured ready-to-charge order
 */
export const Scene4CheckoutFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Search typing animation (frames 135 - 240)
  const searchStr = 'Taladro';
  const typedLen = Math.floor(
    interpolate(frame, [145, 205], [0, searchStr.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const typedText = searchStr.slice(0, typedLen);

  // Cart drawer slide-in (frames 320 - 480)
  const cartSlide = spring({
    frame: Math.max(0, frame - 320),
    fps,
    config: { damping: 15, stiffness: 170 },
  });

  // WhatsApp X-Ray packet (frames 470 - 755)
  const showWaFlow = frame >= 470 && frame < 760;
  const packetProgress = interpolate(frame, [500, 610], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Comparison split (frames 750 - 990)
  const showCompare = frame >= 750;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Beats 1-3: Buyer Smartphone Experience (frames 0 - 475) */}
      {frame < 480 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 430,
            transform: 'translateX(-50%)',
            opacity: interpolate(frame, [455, 480], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          <PhoneFrame width={500} height={920}>
            <div style={{ padding: '64px 24px 24px', height: '100%', position: 'relative' }}>
              {/* Search bar */}
              <div
                style={{
                  backgroundColor: 'rgba(30,41,59,0.9)',
                  border: '1.5px solid rgba(56,189,248,0.5)',
                  borderRadius: 16,
                  padding: '14px 18px',
                  color: '#F8FAFC',
                  fontSize: 22,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                {typedText || 'Buscar producto...'}
              </div>

              {/* Category Pills */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
                {['Todos', 'Ferretería', 'Tech'].map((cat, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 99,
                      backgroundColor: i === 1 && frame > 180 ? '#38BDF8' : 'rgba(30,41,59,0.85)',
                      color: i === 1 && frame > 180 ? '#0F172A' : '#CBD5E1',
                      fontSize: 18,
                      fontWeight: 700,
                    }}
                  >
                    {cat}
                  </div>
                ))}
              </div>

              {/* Product Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { name: 'Taladro Percutor 20V', usd: '$45.00', bs: 'Bs 2.673,00' },
                  { name: 'Juego Mechas Titanio', usd: '$12.00', bs: 'Bs 712,80' },
                  { name: 'Guantes Seguridad', usd: '$8.00', bs: 'Bs 475,20' },
                ].map((p, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: 'rgba(15,23,42,0.88)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 18,
                      padding: '16px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700 }}>{p.name}</div>
                      <div style={{ color: '#FBBF24', fontSize: 18, fontWeight: 600, marginTop: 4 }}>{p.bs}</div>
                    </div>
                    <div style={{ color: '#34D399', fontSize: 24, fontWeight: 800 }}>{p.usd}</div>
                  </div>
                ))}
              </div>

              {/* Cart Drawer sliding in from bottom/right */}
              {frame >= 320 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 16,
                    right: 16,
                    bottom: 24,
                    transform: `translateY(${(1 - cartSlide) * 260}px)`,
                    backgroundColor: '#0F172A',
                    border: '2px solid #34D399',
                    borderRadius: 24,
                    padding: 22,
                    boxShadow: '0 -10px 40px rgba(0,0,0,0.7)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ color: '#94A3B8', fontSize: 18, fontWeight: 700 }}>CARRITO (3 ITEMS)</span>
                    <span style={{ color: '#34D399', fontSize: 24, fontWeight: 800 }}>$65.00</span>
                  </div>
                  <div style={{ color: '#FBBF24', fontSize: 20, fontWeight: 700, marginBottom: 14 }}>
                    Total BCV: Bs 3.861,00
                  </div>
                  <div
                    style={{
                      backgroundColor: '#22C55E',
                      color: '#052E16',
                      textAlign: 'center',
                      padding: '14px 0',
                      borderRadius: 14,
                      fontSize: 22,
                      fontWeight: 800,
                    }}
                  >
                    Pedir por WhatsApp →
                  </div>
                </div>
              )}
            </div>
          </PhoneFrame>
        </div>
      )}

      {/* Beat 4: WhatsApp X-Ray Packet -> Clean Order Bubble (frames 470 - 755) */}
      {showWaFlow && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: interpolate(frame, [470, 495, 735, 760], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {/* Circuit trace connecting app button to WhatsApp */}
          <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
            <line
              x1="540"
              y1="520"
              x2="540"
              y2="820"
              stroke="rgba(34,197,94,0.45)"
              strokeWidth="4"
              strokeDasharray="10 8"
            />
            <circle
              cx="540"
              cy={interpolate(packetProgress, [0, 1], [520, 820])}
              r="14"
              fill="#22C55E"
            />
          </svg>

          {/* Top Action Pill */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 430,
              transform: 'translateX(-50%)',
              backgroundColor: '#16A34A',
              color: '#FFFFFF',
              padding: '22px 44px',
              borderRadius: 20,
              fontSize: 32,
              fontWeight: 800,
              boxShadow: '0 0 40px rgba(34,197,94,0.5)',
            }}
          >
            Pedir por WhatsApp
          </div>

          {/* Formatted WhatsApp Message Card */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 760,
              transform: 'translateX(-50%)',
              width: 760,
              backgroundColor: '#064E3B',
              border: '2px solid #34D399',
              borderRadius: 26,
              padding: 34,
              color: '#ECFDF5',
              boxShadow: '0 25px 60px rgba(0,0,0,0.55)',
            }}
          >
            <div style={{ fontSize: 22, color: '#6EE7B7', fontWeight: 700, marginBottom: 14 }}>
              MENSAJE ESTRUCTURADO · WHATSAPP
            </div>
            <div style={{ fontSize: 26, lineHeight: 1.5, fontFamily: 'monospace' }}>
              <div>*Nuevo Pedido VitrinaBCV*</div>
              <div>1x Taladro Percutor 20V — $45.00</div>
              <div>1x Juego Mechas Titanio — $12.00</div>
              <div>1x Guantes Seguridad — $8.00</div>
              <div style={{ marginTop: 12, color: '#FBBF24', fontWeight: 700 }}>
                Total: $65.00 | Bs 3.861,00
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Beat 5: Chaotic voice notes vs Clean Ready Order (frames 750 - 990) */}
      {showCompare && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 440,
            transform: 'translateX(-50%)',
            width: 820,
            display: 'flex',
            flexDirection: 'column',
            gap: 32,
            opacity: interpolate(frame, [750, 775], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          {/* Chaotic side (crossed out) */}
          <div
            style={{
              backgroundColor: 'rgba(127,29,29,0.32)',
              border: '2px solid rgba(239,68,68,0.55)',
              borderRadius: 24,
              padding: '28px 34px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ color: '#FCA5A5', fontSize: 20, fontWeight: 700 }}>ANTES</div>
              <div style={{ color: '#FFFFFF', fontSize: 32, fontWeight: 800, marginTop: 4 }}>
                Audios de 3 min + capturas borrosas
              </div>
            </div>
            <div style={{ color: '#EF4444', fontSize: 44, fontWeight: 800 }}>✕</div>
          </div>

          {/* Clean side */}
          <div
            style={{
              backgroundColor: 'rgba(6,78,59,0.42)',
              border: '2px solid #34D399',
              borderRadius: 24,
              padding: '28px 34px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ color: '#6EE7B7', fontSize: 20, fontWeight: 700 }}>CON VITRINABCV</div>
              <div style={{ color: '#FFFFFF', fontSize: 32, fontWeight: 800, marginTop: 4 }}>
                Pedido exacto listo para cobrar
              </div>
            </div>
            <div style={{ color: '#34D399', fontSize: 44, fontWeight: 800 }}>✓</div>
          </div>
        </div>
      )}

      {frame >= 760 && (
        <TechBadge value="0 FRICCIÓN" unit="Listo para cobrar" x={540} y={1460} delayFrames={760} accentColor="#34D399" />
      )}
    </AbsoluteFill>
  );
};
