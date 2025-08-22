import type { TableStatus, StructuralElementType } from '@/types';

export const TABLE_STATUS_COLORS: Record<TableStatus, string> = {
  Available: 'bg-green-500',
  Reserved: 'bg-blue-500',
  Occupied: 'bg-red-500',
  Cleaning: 'bg-yellow-500',
  Inactive: 'bg-gray-500'
};

export const TABLE_STATUS_TEXT_COLORS: Record<TableStatus, string> = {
  Available: 'text-green-700 dark:text-green-300',
  Reserved: 'text-blue-700 dark:text-blue-300',
  Occupied: 'text-red-700 dark:text-red-300',
  Cleaning: 'text-yellow-700 dark:text-yellow-300',
  Inactive: 'text-gray-700 dark:text-gray-300'
};

export const STRUCTURAL_ELEMENT_COLORS: Record<StructuralElementType, string> = {
  Door: 'bg-amber-600',
  Window: 'bg-cyan-600',
  Washroom: 'bg-purple-600',
  Counter: 'bg-slate-600',
  Kitchen: 'bg-orange-600',
  Bar: 'bg-emerald-600',
  Divider: 'bg-stone-600'
};

export const DEFAULT_GRID_SIZE = 20;
export const MIN_TABLE_SIZE = 40;
export const MAX_TABLE_SIZE = 200;
export const DEFAULT_TABLE_SIZE = 80;

export const KEYBOARD_SHORTCUTS = {
  DELETE: 'Delete',
  COPY: 'KeyC',
  PASTE: 'KeyV',
  UNDO: 'KeyZ',
  REDO: 'KeyY',
  ESCAPE: 'Escape',
  SELECT_ALL: 'KeyA'
};