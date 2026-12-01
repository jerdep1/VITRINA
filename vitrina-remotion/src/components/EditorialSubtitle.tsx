import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';

const { fontFamily } = loadFont('normal', { weights: ['500', '700', '800'], subsets: ['latin'] });

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export const EditorialSubtitle: React.FC<{ words: WordTiming[]; darkText?: boolean }> = ({
  words,
  darkText = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  // Find active word (or most recent word within a small 0.25s bridge)
  const activeIdx = words.findIndex((w) => currentSec >= w.start && currentSec <= w.end + 0.25);
  if (activeIdx === -1) return null;

  const chunkStart = Math.floor(activeIdx / 4) * 4;
  const chunk = words.slice(chunkStart, chunkStart + 4);

  return (
    <div
      style={{
        position: 'absolute',
        top: 175,
        left: 110,
        right: 110,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '8px 14px',
        zIndex: 40,
        pointerEvents: 'none',
      }}
    >
      {chunk.map((w, idx) => {
        const isActive = chunkStart + idx === activeIdx;
        return (
          <span
            key={`${chunkStart}-${idx}`}
            style={{
              fontFamily,
              fontSize: 42,
              lineHeight: 1.22,
              fontWeight: isActive ? 800 : 500,
              color: darkText
                ? isActive
                  ? '#0F172A'
                  : 'rgba(15, 23, 42, 0.48)'
                : isActive
                  ? '#FFFFFF'
                  : 'rgba(255, 255, 255, 0.52)',
              textShadow: darkText ? 'none' : '0 2px 10px rgba(0,0,0,0.68)',
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
