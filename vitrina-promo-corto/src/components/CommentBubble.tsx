import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';

const { fontFamily } = loadFont('normal', { weights: ['400', '600', '700'], subsets: ['latin'] });

export const CommentBubble: React.FC<{
  author?: string;
  time?: string;
  text: string;
  top?: number;
}> = ({ author = 'Comerciante', time = 'hace 1 h', text, top = 330 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 210 } });

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: '50%',
        transform: `translateX(-50%) scale(${0.92 + 0.08 * pop})`,
        opacity: pop,
        width: 740,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: '18px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
        zIndex: 35,
      }}
    >
      <div
        style={{
          width: 58,
          height: 58,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #38BDF8, #0284C7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFF',
          fontFamily,
          fontWeight: 700,
          fontSize: 24,
          flexShrink: 0,
        }}
      >
        {author.charAt(0).toUpperCase()}
      </div>
      <div style={{ flex: 1, fontFamily }}>
        <div style={{ fontSize: 22, color: '#64748B', marginBottom: 4 }}>
          <strong style={{ color: '#0F172A' }}>{author}</strong> · {time}
        </div>
        <div style={{ fontSize: 28, color: '#0F172A', fontWeight: 600, lineHeight: 1.25 }}>{text}</div>
      </div>
      <div style={{ fontSize: 28, color: '#EF4444' }}>♥</div>
    </div>
  );
};
