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
    [0, 174, 320, 492, 688, 944, 1098, 1227, 1360],
    [1.05, 1.0, 1.04, 1.0, 1.04, 1.0, 1.04, 1.0, 1.05],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const theme = frame >= 492 && frame < 944 ? 'tile' : 'night';

  const scanDesktopY =
    frame >= 185 && frame <= 295
      ? interpolate(frame, [185, 295], [0, 560], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : undefined;

  return (
    <AbsoluteFill>
      {/* 44.8s (1.18x) Policy-Safe Explanatory Voiceover */}
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />

      {/* Synced Cut SFX */}
      {[0, 174, 320, 492, 688, 812, 944, 1098, 1227].map((f) => (
        <Sequence key={f} from={f} durationInFrames={35}>
          <Audio src={staticFile(f === 0 || f === 1227 ? 'sfx/pop.wav' : 'sfx/whoosh.wav')} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={185} durationInFrames={70}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.3} />
      </Sequence>

      <StudioStage theme={theme} cameraScale={cameraScale}>
        {/* Beat 1 (0 - 5.8s): Problem Hook */}
        <Sequence from={0} durationInFrames={174}>
          <AbsoluteFill>
            <CommentBubble
              author="Tienda_CCS"
              time="hace 1 h"
              text="¿Tienes fotos y detalles de lo que vendes?"
              top={310}
            />
            <ModuleCard
              src="captures/modules/mod_hero_title.png"
              width={820}
              top={920}
              accentColor="#EF4444"
              badgeText="No pierdas más clientes"
            />
            <TechBadge value="PROBLEMA" unit="Fotos sueltas = Ventas perdidas" x={540} y={1420} delayFrames={15} accentColor="#EF4444" />
          </AbsoluteFill>
        </Sequence>

        {/* Beat 2 (5.8 - 10.65s): Browser View + Fast Organization */}
        <Sequence from={174} durationInFrames={146}>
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
            <TechBadge value="SOLUCIÓN" unit="Todo Ordenado en Segundos" x={540} y={1420} delayFrames={15} accentColor="#38BDF8" />
          </AbsoluteFill>
        </Sequence>

        {/* Beat 3 (10.65 - 16.4s): ONLY Live Catalog Card (Low Mobile Data) */}
        <Sequence from={320} durationInFrames={172}>
          <SoloBeat
            src="captures/modules/mod_live_card.png"
            width={820}
            top={820}
            accentColor="#34D399"
            badgeText="Un Solo Enlace Liviano"
            techValue="< 1 seg"
            techUnit="Abre con pocos megas"
          />
        </Sequence>

        {/* Beat 4 (16.4 - 22.95s): ONLY Smart Search */}
        <Sequence from={492} durationInFrames={196}>
          <SoloBeat
            src="captures/modules/mod_search.png"
            accentColor="#38BDF8"
            badgeText="Paso 1 · Búsqueda al Instante"
            techValue="BUSCADOR"
            techUnit="Por Nombre, Talla o Marca"
          />
        </Sequence>

        {/* Beat 5 (22.95 - 27.05s): ONLY WhatsApp Cart Order */}
        <Sequence from={688} durationInFrames={124}>
          <SoloBeat
            src="captures/modules/mod_whatsapp.png"
            accentColor="#34D399"
            badgeText="Paso 2 · Carrito + WhatsApp"
            techValue="WHATSAPP"
            techUnit="Pedido Listo y Ordenado"
          />
        </Sequence>

        {/* Beat 6 (27.05 - 31.45s): ONLY Custom Store Design */}
        <Sequence from={812} durationInFrames={132}>
          <SoloBeat
            src="captures/modules/mod_design.png"
            accentColor="#A78BFA"
            badgeText="Paso 3 · Imagen Profesional"
            techValue="TU MARCA"
            techUnit="Logo, Portada y Colores"
          />
        </Sequence>

        {/* Beat 7 (31.45 - 36.6s): ONLY 6 Sectors */}
        <Sequence from={944} durationInFrames={154}>
          <SoloBeat
            src="captures/modules/mod_rubros.png"
            accentColor="#38BDF8"
            badgeText="Multi-Rubro"
            techValue="6 RUBROS"
            techUnit="Ropa, Tech, Ferretería y Más"
          />
        </Sequence>

        {/* Beat 8 (36.6 - 40.9s): ONLY 1-Min Signup */}
        <Sequence from={1098} durationInFrames={129}>
          <SoloBeat
            src="captures/modules/mod_signup.png"
            width={620}
            top={820}
            accentColor="#34D399"
            badgeText="Registro en 1 Minuto"
            techValue="1 MIN"
            techUnit="Solo con tu Correo"
          />
        </Sequence>

        {/* Beat 9 (40.9 - 45.33s): ONLY Final CTA */}
        <Sequence from={1227} durationInFrames={133}>
          <SoloBeat
            src="captures/modules/mod_cta.png"
            width={820}
            top={820}
            accentColor="#38BDF8"
            badgeText="Deja de responder lo mismo"
            techValue="VITRINA"
            techUnit="Crea tu catálogo hoy"
          />
        </Sequence>
      </StudioStage>

      {/* Top-Centered Minimalist Editorial Subtitles */}
      <EditorialSubtitle words={words} />
    </AbsoluteFill>
  );
};
