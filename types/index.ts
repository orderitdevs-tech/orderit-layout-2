// types.ts

// -------------------------
// TABLES & STATUS
// -------------------------
export type TableStatus =
  | 'Available'
  | 'Reserved'
  | 'Occupied'
  | 'Cleaning'
  | 'Inactive';

export interface Reservation {
  id: string;
  guestName: string;
  partySize: number;
  startTime: string;   // ISO string
  endTime: string;     // ISO string
  status: 'pending' | 'confirmed' | 'checked-in' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  tableId?: string;
  contactInfo?: string;
  createdAt: string;
}

export interface Table {
  id: string;
  name: string;
  status: TableStatus;
  capacity: number;
  width: number;
  height: number;
  rotation: number;
  x: number;
  y: number;
  zIndex: number;
  description?: string;

  // Extended fields
  reservations?: Reservation[];
  guestName?: string;
  arrivalTime?: string | null;
  notes?: string;
}

// -------------------------
// STRUCTURAL ELEMENTS
// -------------------------
export type StructuralElementType =
  | 'Door'
  | 'Window'
  | 'Washroom'
  | 'Counter'
  | 'Kitchen'
  | 'Bar'
  | 'Divider';

export interface StructuralElement {
  id: string;
  type: StructuralElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  description?: string;

  // Style-related
  color?: string;
  opacity?: number;
  cornerRadius?: number;
}

// -------------------------
// LAYOUT
// -------------------------
export type Element = Table | StructuralElement;

export interface Layout {
  id: string;
  name: string;
  tables: Table[];
  structuralElements: StructuralElement[];
  updatedAt: string;
}

// -------------------------
// CANVAS CONFIG
// -------------------------
export interface GridConfig {
  size: number;
  visible: boolean;
}

export interface CanvasConfig {
  width: number;
  height: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  grid: GridConfig;
}

// -------------------------
// APP STATE
// -------------------------
export interface AppState {
  selectedElementIds: string[];
  clipboard: Element[];
  canvasConfig: CanvasConfig;
  isDirty: boolean;
}
