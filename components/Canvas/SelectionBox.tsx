'use client';

import React from 'react';
import { Rect } from 'react-konva';

interface SelectionBoxProps {
  rect: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export function SelectionBox({ rect }: SelectionBoxProps) {
  return (
    <Rect
      x={rect.x}
      y={rect.y}
      width={rect.width}
      height={rect.height}
      fill="rgba(59, 130, 246, 0.1)"
      stroke="#3b82f6"
      strokeWidth={1}
      dash={[5, 5]}
    />
  );
}