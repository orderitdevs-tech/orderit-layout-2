'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { Stage, Layer } from 'react-konva';
import type Konva from 'konva';
import { useStore } from '@/store';
import { useLayout } from '@/services/api';
import { GridLayer } from './GridLayer';
import { TableElement } from './TableElement';
import { StructuralElementComponent } from './StructuralElement';
import { SelectionBox } from './SelectionBox';
import { getElementsInRect } from '@/lib/utils/canvas';

interface CanvasStageProps {
  width: number;
  height: number;
}

export function CanvasStage({ width, height }: CanvasStageProps) {
  const stageRef = useRef<Konva.Stage>(null);
  const selectionRectRef = useRef<Konva.Rect>(null);
  const { canvasConfig, selectedElementIds, setSelectedElements, clearSelection, setCanvasConfig } = useStore();
  const { data: layout } = useLayout();
  
  const [isSelecting, setIsSelecting] = React.useState(false);
  const [selectionStart, setSelectionStart] = React.useState({ x: 0, y: 0 });
  const [selectionEnd, setSelectionEnd] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);

  // Handle wheel zoom
  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    
    const stage = stageRef.current;
    if (!stage) return;

    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const factor = 1.1;
    const newScale = Math.max(0.1, Math.min(3, oldScale * Math.pow(factor, direction)));

    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };

    stage.scale({ x: newScale, y: newScale });
    stage.position(newPos);
    
    setCanvasConfig({
      scale: newScale,
      offsetX: newPos.x,
      offsetY: newPos.y
    });
  }, [setCanvasConfig]);

  // Handle stage drag start
  const handleDragStart = useCallback(() => {
    setIsDragging(true);
  }, []);

  // Handle stage drag end
  const handleDragEnd = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    setIsDragging(false);
    setCanvasConfig({
      offsetX: e.target.x(),
      offsetY: e.target.y()
    });
  }, [setCanvasConfig]);

  // Handle marquee selection
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    // Don't start selection if we're dragging the stage or clicking on an element
    if (isDragging || e.target !== stageRef.current) return;
    
    const pos = stageRef.current?.getPointerPosition();
    if (!pos) return;

    // Transform pointer position to canvas coordinates
    const scale = canvasConfig.scale;
    const canvasPos = {
      x: (pos.x - canvasConfig.offsetX) / scale,
      y: (pos.y - canvasConfig.offsetY) / scale
    };

    setIsSelecting(true);
    setSelectionStart(canvasPos);
    setSelectionEnd(canvasPos);
    
    if (!e.evt.shiftKey) {
      clearSelection();
    }
  }, [canvasConfig, clearSelection, isDragging]);

  const handleMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isSelecting || isDragging) return;

    const pos = stageRef.current?.getPointerPosition();
    if (!pos) return;

    const scale = canvasConfig.scale;
    const canvasPos = {
      x: (pos.x - canvasConfig.offsetX) / scale,
      y: (pos.y - canvasConfig.offsetY) / scale
    };

    setSelectionEnd(canvasPos);
  }, [isSelecting, canvasConfig, isDragging]);

  const handleMouseUp = useCallback(() => {
    if (!isSelecting || isDragging) return;

    setIsSelecting(false);

    if (!layout) return;

    // Calculate selection rectangle
    const rect = {
      x: Math.min(selectionStart.x, selectionEnd.x),
      y: Math.min(selectionStart.y, selectionEnd.y),
      width: Math.abs(selectionEnd.x - selectionStart.x),
      height: Math.abs(selectionEnd.y - selectionStart.y)
    };

    // Only perform selection if rectangle has significant size
    if (rect.width > 5 && rect.height > 5) {
      const allElements = [...layout.tables, ...layout.structuralElements];
      const elementsInRect = getElementsInRect(allElements, rect.x, rect.y, rect.width, rect.height);
      const newSelection = elementsInRect.map(el => el.id);
      
      setSelectedElements([...selectedElementIds, ...newSelection.filter(id => !selectedElementIds.includes(id))]);
    }
  }, [isSelecting, selectionStart, selectionEnd, layout, selectedElementIds, setSelectedElements, isDragging]);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearSelection();
        setIsSelecting(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearSelection]);

  if (!layout) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-muted">
        <div className="text-muted-foreground">Loading canvas...</div>
      </div>
    );
  }

  const selectionRect = isSelecting && !isDragging ? {
    x: Math.min(selectionStart.x, selectionEnd.x),
    y: Math.min(selectionStart.y, selectionEnd.y),
    width: Math.abs(selectionEnd.x - selectionStart.x),
    height: Math.abs(selectionEnd.y - selectionStart.y)
  } : null;

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      scaleX={canvasConfig.scale}
      scaleY={canvasConfig.scale}
      x={canvasConfig.offsetX}
      y={canvasConfig.offsetY}
      draggable
      onWheel={handleWheel}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <Layer>
        <GridLayer
          width={canvasConfig.width}
          height={canvasConfig.height}
          gridSize={canvasConfig.grid.size}
          visible={canvasConfig.grid.visible}
        />
      </Layer>

      <Layer>
        {layout.structuralElements.map((element) => (
          <StructuralElementComponent
            key={element.id}
            element={element}
            isSelected={selectedElementIds.includes(element.id)}
          />
        ))}
      </Layer>

      <Layer>
        {layout.tables.map((table) => (
          <TableElement
            key={table.id}
            table={table}
            isSelected={selectedElementIds.includes(table.id)}
          />
        ))}
      </Layer>

      {selectionRect && (
        <Layer>
          <SelectionBox rect={selectionRect} />
        </Layer>
      )}
    </Stage>
  );
}