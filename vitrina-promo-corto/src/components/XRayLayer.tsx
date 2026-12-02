import React from 'react';

interface XRayLayerProps {
  /** 0 = solid exterior, 1 = full cyan blueprint cutaway */
  xrayAmount: number;
  exterior: React.ReactNode;
  internals: React.ReactNode;
  blueprintOutline?: React.ReactNode;
}

export const XRayLayer: React.FC<XRayLayerProps> = ({
  xrayAmount,
  exterior,
  internals,
  blueprintOutline,
}) => {
  const clamped = Math.max(0, Math.min(1, xrayAmount));
  const exteriorOpacity = 1 - clamped * 0.82;
  const internalsOpacity = Math.min(1, clamped * 1.15);

  return (
    <g>
      {/* Internal hardware / architecture layer */}
      <g style={{ opacity: internalsOpacity }}>{internals}</g>
      {/* Outer casing fading to translucent ghost */}
      <g style={{ opacity: exteriorOpacity }}>{exterior}</g>
      {/* Glowing cyan blueprint edge */}
      {blueprintOutline && <g style={{ opacity: clamped }}>{blueprintOutline}</g>}
    </g>
  );
};
