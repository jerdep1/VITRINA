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
    [0, 255, 477, 618, 755, 885, 1020, 1155, 1275],
    [1.04, 1.0, 1.04, 1.0, 1.04, 1.0, 1.04, 1.0, 1.04],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const theme = frame >= 618 && frame < 1020 ? 'tile' : 'night';

  const scanDesktopY =
    frame >= 270 && frame <= 385
      ? interpolate(frame, [270, 385], [0, 560], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : undefined;

  return (
    <AbsoluteFill>
      {/* Natural Educational Voiceover (zero artificial speed-up, zero banned terms) */}
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />

      {/* Clean Synced Cut SFX */}
      {[0, 255, 477, 618, 755, 885, 1020, 1155].map((f) => (
        <Sequence key={f} from={f} durationInFrames={35}>
          <Audio src={staticFile(f === 0 || f === 1155 ? 'sfx/pop.wav' : 'sfx/whoosh.wav')} volume={0.25} />
        </Sequence>
      ))}
      <Sequence from={270} durationInFrames={65}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.26} />
      </Sequence>

      <StudioStage theme={theme} cameraScale={cameraScale}>
        {/* Beat 1 (0 - 8.5s): Hook — Stop sending loose photos */}
        <Sequence from={0} durationInFrames={255}>
          <AbsoluteFill>
            <CommentBubble
              author="Emprendedor"
              time="hace 1 h"
              text="¿Tienes fotos y detalles de lo que vendes?"
              top={310}
            />
            <ModuleCard
              src="captures/modules/mod_edu_products.png"
              width={660}
              top={940}
              accentColor="#38BDF8"
              badgeText="Todo en un solo lugar"
            />
            <TechBadge value="TIP #1" unit="No envíes fotos sueltas" x={540} y={1420} delayFrames={15} accentColor="#38BDF8" />
          </AbsoluteFill>
        </Sequence>

        {/* Beat 2 (8.5 - 15.9s): Buyer decides in seconds */}
        <Sequence from={255} durationInFrames={222}>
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
            <TechBadge value="CLAVE" unit="Claridad en Segundos" x={540} y={1420} delayFrames={15} accentColor="#34D399" />
          </AbsoluteFill>
        </Sequence>

        {/* Beat 3 (15.9 - 20.6s): Digital Showcase (Fresh Capture) */}
        <Sequence from={477} durationInFrames={141}>
          <SoloBeat
            src="captures/modules/mod_edu_instant.png"
            width={840}
            top={800}
            accentColor="#34D399"
            badgeText="Vitrina Digital"
            techValue="ORDEN"
            techUnit="Espacio Limpio"
          />
        </Sequence>

        {/* Beat 4 (20.6 - 25.15s): Organized by Category */}
        <Sequence from={618} durationInFrames={137}>
          <SoloBeat
            src="captures/modules/mod_edu_rubros.png"
            accentColor="#38BDF8"
            badgeText="Por Categoría"
            techValue="CATEGORÍAS"
            techUnit="Fácil de Explorar"
          />
        </Sequence>

        {/* Beat 5 (25.15 - 29.5s): Search by Name or Size */}
        <Sequence from={755} durationInFrames={130}>
          <SoloBeat
            src="captures/modules/mod_search.png"
            accentColor="#38BDF8"
            badgeText="Búsqueda en Segundos"
            techValue="BUSCADOR"
            techUnit="Por Nombre o Talla"
          />
        </Sequence>

        {/* Beat 6 (29.5 - 34.0s): Professional Logo & Colors */}
        <Sequence from={885} durationInFrames={135}>
          <SoloBeat
            src="captures/modules/mod_design.png"
            accentColor="#A78BFA"
            badgeText="Imagen Profesional"
            techValue="TU MARCA"
            techUnit="Tu Logo y Tus Colores"
          />
        </Sequence>

        {/* Beat 7 (34.0 - 38.5s): Save Hours Every Day */}
        <Sequence from={1020} durationInFrames={135}>
          <SoloBeat
            src="captures/modules/mod_edu_products.png"
            width={660}
            top={820}
            accentColor="#34D399"
            badgeText="Ahorra Tiempo"
            techValue="HORAS"
            techUnit="Menos Respuestas Repetidas"
          />
        </Sequence>

        {/* Beat 8 (38.5 - 42.5s): Save This Video */}
        <Sequence from={1155} durationInFrames={120}>
          <SoloBeat
            src="captures/modules/mod_edu_rubros.png"
            accentColor="#FBBF24"
            badgeText="Consejo para Emprendedores"
            techValue="GUÁRDALO"
            techUnit="Ordena tu Catálogo"
          />
        </Sequence>
      </StudioStage>

      {/* Top-Centered Minimalist Editorial Subtitles */}
      <EditorialSubtitle words={words} />
    </AbsoluteFill>
  );
};
