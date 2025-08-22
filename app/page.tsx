'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { ToolbarHeader } from '@/components/Header/ToolbarHeader';
import { ReservationsSidebar } from '@/components/Sidebar/ReservationsSidebar';

// Dynamic import to prevent SSR for the canvas component
const CanvasStage = dynamic(
  () => import('@/components/Canvas/CanvasStage').then(mod => ({ default: mod.CanvasStage })),
  { 
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center w-full h-full bg-muted">
        <div className="text-muted-foreground">Loading canvas...</div>
      </div>
    )
  }
);

export default function FloorPlanPage() {
  const [canvasSize, setCanvasSize] = React.useState({ width: 800, height: 600 });

  React.useEffect(() => {
    const updateCanvasSize = () => {
      // Calculate canvas size based on available space
      const header = 64; // Header height
      const padding = 16; // Padding
      const sidebar = 320; // Sidebar width
      
      setCanvasSize({
        width: Math.max(800, window.innerWidth - sidebar - padding * 2),
        height: Math.max(600, window.innerHeight - header - padding * 2)
      });
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background">
      <ToolbarHeader />
      
      <div className="flex flex-1 overflow-hidden">
        {/* Main Canvas Area */}
        <div className="flex-1 relative">
          <div className="absolute inset-0 p-4">
            <div className="w-full h-full rounded-lg border bg-card shadow-sm overflow-hidden">
              <CanvasStage 
                width={canvasSize.width} 
                height={canvasSize.height} 
              />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <ReservationsSidebar />
      </div>
    </div>
  );
}