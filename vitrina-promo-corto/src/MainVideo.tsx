import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import transcriptData from './data/transcript.json';
import { StudioStage } from './components/StudioStage';
import { EditorialSubtitle, WordTiming } from './components/EditorialSubtitle';
import { CommentBubble } from './components/CommentBubble';
import { CaptureShowcase } from './components/CaptureShowcase';
import { ModuleCard } from './components/ModuleCard';
import { TechBadge } from './components/TechBadge';

const words: WordTiming[] = transcriptData.words as WordTiming[];

const SoloBeat: React.FC<{
  src: string;
  accentColor: string;
  badgeText: string;
  techValue: string;
  techUnit: string;
  width?: number;
  top?: number;
}> = ({ src, accentColor, badgeText, techValue, techUnit, width = 860, top = 780 }) => {
  return (
    <AbsoluteFill>
      <ModuleCard src={src} width={width} top={top} accentColor={accentColor} badgeText={badgeText} />
      <TechBadge value={techValue} unit={techUnit} x={540} y={1420} delayFrames={6} accentColor={accentColor} />
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  const cameraScale = interpolate(
    frame,
    [0, 60, 288, 555, 964, 1147, 1425],
    [1.05, 1.0, 1.04, 1.0, 1.04, 1.0, 1.05],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const theme = frame >= 555 && frame < 964 ? 'tile' : 'night';

  const scanDesktopY =
    frame >= 75 && frame <= 185
      ? interpolate(frame, [75, 185], [0, 560], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : undefined;

  return (
    <AbsoluteFill>
      {/* 47s Policy-Safe Voiceover (same voice, zero payment/currency mentions) */}
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />

      {/* Synced Cut SFX */}
      {[0, 288, 382, 555, 757, 964, 1147, 1344].map((f) => (
        <Sequence key={f} from={f} durationInFrames={35}>
          <Audio src={staticFile(f === 0 || f === 1344 ? 'sfx/pop.wav' : 'sfx/whoosh.wav')} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={75} durationInFrames={70}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.3} />
      </Sequence>

      <StudioStage theme={theme} cameraScale={cameraScale}>
        {/* Beat 1 (0 - 2.0s): Hook */}
        <Sequence from={0} durationInFrames={60}>
          <AbsoluteFill>
            <CommentBubble
              author="Tienda_CCS"
              time="hace 1 h"
              text="¿Cómo haces para mostrar tu catálogo sin mandar listas eternas?"
              top={310}
            />
            <ModuleCard
              src="captures/modules/mod_hero_title.png"
              width={820}
              top={970}
              accentColor="#34D399"
              badgeText="Para Comercios en Venezuela"
            />
          </AbsoluteFill>
        </Sequence>

        {/* Beat 2 (2.0 - 9.6s): Desktop Browser + Lightweight Link */}
        <Sequence from={60} durationInFrames={228}>
          <AbsoluteFill>
            <div style={{ position: 'absolute', left: '50%', top: 480, transform: 'translateX(-50%)' }}>
              <CaptureShowcase
                src="captures/landing_desktop.png"
                width={920}
                height={620}
                mode="browser"
                scanlineY={scanDesktopY}
              />
            </div>
            <TechBadge value="< 1 seg" unit="Abre con pocos megas" x={540} y={1420} delayFrames={35} accentColor="#38BDF8" />
          </AbsoluteFill>
        </Sequence>

        {/* Beat 3 (9.6 - 12.75s): ONLY Live Catalog View */}
        <Sequence from={288} durationInFrames={94}>
          <SoloBeat
            src="captures/modules/mod_live_card.png"
            width={820}
            top={820}
            accentColor="#34D399"
            badgeText="Vista del Cliente"
            techValue="CATÁLOGO"
            techUnit="Claro y Ordenado"
          />
        </Sequence>

        {/* Beat 4 (12.75 - 18.5s): ONLY WhatsApp Cart Order */}
        <Sequence from={382} durationInFrames={173}>
          <SoloBeat
            src="captures/modules/mod_whatsapp.png"
            accentColor="#34D399"
            badgeText="Carrito Rápido"
            techValue="WHATSAPP"
            techUnit="Mensaje Ordenado"
          />
        </Sequence>

        {/* Beat 5 (18.5 - 25.25s): ONLY Smart Search */}
        <Sequence from={555} durationInFrames={202}>
          <SoloBeat
            src="captures/modules/mod_search.png"
            accentColor="#38BDF8"
            badgeText="Búsqueda Inteligente"
            techValue="SKU · TALLA"
            techUnit="Encuentra al Instante"
          />
        </Sequence>

        {/* Beat 6 (25.25 - 32.15s): ONLY Custom Store Design */}
        <Sequence from={757} durationInFrames={207}>
          <SoloBeat
            src="captures/modules/mod_design.png"
            accentColor="#34D399"
            badgeText="Personalización"
            techValue="TU MARCA"
            techUnit="Logo, Portada y Color"
          />
        </Sequence>

        {/* Beat 7 (32.15 - 38.25s): ONLY 6 Sectors */}
        <Sequence from={964} durationInFrames={183}>
          <SoloBeat
            src="captures/modules/mod_rubros.png"
            accentColor="#38BDF8"
            badgeText="Multi-Rubro"
            techValue="6 RUBROS"
            techUnit="Todo Tipo de Tienda"
          />
        </Sequence>

        {/* Beat 8 (38.25 - 44.8s): ONLY 1-Min Signup */}
        <Sequence from={1147} durationInFrames={197}>
          <SoloBeat
            src="captures/modules/mod_signup.png"
            width={620}
            top={820}
            accentColor="#34D399"
            badgeText="Registro en 1 Minuto"
            techValue="1 MIN"
            techUnit="Tu Enlace Propio"
          />
        </Sequence>

        {/* Beat 9 (44.8 - 47.5s): ONLY Final CTA */}
        <Sequence from={1344} durationInFrames={81}>
          <SoloBeat
            src="captures/modules/mod_cta.png"
            width={820}
            top={820}
            accentColor="#38BDF8"
            badgeText="Sin Complicaciones"
            techValue="VITRINA"
            techUnit="Crea tu tienda hoy"
          />
        </Sequence>
      </StudioStage>

      {/* Top-Centered Minimalist Editorial Subtitles */}
      <EditorialSubtitle words={words} />
    </AbsoluteFill>
  );
};
