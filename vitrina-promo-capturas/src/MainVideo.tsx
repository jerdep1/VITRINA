import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import transcriptData from './data/transcript.json';
import { StudioStage } from './components/StudioStage';
import { EditorialSubtitle, WordTiming } from './components/EditorialSubtitle';
import { Scene1CaptureHook } from './scenes/Scene1CaptureHook';
import { Scene2CaptureCatalog } from './scenes/Scene2CaptureCatalog';
import { Scene3CaptureFeatures } from './scenes/Scene3CaptureFeatures';
import { Scene4CapturePdfRubros } from './scenes/Scene4CapturePdfRubros';
import { Scene5CaptureSignupOutro } from './scenes/Scene5CaptureSignupOutro';

const words: WordTiming[] = transcriptData.words as WordTiming[];

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  const cameraScale = interpolate(
    frame,
    [0, 135, 300, 426, 700, 1155, 1600, 2010, 2400, 2655, 3125],
    [1.06, 1.0, 1.04, 1.0, 1.05, 1.0, 1.04, 1.0, 1.05, 1.0, 1.03],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const theme = frame >= 1155 && frame < 2010 ? 'tile' : 'night';

  return (
    <AbsoluteFill>
      {/* Master Voiceover */}
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />

      {/* Synced Foley & SFX */}
      <Sequence from={0} durationInFrames={45}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={165} durationInFrames={75}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={426} durationInFrames={45}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={800} durationInFrames={45}>
        <Audio src={staticFile('sfx/metallic_click.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={1155} durationInFrames={45}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={1265} durationInFrames={75}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={2010} durationInFrames={45}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={2315} durationInFrames={45}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={2655} durationInFrames={45}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={2895} durationInFrames={45}>
        <Audio src={staticFile('sfx/spark.wav')} volume={0.32} />
      </Sequence>

      <StudioStage theme={theme} cameraScale={cameraScale}>
        {/* Scene 1: Hook & Real Desktop/Mobile Landing (0 - 14.2s) */}
        <Sequence from={0} durationInFrames={426}>
          <Scene1CaptureHook />
        </Sequence>

        {/* Scene 2: Live Client View, BCV Auto & WhatsApp Cart (14.2s - 38.5s) */}
        <Sequence from={426} durationInFrames={729}>
          <Scene2CaptureCatalog />
        </Sequence>

        {/* Scene 3: AI Importer, Search & Custom Design (38.5s - 67.0s) */}
        <Sequence from={1155} durationInFrames={855}>
          <Scene3CaptureFeatures />
        </Sequence>

        {/* Scene 4: PDF Broadcast, 6 Sectors & Free Plan (67.0s - 88.5s) */}
        <Sequence from={2010} durationInFrames={645}>
          <Scene4CapturePdfRubros />
        </Sequence>

        {/* Scene 5: 1-Minute Signup & Hero Outro (88.5s - 104.16s) */}
        <Sequence from={2655} durationInFrames={470}>
          <Scene5CaptureSignupOutro />
        </Sequence>
      </StudioStage>

      {/* Top-Centered Minimalist Editorial Subtitles */}
      <EditorialSubtitle words={words} />
    </AbsoluteFill>
  );
};
