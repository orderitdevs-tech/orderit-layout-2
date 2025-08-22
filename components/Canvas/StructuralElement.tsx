'use client';

import React, { useRef, useEffect } from 'react';
import { Group, Rect, Text, Transformer, Line, Circle } from 'react-konva';
import type Konva from 'konva';
import type { StructuralElement } from '@/types';
import { useStore } from '@/store';
import { snapToGrid, constrainToBounds } from '@/lib/utils/canvas';

interface StructuralElementProps {
  element: StructuralElement;
  isSelected: boolean;
}

export function StructuralElementComponent({ element, isSelected }: StructuralElementProps) {
  const groupRef = useRef<Konva.Group>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const { canvasConfig, addSelectedElement, setDirty } = useStore();

  useEffect(() => {
    if (isSelected && transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const handleClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    addSelectedElement(element.id);
  };

  const handleDragStart = (e: Konva.KonvaEventObject<DragEvent>) => {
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
      element.width,
      element.height,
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

    node.scaleX(1);
    node.scaleY(1);

    const newWidth = Math.max(40, Math.min(400, element.width * scaleX));
    const newHeight = Math.max(20, Math.min(400, element.height * scaleY));

    const snappedPos = {
      x: snapToGrid(node.x(), canvasConfig.grid.size),
      y: snapToGrid(node.y(), canvasConfig.grid.size)
    };

    node.position(snappedPos);
    setDirty(true);
  };

  const renderElementContent = () => {
    switch (element.type) {
      case 'Door':
        return (
          <>
            {/* Door frame */}
            <Rect
              width={element.width}
              height={element.height}
              fill="#8B4513"
              stroke={isSelected ? '#3b82f6' : '#654321'}
              strokeWidth={isSelected ? 3 : 2}
              cornerRadius={2}
              shadowColor="rgba(0, 0, 0, 0.2)"
              shadowBlur={4}
              shadowOffsetY={2}
            />
            {/* Door handle */}
            <Circle
              x={element.width - 10}
              y={element.height / 2}
              radius={3}
              fill="#FFD700"
              stroke="#B8860B"
              strokeWidth={1}
            />
            {/* Door panels */}
            <Line
              points={[5, 5, element.width - 5, 5, element.width - 5, element.height - 5, 5, element.height - 5, 5, 5]}
              stroke="#A0522D"
              strokeWidth={2}
            />
            <Text
              text="DOOR"
              fontSize={10}
              fontFamily="Inter, sans-serif"
              fill="white"
              align="center"
              verticalAlign="middle"
              width={element.width}
              height={element.height}
              fontStyle="bold"
            />
          </>
        );

      case 'Window':
        return (
          <>
            {/* Window frame */}
            <Rect
              width={element.width}
              height={element.height}
              fill="#87CEEB"
              stroke={isSelected ? '#3b82f6' : '#4682B4'}
              strokeWidth={isSelected ? 3 : 2}
              cornerRadius={4}
              shadowColor="rgba(0, 0, 0, 0.2)"
              shadowBlur={4}
              shadowOffsetY={2}
            />
            {/* Window panes */}
            <Line
              points={[element.width / 2, 2, element.width / 2, element.height - 2]}
              stroke="#4682B4"
              strokeWidth={2}
            />
            <Line
              points={[2, element.height / 2, element.width - 2, element.height / 2]}
              stroke="#4682B4"
              strokeWidth={2}
            />
            <Text
              text="WINDOW"
              fontSize={9}
              fontFamily="Inter, sans-serif"
              fill="white"
              align="center"
              verticalAlign="middle"
              width={element.width}
              height={element.height}
              fontStyle="bold"
            />
          </>
        );

      case 'Washroom':
        return (
          <>
            <Rect
              width={element.width}
              height={element.height}
              fill="#E6E6FA"
              stroke={isSelected ? '#3b82f6' : '#9370DB'}
              strokeWidth={isSelected ? 3 : 2}
              cornerRadius={8}
              shadowColor="rgba(0, 0, 0, 0.2)"
              shadowBlur={6}
              shadowOffsetY={3}
            />
            {/* Toilet icon */}
            <Rect
              x={element.width / 2 - 8}
              y={element.height / 2 - 8}
              width={16}
              height={16}
              fill="#9370DB"
              cornerRadius={2}
            />
            <Text
              text="WC"
              fontSize={20}
              fontFamily="Inter, sans-serif"
              fill="#4B0082"
              align="center"
              verticalAlign="middle"
              width={element.width}
              height={element.height}
              fontStyle="bold"
            />
          </>
        );

      case 'Counter':
        return (
          <>
            <Rect
              width={element.width}
              height={element.height}
              fill="#D2B48C"
              stroke={isSelected ? '#3b82f6' : '#8B7355'}
              strokeWidth={isSelected ? 3 : 2}
              cornerRadius={6}
              shadowColor="rgba(0, 0, 0, 0.2)"
              shadowBlur={6}
              shadowOffsetY={3}
            />
            {/* Counter details */}
            <Rect
              x={5}
              y={5}
              width={element.width - 10}
              height={element.height - 10}
              fill="#DEB887"
              cornerRadius={4}
            />
            <Text
              text="COUNTER"
              fontSize={12}
              fontFamily="Inter, sans-serif"
              fill="#8B4513"
              align="center"
              verticalAlign="middle"
              width={element.width}
              height={element.height}
              fontStyle="bold"
            />
          </>
        );

      case 'Kitchen':
        return (
          <>
            <Rect
              width={element.width}
              height={element.height}
              fill="#FF6B6B"
              stroke={isSelected ? '#3b82f6' : '#E55555'}
              strokeWidth={isSelected ? 3 : 2}
              cornerRadius={8}
              shadowColor="rgba(0, 0, 0, 0.2)"
              shadowBlur={6}
              shadowOffsetY={3}
            />
            {/* Kitchen equipment indicators */}
            <Circle x={20} y={20} radius={8} fill="#FF4444" stroke="#CC0000" strokeWidth={1} />
            <Circle x={element.width - 20} y={20} radius={8} fill="#FF4444" stroke="#CC0000" strokeWidth={1} />
            <Rect
              x={10}
              y={element.height - 30}
              width={element.width - 20}
              height={15}
              fill="#FF4444"
              cornerRadius={2}
            />
            <Text
              text="KITCHEN"
              fontSize={14}
              fontFamily="Inter, sans-serif"
              fill="white"
              align="center"
              verticalAlign="middle"
              width={element.width}
              height={element.height}
              fontStyle="bold"
            />
          </>
        );

      case 'Bar':
        return (
          <>
            <Rect
              width={element.width}
              height={element.height}
              fill="#4ECDC4"
              stroke={isSelected ? '#3b82f6' : '#26A69A'}
              strokeWidth={isSelected ? 3 : 2}
              cornerRadius={8}
              shadowColor="rgba(0, 0, 0, 0.2)"
              shadowBlur={6}
              shadowOffsetY={3}
            />
            {/* Bar stools indicators */}
            {Array.from({ length: Math.floor(element.width / 25) }, (_, i) => (
              <Circle
                key={i}
                x={15 + i * 25}
                y={element.height + 15}
                radius={6}
                fill="#FF9800"
                stroke="#F57C00"
                strokeWidth={1}
              />
            ))}
            <Text
              text="BAR"
              fontSize={14}
              fontFamily="Inter, sans-serif"
              fill="white"
              align="center"
              verticalAlign="middle"
              width={element.width}
              height={element.height}
              fontStyle="bold"
            />
          </>
        );

      case 'Divider':
        return (
          <>
            <Rect
              width={element.width}
              height={element.height}
              fill="#95A5A6"
              stroke={isSelected ? '#3b82f6' : '#7F8C8D'}
              strokeWidth={isSelected ? 3 : 2}
              cornerRadius={4}
              shadowColor="rgba(0, 0, 0, 0.2)"
              shadowBlur={4}
              shadowOffsetY={2}
            />
            {/* Divider pattern */}
            <Line
              points={[0, element.height / 2, element.width, element.height / 2]}
              stroke="#7F8C8D"
              strokeWidth={3}
              dash={[10, 5]}
            />
            <Text
              text="DIVIDER"
              fontSize={10}
              fontFamily="Inter, sans-serif"
              fill="white"
              align="center"
              verticalAlign="middle"
              width={element.width}
              height={element.height}
              fontStyle="bold"
            />
          </>
        );

      default:
        return (
          <Rect
            width={element.width}
            height={element.height}
            fill={element.color || '#BDC3C7'}
            stroke={isSelected ? '#3b82f6' : '#95A5A6'}
            strokeWidth={isSelected ? 3 : 2}
            cornerRadius={element.cornerRadius || 4}
            shadowColor="rgba(0, 0, 0, 0.2)"
            shadowBlur={4}
            shadowOffsetY={2}
          />
        );
    }
  };

  return (
    <>
      <Group
        ref={groupRef}
        x={element.x}
        y={element.y}
        rotation={element.rotation}
        draggable
        onClick={handleClick}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
      >
        {renderElementContent()}
      </Group>

      {isSelected && (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 40 || newBox.height < 20) {
              return oldBox;
            }
            if (newBox.width > 400 || newBox.height > 400) {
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