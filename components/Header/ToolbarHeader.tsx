'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
  Search,
  Plus,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Undo2,
  Redo2,
  Save,
  Moon,
  Sun,
  Grid3X3,
  Square,
  Circle,
  DoorOpen,
  Wind,
  Bath,
  ChefHat,
  Wine,
  Minus
} from 'lucide-react';
import { useStore } from '@/store';
import { useTheme } from 'next-themes';
import { TABLE_STATUS_COLORS } from '@/lib/constants';
import type { Table, StructuralElement, TableStatus, StructuralElementType } from '@/types';

export function ToolbarHeader() {
  const {
    canvasConfig,
    setZoom,
    setCanvasConfig,
    isDirty,
    resetCanvas,
    addTable,
    addStructuralElement
  } = useStore();
  const { theme, setTheme } = useTheme();

  const handleZoomIn = () => {
    setZoom(canvasConfig.scale * 1.2);
  };

  const handleZoomOut = () => {
    setZoom(canvasConfig.scale / 1.2);
  };

  const handleFitToScreen = () => {
    setZoom(1);
    setCanvasConfig({ offsetX: 0, offsetY: 0 });
  };

  const toggleGrid = () => {
    setCanvasConfig({
      grid: {
        ...canvasConfig.grid,
        visible: !canvasConfig.grid.visible
      }
    });
  };

  // Add element functions
  const addTableElement = (shape: 'round' | 'square' | 'rectangle') => {
    const centerX = (canvasConfig.width - canvasConfig.offsetX) / 2 / canvasConfig.scale;
    const centerY = (canvasConfig.height - canvasConfig.offsetY) / 2 / canvasConfig.scale;

    let width, height;
    switch (shape) {
      case 'round':
        width = height = 80;
        break;
      case 'square':
        width = height = 80;
        break;
      case 'rectangle':
        width = 120;
        height = 80;
        break;
    }

    const newTable: Table = {
      id: `table-${Date.now()}`,
      name: `T${Math.floor(Math.random() * 100)}`,
      x: centerX - width / 2,
      y: centerY - height / 2,
      width,
      height,
      rotation: 0,
      capacity: shape === 'round' ? 6 : shape === 'square' ? 4 : 8,
      status: 'Available' as TableStatus,
      reservations: [],
      guestName: '',
      arrivalTime: null,
      notes: '',
      zIndex: 0,   // ✅ added
    };


    addTable(newTable);
  };

  const addStructuralElementType = (type: StructuralElementType) => {
    const centerX = (canvasConfig.width - canvasConfig.offsetX) / 2 / canvasConfig.scale;
    const centerY = (canvasConfig.height - canvasConfig.offsetY) / 2 / canvasConfig.scale;

    let width: number, height: number, color: string;

    switch (type) {
      case 'Door':
        width = 80;
        height = 20;
        color = '#8B4513';
        break;
      case 'Window':
        width = 100;
        height = 20;
        color = '#87CEEB';
        break;
      case 'Washroom':
        width = 80;
        height = 80;
        color = '#E6E6FA';
        break;
      case 'Counter':
        width = 200;
        height = 60;
        color = '#D2B48C';
        break;
      case 'Kitchen':
        width = 120;
        height = 100;
        color = '#FF6B6B';
        break;
      case 'Bar':
        width = 150;
        height = 50;
        color = '#4ECDC4';
        break;
      case 'Divider':
        width = 200;
        height = 20;
        color = '#95A5A6';
        break;
      default:
        width = 100;
        height = 100;
        color = '#BDC3C7';
    }

    const newElement: StructuralElement = {
      id: `${type.toLowerCase()}-${Date.now()}`,
      type,
      name: type,
      x: centerX - width / 2,
      y: centerY - height / 2,
      width,
      height,
      rotation: 0,
      color,
      opacity: 1,
      cornerRadius: type === 'Washroom' ? 8 : type === 'Divider' ? 4 : 0,
      zIndex: 0,   // ✅ added
    };


    addStructuralElement(newElement);
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center gap-4 px-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Grid3X3 className="h-4 w-4 text-primary-foreground" />
          </div>
          <h1 className="font-semibold">Restaurant Layout</h1>
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search tables, elements..." className="pl-10" />
        </div>

        {/* Status Filter */}
        <Select>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Available">Available</SelectItem>
            <SelectItem value="Reserved">Reserved</SelectItem>
            <SelectItem value="Occupied">Occupied</SelectItem>
            <SelectItem value="Cleaning">Cleaning</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        {/* Status Legend */}
        <div className="hidden lg:flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Status:</span>
          <div className="flex items-center gap-1">
            {Object.entries(TABLE_STATUS_COLORS).slice(0, 3).map(([status, color]) => (
              <Badge key={status} variant="outline" className="gap-1 text-xs">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                {status}
              </Badge>
            ))}
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 border rounded-md px-1">
          <Button variant="ghost" size="sm" onClick={handleZoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm min-w-12 text-center font-mono">
            {Math.round(canvasConfig.scale * 100)}%
          </span>
          <Button variant="ghost" size="sm" onClick={handleZoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleFitToScreen} title="Reset view">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Add Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Add Element
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground border-b">
                Tables
              </div>
              <DropdownMenuItem onClick={() => addTableElement('round')}>
                <Circle className="h-4 w-4 mr-2" />
                Round Table
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addTableElement('square')}>
                <Square className="h-4 w-4 mr-2" />
                Square Table
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addTableElement('rectangle')}>
                <Minus className="h-4 w-4 mr-2 rotate-90" />
                Rectangle Table
              </DropdownMenuItem>

              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground border-b border-t mt-1">
                Structural Elements
              </div>
              <DropdownMenuItem onClick={() => addStructuralElementType('Door')}>
                <DoorOpen className="h-4 w-4 mr-2" />
                Door
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addStructuralElementType('Window')}>
                <Wind className="h-4 w-4 mr-2" />
                Window
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addStructuralElementType('Washroom')}>
                <Bath className="h-4 w-4 mr-2" />
                Washroom
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addStructuralElementType('Counter')}>
                <Square className="h-4 w-4 mr-2" />
                Counter
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addStructuralElementType('Kitchen')}>
                <ChefHat className="h-4 w-4 mr-2" />
                Kitchen
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addStructuralElementType('Bar')}>
                <Wine className="h-4 w-4 mr-2" />
                Bar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addStructuralElementType('Divider')}>
                <Minus className="h-4 w-4 mr-2" />
                Divider
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Undo/Redo */}
          <div className="flex items-center border rounded-md">
            <Button variant="ghost" size="sm" disabled title="Undo">
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" disabled title="Redo">
              <Redo2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Grid Toggle */}
          <Button
            variant={canvasConfig.grid.visible ? "default" : "outline"}
            size="sm"
            onClick={toggleGrid}
            title="Toggle grid"
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>

          {/* Save */}
          <Button
            variant={isDirty ? "default" : "outline"}
            size="sm"
            className={isDirty ? "bg-green-600 hover:bg-green-700" : ""}
          >
            <Save className="h-4 w-4 mr-1" />
            {isDirty ? 'Save Changes' : 'Saved'}
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </header>
  );
}