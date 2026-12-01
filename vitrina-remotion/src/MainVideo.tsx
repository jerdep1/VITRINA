import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import transcriptData from './data/transcript.json';
import { StudioStage } from './components/StudioStage';
import { EditorialSubtitle, WordTiming } from './components/EditorialSubtitle';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2BcvEngine } from './scenes/Scene2BcvEngine';
import { Scene3AiImporter } from './scenes/Scene3AiImporter';
import { Scene4CheckoutFlow } from './scenes/Scene4CheckoutFlow';
import { Scene5Outro } from './scenes/Scene5Outro';

const words: WordTiming[] = transcriptData.words as WordTiming[];

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Continuous camera zoom/pan choreography across the 111s video
  const cameraScale = interpolate(
    frame,
    [0, 60, 295, 435, 570, 740, 1080, 1490, 1800, 2270, 2790, 3150, 3330],
    [1.08, 1.0, 1.12, 1.0, 1.06, 1.12, 1.0, 1.06, 1.0, 1.08, 1.0, 1.05, 1.0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const cameraY = interpolate(
    frame,
    [0, 435, 570, 1080, 1800, 2790, 3330],
    [0, 0, -40, 0, -20, 0, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  // Subtle theme shift between scenes while staying in sleek dark studio aesthetic
  const theme = frame >= 1080 && frame < 1800 ? 'tile' : 'night';

  return (
    <AbsoluteFill>
      {/* Master Voiceover */}
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />

      {/* Contextual Foley & SFX synced to beats */}
      <Sequence from={0} durationInFrames={45}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={80} durationInFrames={45}>
        <Audio src={staticFile('sfx/metallic_click.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={290} durationInFrames={75}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={435} durationInFrames={45}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={565} durationInFrames={45}>
        <Audio src={staticFile('sfx/spark.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={1080} durationInFrames={45}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={1230} durationInFrames={75}>
        <Audio src={staticFile('sfx/xray_scan.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={1495} durationInFrames={45}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={1800} durationInFrames={45}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={2120} durationInFrames={45}>
        <Audio src={staticFile('sfx/metallic_click.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={2290} durationInFrames={45}>
        <Audio src={staticFile('sfx/spark.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={2790} durationInFrames={45}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={3145} durationInFrames={45}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.32} />
      </Sequence>

      <StudioStage theme={theme} cameraScale={cameraScale} cameraY={cameraY}>
        {/* Scene 1: Hook & X-Ray Reveal (0 - 14.5s) */}
        <Sequence from={0} durationInFrames={435}>
          <Scene1Hook />
        </Sequence>

        {/* Scene 2: Exploded Architecture & BCV Cloud Engine (14.5s - 36.0s) */}
        <Sequence from={435} durationInFrames={645}>
          <Scene2BcvEngine />
        </Sequence>

        {/* Scene 3: AI Importer & Brand Customization (36.0s - 60.0s) */}
        <Sequence from={1080} durationInFrames={720}>
          <Scene3AiImporter />
        </Sequence>

        {/* Scene 4: Buyer Experience & WhatsApp X-Ray Checkout (60.0s - 93.0s) */}
        <Sequence from={1800} durationInFrames={990}>
          <Scene4CheckoutFlow />
        </Sequence>

        {/* Scene 5: Multi-Rubro Carousel & Hero Outro (93.0s - 111.0s) */}
        <Sequence from={2790} durationInFrames={540}>
          <Scene5Outro />
        </Sequence>
      </StudioStage>

      {/* Top-Centered Minimalist Editorial Subtitles */}
      <EditorialSubtitle words={words} />
    </AbsoluteFill>
  );
};
