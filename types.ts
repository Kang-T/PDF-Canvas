export type Tool = 'select' | 'hand' | 'pen' | 'highlighter' | 'rectangle' | 'eraser' | 'text';

export interface ToolOptions {
  strokeColor: string;
  strokeWidth: number;
  fillColor: string;
  fontSize: number;
  isBold: boolean;
  isItalic: boolean;
}

export interface Transform {
  scale: number;
  x: number;
  y: number;
}

export interface SaveMetadata {
    id: string;
    name: string;
    lastModified: number;
}

interface CanvasItemBase {
  id: string;
  x: number;
  y: number;
  zIndex: number;
  visible: boolean;
}

export interface ImageItem extends CanvasItemBase {
  type: 'image';
  width: number;
  height: number;
  dataUrl: string;
}

export interface PathItem extends CanvasItemBase {
  type: 'path';
  points: { x: number; y: number }[];
  strokeColor: string;
  strokeWidth: number;
  isHighlighter: boolean;
}

export interface RectangleItem extends CanvasItemBase {
  type: 'rectangle';
  width: number;
  height: number;
  strokeColor: string;
  strokeWidth: number;
  fillColor: string;
}

export interface TextItem extends CanvasItemBase {
    type: 'text';
    text: string;
    fontSize: number;
    fontFamily: string;
    color: string;
    isBold: boolean;
    isItalic: boolean;
    width: number;
    height: number;
}


export type CanvasItem = ImageItem | PathItem | RectangleItem | TextItem;
