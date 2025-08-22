'use client';

import React, { useRef, useEffect } from 'react';
import { Group, Rect, Text, Transformer, Circle } from 'react-konva';
import type Konva from 'konva';
import type { Table } from '@/types';
import { TABLE_STATUS_COLORS } from '@/lib/constants';
import { useStore } from '@/store';
import { snapToGrid, constrainToBounds } from '@/lib/utils/canvas';

interface TableElementProps {
  table: Table;
  isSelected: boolean;
}

export function TableElement({ table, isSelected }: TableElementProps) {
  const groupRef = useRef<Konva.Group>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const { canvasConfig, addSelectedElement, setDirty } = useStore();

  // Attach transformer when selected
  useEffect(() => {
    if (isSelected && transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const handleClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    
    if (!e.evt.shiftKey) {
      // Single selection
      addSelectedElement(table.id);
    } else {
      // Toggle selection
      addSelectedElement(table.id);
    }
  };

  const handleDragStart = (e: Konva.KonvaEventObject<DragEvent>) => {
    // Prevent stage from dragging when dragging table
    e.cancelBubble = true;
  };

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    e.cancelBubble = true;
    
    const node = e.target as Konva.Group;
    const snappedPos = {
      x: snapToGrid(node.x(), canvasConfig.grid.size),
      y: snapToGrid(node.y(), canvasConfig.grid.size)
    };

    const constrainedPos = constrainToBounds(
      snappedPos.x,
      snappedPos.y,
      table.width,
      table.height,
      canvasConfig.width,
      canvasConfig.height
    );

    node.position(constrainedPos);
    setDirty(true);
  };

  const handleTransformEnd = () => {
    const node = groupRef.current;
    if (!node) return;

    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    // Reset scale and apply to dimensions
    node.scaleX(1);
    node.scaleY(1);

    const newWidth = Math.max(60, Math.min(250, table.width * scaleX));
    const newHeight = Math.max(60, Math.min(250, table.height * scaleY));

    // Snap position
    const snappedPos = {
      x: snapToGrid(node.x(), canvasConfig.grid.size),
      y: snapToGrid(node.y(), canvasConfig.grid.size)
    };

    node.position(snappedPos);
    setDirty(true);
  };

  const statusColor = TABLE_STATUS_COLORS[table.status];
  
  // Determine table shape based on dimensions
  const isRound = table.width === table.height;
  const isLong = Math.abs(table.width - table.height) > 30;

  // Chair positions for visual realism
  const getChairPositions = () => {
    const chairs = [];
    const chairSize = 8;
    const offset = 15;
    
    if (isRound) {
      // Round table - chairs around circumference
      const radius = table.width / 2 + offset;
      const chairCount = Math.min(8, Math.max(4, Math.floor(table.capacity / 2)));
      for (let i = 0; i < chairCount; i++) {
        const angle = (i / chairCount) * Math.PI * 2;
        chairs.push({
          x: table.width / 2 + Math.cos(angle) * radius - chairSize / 2,
          y: table.height / 2 + Math.sin(angle) * radius - chairSize / 2,
        });
      }
    } else {
      // Rectangular table - chairs on sides
      const longSide = Math.max(table.width, table.height);
      const shortSide = Math.min(table.width, table.height);
      const isHorizontal = table.width > table.height;
      
      const chairsPerLongSide = Math.floor(longSide / 40);
      const chairsPerShortSide = Math.floor(shortSide / 40);
      
      if (isHorizontal) {
        // Top and bottom
        for (let i = 0; i < chairsPerLongSide; i++) {
          const x = (table.width / (chairsPerLongSide + 1)) * (i + 1) - chairSize / 2;
          chairs.push({ x, y: -offset - chairSize }); // Top
          chairs.push({ x, y: table.height + offset }); // Bottom
        }
        // Left and right
        for (let i = 0; i < chairsPerShortSide; i++) {
          const y = (table.height / (chairsPerShortSide + 1)) * (i + 1) - chairSize / 2;
          chairs.push({ x: -offset - chairSize, y }); // Left
          chairs.push({ x: table.width + offset, y }); // Right
        }
      }
    }
    
    return chairs.slice(0, table.capacity); // Limit to table capacity
  };

  const chairPositions = getChairPositions();

  return (
    <>
      <Group
        ref={groupRef}
        x={table.x}
        y={table.y}
        rotation={table.rotation}
        draggable
        onClick={handleClick}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
      >
        {/* Table */}
        {isRound ? (
          <Circle
            x={table.width / 2}
            y={table.height / 2}
            radius={table.width / 2}
            fill={statusColor}
            stroke={isSelected ? '#3b82f6' : '#334155'}
            strokeWidth={isSelected ? 3 : 2}
            shadowColor="rgba(0, 0, 0, 0.2)"
            shadowBlur={8}
            shadowOffsetY={4}
          />
        ) : (
          <Rect
            width={table.width}
            height={table.height}
            fill={statusColor}
            stroke={isSelected ? '#3b82f6' : '#334155'}
            strokeWidth={isSelected ? 3 : 2}
            cornerRadius={8}
            shadowColor="rgba(0, 0, 0, 0.2)"
            shadowBlur={8}
            shadowOffsetY={4}
          />
        )}
        
        {/* Chairs */}
        {chairPositions.map((chair, index) => (
          <Rect
            key={index}
            x={chair.x}
            y={chair.y}
            width={8}
            height={8}
            fill="#8b5cf6"
            stroke="#6d28d9"
            strokeWidth={1}
            cornerRadius={2}
            opacity={0.8}
          />
        ))}
        
        {/* Table Number/Name */}
        <Text
          text={table.name}
          fontSize={16}
          fontFamily="Inter, sans-serif"
          fill="white"
          align="center"
          verticalAlign="middle"
          width={table.width}
          height={table.height}
          fontStyle="bold"
          shadowColor="rgba(0, 0, 0, 0.3)"
          shadowBlur={2}
        />
        
        {/* Capacity indicator */}
        <Text
          text={`${table.capacity} seats`}
          fontSize={11}
          fontFamily="Inter, sans-serif"
          fill="white"
          align="center"
          verticalAlign="bottom"
          width={table.width}
          height={table.height - 8}
          opacity={0.9}
          fontStyle="500"
        />
        
        {/* Status indicator dot */}
        <Circle
          x={table.width - 12}
          y={12}
          radius={6}
          fill="white"
          stroke={statusColor}
          strokeWidth={2}
        />
      </Group>

      {isSelected && (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            // Constrain minimum size
            if (newBox.width < 60 || newBox.height < 60) {
              return oldBox;
            }
            // Constrain maximum size
            if (newBox.width > 250 || newBox.height > 250) {
              return oldBox;
            }
            return newBox;
          }}
          rotateAnchorOffset={25}
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          anchorFill="#3b82f6"
          anchorStroke="#1e40af"
          anchorSize={8}
          borderStroke="#3b82f6"
          borderStrokeWidth={2}
        />
      )}
    </>
  );
}