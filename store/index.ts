import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { AppState, Element, Table, StructuralElement, CanvasConfig } from '@/types';
import { DEFAULT_GRID_SIZE } from '@/lib/constants';

interface Layout {
  tables: Table[];
  structuralElements: StructuralElement[];
}

interface StoreState extends AppState {
  // Additional state
  layout?: Layout;

  // Actions
  setSelectedElements: (ids: string[]) => void;
  addSelectedElement: (id: string) => void;
  removeSelectedElement: (id: string) => void;
  clearSelection: () => void;
  toggleElementSelection: (id: string) => void;

  setCanvasConfig: (config: Partial<CanvasConfig>) => void;
  setZoom: (scale: number) => void;
  setPan: (offsetX: number, offsetY: number) => void;
  resetCanvas: () => void;

  setClipboard: (elements: Element[]) => void;
  setDirty: (dirty: boolean) => void;

  // New actions for elements
  addTable: (table: Table) => void;
  addStructuralElement: (element: StructuralElement) => void;
  updateTable: (id: string, updates: Partial<Table>) => void;
  updateStructuralElement: (id: string, updates: Partial<StructuralElement>) => void;
  deleteTable: (id: string) => void;
  deleteStructuralElement: (id: string) => void;
}

const initialCanvasConfig: CanvasConfig = {
  width: 1200,
  height: 800,
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  grid: {
    size: DEFAULT_GRID_SIZE,
    visible: true
  }
};

export const useStore = create<StoreState>()(
  immer((set) => ({
    // Initial state
    selectedElementIds: [],
    clipboard: [],
    canvasConfig: initialCanvasConfig,
    isDirty: false,
    layout: {
      tables: [],
      structuralElements: []
    },

    // Selection actions
    setSelectedElements: (ids) => set((state) => {
      state.selectedElementIds = ids;
    }),

    addSelectedElement: (id) => set((state) => {
      if (!state.selectedElementIds.includes(id)) {
        state.selectedElementIds.push(id);
      }
    }),

    removeSelectedElement: (id) => set((state) => {
      state.selectedElementIds = state.selectedElementIds.filter(selectedId => selectedId !== id);
    }),

    clearSelection: () => set((state) => {
      state.selectedElementIds = [];
    }),

    toggleElementSelection: (id) => set((state) => {
      const index = state.selectedElementIds.indexOf(id);
      if (index >= 0) {
        state.selectedElementIds.splice(index, 1);
      } else {
        state.selectedElementIds.push(id);
      }
    }),

    // Canvas actions
    setCanvasConfig: (config) => set((state) => {
      Object.assign(state.canvasConfig, config);
    }),

    setZoom: (scale) => set((state) => {
      state.canvasConfig.scale = Math.max(0.1, Math.min(3, scale));
    }),

    setPan: (offsetX, offsetY) => set((state) => {
      state.canvasConfig.offsetX = offsetX;
      state.canvasConfig.offsetY = offsetY;
    }),

    resetCanvas: () => set((state) => {
      state.canvasConfig = { ...initialCanvasConfig };
    }),

    // Clipboard actions
    setClipboard: (elements) => set((state) => {
      state.clipboard = elements;
    }),

    setDirty: (dirty) => set((state) => {
      state.isDirty = dirty;
    }),

    // Element management actions
    addTable: (table) => set((state) => {
      if (!state.layout) {
        state.layout = { tables: [], structuralElements: [] };
      }
      state.layout.tables.push(table);
      state.isDirty = true;
    }),

    addStructuralElement: (element) => set((state) => {
      if (!state.layout) {
        state.layout = { tables: [], structuralElements: [] };
      }
      state.layout.structuralElements.push(element);
      state.isDirty = true;
    }),

    updateTable: (id, updates) => set((state) => {
      if (state.layout?.tables) {
        const tableIndex = state.layout.tables.findIndex(table => table.id === id);
        if (tableIndex !== -1) {
          Object.assign(state.layout.tables[tableIndex], updates);
          state.isDirty = true;
        }
      }
    }),

    updateStructuralElement: (id, updates) => set((state) => {
      if (state.layout?.structuralElements) {
        const elementIndex = state.layout.structuralElements.findIndex(element => element.id === id);
        if (elementIndex !== -1) {
          Object.assign(state.layout.structuralElements[elementIndex], updates);
          state.isDirty = true;
        }
      }
    }),

    deleteTable: (id) => set((state) => {
      if (state.layout?.tables) {
        state.layout.tables = state.layout.tables.filter(table => table.id !== id);
        state.selectedElementIds = state.selectedElementIds.filter(selectedId => selectedId !== id);
        state.isDirty = true;
      }
    }),

    deleteStructuralElement: (id) => set((state) => {
      if (state.layout?.structuralElements) {
        state.layout.structuralElements = state.layout.structuralElements.filter(element => element.id !== id);
        state.selectedElementIds = state.selectedElementIds.filter(selectedId => selectedId !== id);
        state.isDirty = true;
      }
    })
  }))
);