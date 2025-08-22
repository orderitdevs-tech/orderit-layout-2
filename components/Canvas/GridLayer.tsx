'use client';

import React from 'react';
import { Line } from 'react-konva';

interface GridLayerProps {
  width: number;
  height: number;
  gridSize: number;
  visible: boolean;
}

export function GridLayer({ width, height, gridSize, visible }: GridLayerProps) {
  if (!visible) return null;

  const lines: React.ReactNode[] = [];

  // Vertical lines
  for (let i = 0; i <= width; i += gridSize) {
    lines.push(
      <Line
        key={`v-${i}`}
        points={[i, 0, i, height]}
        stroke="#e5e5e5"
        strokeWidth={0.5}
        opacity={0.5}
      />
    );
  }

  // Horizontal lines
  for (let i = 0; i <= height; i += gridSize) {
    lines.push(
      <Line
        key={`h-${i}`}
        points={[0, i, width, i]}
        stroke="#e5e5e5"
        strokeWidth={0.5}
        opacity={0.5}
      />
    );
  }

  return <>{lines}</>;
}