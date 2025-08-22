import type { Element } from '@/types';

export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

export function constrainToBounds(
  x: number,
  y: number,
  width: number,
  height: number,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  return {
    x: Math.max(0, Math.min(canvasWidth - width, x)),
    y: Math.max(0, Math.min(canvasHeight - height, y))
  };
}

export function getElementBounds(element: Element) {
  return {
    x: element.x,
    y: element.y,
    width: element.width,
    height: element.height,
    right: element.x + element.width,
    bottom: element.y + element.height
  };
}

export function isPointInElement(x: number, y: number, element: Element): boolean {
  const bounds = getElementBounds(element);
  return x >= bounds.x && x <= bounds.right && y >= bounds.y && y <= bounds.bottom;
}

export function getElementsInRect(
  elements: Element[],
  x: number,
  y: number,
  width: number,
  height: number
): Element[] {
  const rectRight = x + width;
  const rectBottom = y + height;
  
  return elements.filter(element => {
    const bounds = getElementBounds(element);
    return !(
      bounds.right < x ||
      bounds.x > rectRight ||
      bounds.bottom < y ||
      bounds.y > rectBottom
    );
  });
}

export function duplicateElement(element: Element, offsetX: number = 20, offsetY: number = 20): Element {
  return {
    ...element,
    id: crypto.randomUUID(),
    x: element.x + offsetX,
    y: element.y + offsetY,
    name: `${element.name} Copy`
  };
}