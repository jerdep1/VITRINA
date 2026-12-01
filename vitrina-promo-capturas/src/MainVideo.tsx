import React from 'react';
import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, AbsoluteFill } from 'remotion';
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
  withScanline?: boolean;
}> = ({
  src,
  accentColor,
  badgeText,
  techValue,
  techUnit,
  width = 860,
  top = 780,
  withScanline = false,
}) => {
  const frame = useCurrentFrame();
  const scanlineY =
    withScanline && frame >= 15 && frame <= 165
      ? interpolate(frame, [15, 165], [10, 220], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : undefined;

  return (
    <AbsoluteFill>
      <ModuleCard
        src={src}
        width={width}
        top={top}
        accentColor={accentColor}
        badgeText={badgeText}
        scanlineY={scanlineY}
      />
      <TechBadge value={techValue} unit={techUnit} x={540} y={1420} delayFrames={8} accentColor={accentColor} />
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  const cameraScale = interpolate(
    frame,
    [0, 126, 363, 690, 984, 1488, 1959, 2259, 2650],
    [1.05, 1.0, 1.04, 1.0, 1.04, 1.0, 1.04, 1.0, 1.05],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const theme = frame >= 984 && frame < 1707 ? 'tile' : 'night';

  const scanDesktopY =
    frame >= 145 && frame <= 265
      ? interpolate(frame, [145, 265], [0, 560], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : undefined;

  return (
    <AbsoluteFill>
      {/* Sped-up (1.18x) Master Voiceover */}
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />

      {/* Fast Cut SFX */}
      {[0, 363, 468, 690, 984, 1275, 1488, 1707, 1959, 2175, 2259, 2466].map((f) => (
        <Sequence key={f} from={f} durationInFrames={35}>
          <Audio src={staticFile(f === 0 || f === 2466 ? 'sfx/pop.wav' : 'sfx/whoosh.wav')} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={145} durationInFrames={70}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={995} durationInFrames={70}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.3} />
      </Sequence>

      <StudioStage theme={theme} cameraScale={cameraScale}>
        {/* Beat 1 (0 - 4.2s): Hook Comment + Hero Title Card */}
        <Sequence from={0} durationInFrames={126}>
          <AbsoluteFill>
            <CommentBubble
              author="Tienda_CCS"
              time="hace 1 h"
              text="¿Cómo haces para mostrar precios en $ y Bs sin volverte loco?"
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

        {/* Beat 2 (4.2 - 12.1s): Full Desktop Browser + Ultra-fast Link */}
        <Sequence from={126} durationInFrames={237}>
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
            <TechBadge value="< 1 seg" unit="Enlace Ultra Liviano" x={540} y={1420} delayFrames={45} accentColor="#38BDF8" />
          </AbsoluteFill>
        </Sequence>

        {/* Beat 3 (12.1 - 15.6s): ONLY Live Store Card */}
        <Sequence from={363} durationInFrames={105}>
          <SoloBeat
            src="captures/modules/mod_live_card.png"
            width={820}
            top={820}
            accentColor="#34D399"
            badgeText="Vista del Cliente"
            techValue="USD / Bs"
            techUnit="En Tiempo Real"
          />
        </Sequence>

        {/* Beat 4 (15.6 - 23.0s): ONLY Tasa BCV Module */}
        <Sequence from={468} durationInFrames={222}>
          <SoloBeat
            src="captures/modules/mod_bcv.png"
            accentColor="#FBBF24"
            badgeText="Tasa BCV Automática"
            techValue="BCV"
            techUnit="Actualizado Cada Mañana"
          />
        </Sequence>

        {/* Beat 5 (23.0 - 32.8s): ONLY WhatsApp Order Module */}
        <Sequence from={690} durationInFrames={294}>
          <SoloBeat
            src="captures/modules/mod_whatsapp.png"
            accentColor="#34D399"
            badgeText="Pedido Directo"
            techValue="WHATSAPP"
            techUnit="Cantidades + USD + Bs"
          />
        </Sequence>

        {/* Beat 6 (32.8 - 42.5s): ONLY AI Importer Module */}
        <Sequence from={984} durationInFrames={291}>
          <SoloBeat
            src="captures/modules/mod_ai.png"
            accentColor="#A78BFA"
            badgeText="Inteligencia Artificial"
            techValue="IA"
            techUnit="Pega lista o sube CSV"
            withScanline
          />
        </Sequence>

        {/* Beat 7 (42.5 - 49.6s): ONLY Search Module */}
        <Sequence from={1275} durationInFrames={213}>
          <SoloBeat
            src="captures/modules/mod_search.png"
            accentColor="#38BDF8"
            badgeText="Búsqueda Inteligente"
            techValue="SKU · TALLA"
            techUnit="Encuentra al Instante"
          />
        </Sequence>

        {/* Beat 8 (49.6 - 56.9s): ONLY Store Design Module */}
        <Sequence from={1488} durationInFrames={219}>
          <SoloBeat
            src="captures/modules/mod_design.png"
            accentColor="#34D399"
            badgeText="Personalización"
            techValue="TU MARCA"
            techUnit="Logo, Portada y Color"
          />
        </Sequence>

        {/* Beat 9 (56.9 - 65.3s): ONLY PDF Broadcast Module */}
        <Sequence from={1707} durationInFrames={252}>
          <SoloBeat
            src="captures/modules/mod_pdf.png"
            accentColor="#F59E0B"
            badgeText="Grupos de Difusión"
            techValue="PDF"
            techUnit="Con Fotos y Logo en 1 Clic"
          />
        </Sequence>

        {/* Beat 10 (65.3 - 72.5s): ONLY 6 Sectors */}
        <Sequence from={1959} durationInFrames={216}>
          <SoloBeat
            src="captures/modules/mod_rubros.png"
            accentColor="#38BDF8"
            badgeText="Multi-Rubro"
            techValue="6 RUBROS"
            techUnit="Mayor y Detal"
          />
        </Sequence>

        {/* Beat 11 (72.5 - 75.3s): ONLY Free Plan */}
        <Sequence from={2175} durationInFrames={84}>
          <SoloBeat
            src="captures/modules/mod_free_plan.png"
            accentColor="#FBBF24"
            badgeText="Empieza Gratis"
            techValue="GRATIS"
            techUnit="Hasta 20 Productos"
          />
        </Sequence>

        {/* Beat 12 (75.3 - 82.2s): ONLY 1-Min Signup Card */}
        <Sequence from={2259} durationInFrames={207}>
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

        {/* Beat 13 (82.2 - 88.33s): ONLY Final CTA Card */}
        <Sequence from={2466} durationInFrames={184}>
          <SoloBeat
            src="captures/modules/mod_cta.png"
            width={820}
            top={820}
            accentColor="#38BDF8"
            badgeText="Sin Pasarelas Complicadas"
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
