import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';
import { TechBadge } from '../components/TechBadge';

const { fontFamily } = loadFont('normal', { weights: ['500', '700', '800'], subsets: ['latin'] });

/**
 * Scene 3 (36.0s - 60.0s | local frames 0 - 720):
 * Beat 1 (0-150): Chaotic pile of 100+ products in messy PDF/WhatsApp lists
 * Beat 2 (150-420): AI Laser Scanner extracting Name, Category, USD Price through PCB traces
 * Beat 3 (420-570): 6 structured product cards snap into a complete storefront grid
 * Beat 4 (570-720): Brand customization (logo + live color palette switching)
 */
export const Scene3AiImporter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // AI Laser Scanline over messy document (frames 150 - 380)
  const scanY = interpolate(frame, [150, 360], [450, 920], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Grid assembly (frames 415 - 575)
  const showGrid = frame >= 415 && frame < 575;

  // Brand customization (frames 565 - 720)
  const showBrand = frame >= 565;
  const brandIndex = Math.floor(Math.max(0, frame - 575) / 42) % 3;
  const brandThemes = [
    { name: 'TechStore CCS', color: '#38BDF8', bg: 'rgba(56,189,248,0.16)' },
    { name: 'FerreMax Pro', color: '#F59E0B', bg: 'rgba(245,158,11,0.16)' },
    { name: 'Moda Urbana', color: '#10B981', bg: 'rgba(16,185,129,0.16)' },
  ];
  const activeBrand = brandThemes[brandIndex];

  const extractedTags = [
    { label: 'Nombre', value: 'Audífonos Pro', color: '#38BDF8', delay: 205 },
    { label: 'Categoría', value: 'Tecnología', color: '#A78BFA', delay: 245 },
    { label: 'Precio USD', value: '$18.50', color: '#34D399', delay: 285 },
  ];

  const gridProducts = [
    { name: 'Audífonos Pro', price: '$18.50', cat: 'Tech' },
    { name: 'Taladro 20V', price: '$45.00', cat: 'Ferretería' },
    { name: 'Franela Oversize', price: '$14.00', cat: 'Ropa' },
    { name: 'Batería AGM', price: '$95.00', cat: 'Repuestos' },
    { name: 'Café Molido 500g', price: '$6.50', cat: 'Alimentos' },
    { name: 'Mouse Gamer', price: '$22.00', cat: 'Tech' },
  ];

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Beats 1 & 2: Messy Document + AI Laser Scanner (frames 0 - 420) */}
      {frame < 425 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: interpolate(frame, [395, 425], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          {/* Messy PDF / Text list card */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 430,
              transform: 'translateX(-50%)',
              width: 760,
              height: 510,
              borderRadius: 28,
              background: 'linear-gradient(145deg, #1E293B, #0F172A)',
              border: '1.5px solid rgba(167,139,250,0.45)',
              padding: 36,
              overflow: 'hidden',
              boxShadow: '0 28px 70px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ color: '#A78BFA', fontSize: 22, fontWeight: 700, marginBottom: 18 }}>
              LISTA_PROVEEDOR_100_ITEMS.PDF
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                '01. AUDIFONOS INALAMBRICOS PRO --- 18.5$',
                '02. TALADRO PERCUTOR 20V FERRETERIA $45',
                '03. FRANELA ALGODON OVERSIZE ROPA 14 USD',
                '04. BATERIA 12V REPUESTOS AUTO --- 95$',
                '05. CAFE MOLIDO 500G ALIMENTOS 6.50$',
                '06. MOUSE OPTICO RGB TECH -------- $22',
              ].map((line, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 22,
                    color: frame > 150 + i * 30 ? '#E2E8F0' : '#64748B',
                    backgroundColor: 'rgba(2,6,23,0.55)',
                    padding: '12px 16px',
                    borderRadius: 10,
                    border:
                      frame > 150 + i * 30
                        ? '1px solid rgba(56,189,248,0.45)'
                        : '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  {line}
                </div>
              ))}
            </div>

            {/* AI Laser Scanline */}
            {frame >= 150 && frame <= 375 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: scanY - 430,
                  height: 5,
                  background: 'linear-gradient(90deg, #38BDF8, #A78BFA, #38BDF8)',
                  boxShadow: '0 0 28px 8px rgba(167,139,250,0.65)',
                }}
              />
            )}
          </div>

          {/* Extracted AI Tokens below */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 1010,
              transform: 'translateX(-50%)',
              width: 780,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            {extractedTags.map((tag, idx) => {
              const pop = spring({
                frame: Math.max(0, frame - tag.delay),
                fps,
                config: { damping: 14, stiffness: 190 },
              });
              if (frame < tag.delay) return null;
              return (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    transform: `translateY(${(1 - pop) * 30}px) scale(${0.9 + 0.1 * pop})`,
                    opacity: pop,
                    background: 'rgba(15,23,42,0.92)',
                    border: `1.5px solid ${tag.color}`,
                    borderRadius: 18,
                    padding: '18px 20px',
                    textAlign: 'center',
                    boxShadow: `0 12px 30px rgba(0,0,0,0.45)`,
                  }}
                >
                  <div style={{ color: tag.color, fontSize: 18, fontWeight: 700 }}>{tag.label}</div>
                  <div style={{ color: '#FFFFFF', fontSize: 26, fontWeight: 800, marginTop: 6 }}>{tag.value}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Beat 3: Complete Storefront Grid Assembling (frames 415 - 575) */}
      {showGrid && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 430,
            transform: 'translateX(-50%)',
            width: 820,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 22,
            opacity: interpolate(frame, [545, 575], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          {gridProducts.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (420 + idx * 14)),
              fps,
              config: { damping: 14, stiffness: 190 },
            });
            return (
              <div
                key={idx}
                style={{
                  transform: `scale(${0.85 + 0.15 * p})`,
                  opacity: p,
                  background: 'linear-gradient(145deg, #1E293B, #0F172A)',
                  border: '1.5px solid rgba(56,189,248,0.4)',
                  borderRadius: 22,
                  padding: '22px 24px',
                  boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
                }}
              >
                <div style={{ color: '#38BDF8', fontSize: 18, fontWeight: 700 }}>{item.cat}</div>
                <div style={{ color: '#FFFFFF', fontSize: 28, fontWeight: 800, marginTop: 6 }}>{item.name}</div>
                <div style={{ color: '#34D399', fontSize: 30, fontWeight: 800, marginTop: 12 }}>{item.price}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Beat 4: Custom Logo & Colors (frames 565 - 720) */}
      {showBrand && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 430,
            transform: 'translateX(-50%)',
            width: 780,
            opacity: interpolate(frame, [565, 585], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          {/* Storefront preview header */}
          <div
            style={{
              borderRadius: 28,
              background: 'linear-gradient(145deg, #1E293B, #0F172A)',
              border: `2px solid ${activeBrand.color}`,
              padding: 36,
              boxShadow: `0 25px 65px rgba(0,0,0,0.6)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 32 }}>
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: 22,
                  background: activeBrand.bg,
                  border: `2px solid ${activeBrand.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: activeBrand.color,
                  fontSize: 38,
                  fontWeight: 800,
                }}
              >
                {activeBrand.name.charAt(0)}
              </div>
              <div>
                <div style={{ color: '#94A3B8', fontSize: 20, fontWeight: 600 }}>TU MARCA PERSONALIZADA</div>
                <div style={{ color: '#FFFFFF', fontSize: 40, fontWeight: 800 }}>{activeBrand.name}</div>
              </div>
            </div>

            {/* Color Swatches */}
            <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
              {brandThemes.map((t, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 68,
                    borderRadius: 16,
                    backgroundColor: t.color,
                    border: i === brandIndex ? '4px solid #FFFFFF' : '2px solid transparent',
                    transform: i === brandIndex ? 'scale(1.06)' : 'scale(1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0F172A',
                    fontWeight: 800,
                    fontSize: 22,
                  }}
                >
                  {i === brandIndex ? 'ACTIVO' : ''}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Callout Badges */}
      {frame >= 155 && frame < 420 && (
        <TechBadge value="IA" unit="Escáner Automático" x={540} y={1460} delayFrames={155} accentColor="#A78BFA" />
      )}
      {frame >= 425 && frame < 575 && (
        <TechBadge value="100+" unit="Productos en seg" x={540} y={1460} delayFrames={425} accentColor="#34D399" />
      )}
    </AbsoluteFill>
  );
};
