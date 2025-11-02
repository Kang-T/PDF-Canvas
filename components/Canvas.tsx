import React, { useRef, useEffect, useState, useCallback, Fragment } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { CanvasItem, Tool, ToolOptions, PathItem, RectangleItem, Transform, TextItem } from '../types';
import { Icon } from './Icon';

interface CanvasProps {
  items: CanvasItem[];
  setItems: React.Dispatch<React.SetStateAction<CanvasItem[]>>;
  selectedTool: Tool;
  toolOptions: ToolOptions;
  transform: Transform;
  setTransform: React.Dispatch<React.SetStateAction<Transform>>;
  selectedItemId: string | null;
  setSelectedItemId: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
}

const measureMultilineText = (
    ctx: CanvasRenderingContext2D,
    item: { text: string; fontSize: number; fontFamily: string; isBold: boolean; isItalic: boolean }
) => {
    const fontStyle = `${item.isItalic ? 'italic ' : ''}${item.isBold ? 'bold ' : ''}${item.fontSize}px ${item.fontFamily}`;
    ctx.font = fontStyle;
    const lines = item.text.split('\n');
    let maxWidth = 0;
    lines.forEach(line => {
        const metrics = ctx.measureText(line);
        if (metrics.width > maxWidth) {
            maxWidth = metrics.width;
        }
    });
    const lineHeight = item.fontSize * 1.2;
    const height = lines.length * lineHeight;
    return { width: maxWidth, height, lines, lineHeight };
};


export const Canvas: React.FC<CanvasProps> = ({ items, setItems, selectedTool, toolOptions, transform, setTransform, selectedItemId, setSelectedItemId, undo, redo }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textInputRef = useRef<HTMLTextAreaElement>(null);

  const [isDrawing, setIsDrawing] = useState(false); // Drawing, dragging, or panning
  const [currentItem, setCurrentItem] = useState<CanvasItem | null>(null);
  
  const [draggedItem, setDraggedItem] = useState<{
    item: CanvasItem; offsetX: number; offsetY: number; currentX: number; currentY: number;
  } | null>(null);
  
  const [erasedDuringDraw, setErasedDuringDraw] = useState<Set<string>>(new Set());

  const [editingText, setEditingText] = useState<{ item: TextItem | null, isNew: boolean }>({ item: null, isNew: false });
  const imageCache = useRef<Map<string, HTMLImageElement>>(new Map());

  const [isPanningMode, setIsPanningMode] = useState(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  const getCanvasContext = useCallback(() => canvasRef.current?.getContext('2d'), []);

  const getBoundingBox = (item: CanvasItem) => {
      if (item.type === 'path') {
          if (item.points.length === 0) return { x: item.x, y: item.y, width: 0, height: 0 };
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          item.points.forEach(p => {
              minX = Math.min(minX, p.x);
              minY = Math.min(minY, p.y);
              maxX = Math.max(maxX, p.x);
              maxY = Math.max(maxY, p.y);
          });
          return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
      }
      return { x: item.x, y: item.y, width: item.width, height: item.height };
  }

  const drawSelection = (ctx: CanvasRenderingContext2D, item: CanvasItem) => {
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 2 / transform.scale;
      ctx.setLineDash([6 / transform.scale, 4 / transform.scale]);
      const padding = 5 / transform.scale;
      let { x, y, width, height } = getBoundingBox(item);
      ctx.strokeRect(x - padding, y - padding, width + padding * 2, height + padding * 2);
      ctx.setLineDash([]);
  }

  const drawItem = useCallback((ctx: CanvasRenderingContext2D, item: CanvasItem) => {
    if (editingText.item && editingText.item.id === item.id) return;

    switch (item.type) {
      case 'image':
        const img = imageCache.current.get(item.dataUrl);
        if (img) {
          ctx.drawImage(img, item.x, item.y, item.width, item.height);
        } else {
          const newImg = new Image();
          newImg.src = item.dataUrl;
          newImg.onload = () => {
            imageCache.current.set(item.dataUrl, newImg);
            drawAll();
          };
        }
        break;
      case 'path':
        ctx.beginPath();
        ctx.strokeStyle = item.strokeColor;
        ctx.lineWidth = item.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = item.isHighlighter ? 0.3 : 1.0;
        item.points.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
        ctx.globalAlpha = 1.0;
        break;
      case 'rectangle':
        ctx.beginPath();
        ctx.strokeStyle = item.strokeColor;
        ctx.lineWidth = item.strokeWidth;
        ctx.fillStyle = item.fillColor;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(item.x, item.y, item.width, item.height);
        ctx.globalAlpha = 1.0;
        ctx.strokeRect(item.x, item.y, item.width, item.height);
        break;
      case 'text':
        const { lines, lineHeight } = measureMultilineText(ctx, item);
        ctx.font = `${item.isItalic ? 'italic ' : ''}${item.isBold ? 'bold ' : ''}${item.fontSize}px ${item.fontFamily}`;
        ctx.fillStyle = item.color;
        ctx.textBaseline = 'top';
        lines.forEach((line, index) => {
            ctx.fillText(line, item.x, item.y + (index * lineHeight));
        });
        break;
    }
  }, [editingText.item]);

  const drawAll = useCallback(() => {
    const ctx = getCanvasContext();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);

    const visibleItems = items.filter(item => item.visible && !erasedDuringDraw.has(item.id));
    const sortedItems = [...visibleItems].sort((a, b) => a.zIndex - b.zIndex);

    sortedItems.forEach(item => {
      if (draggedItem && item.id === draggedItem.item.id) {
        const previewItem = { ...item, x: draggedItem.currentX, y: draggedItem.currentY };
        drawItem(ctx, previewItem);
      } else {
        drawItem(ctx, item);
      }
    });

    if (currentItem) drawItem(ctx, currentItem);
    
    const selectedItem = items.find(i => i.id === selectedItemId);
    if (selectedItem && selectedItem.visible && !erasedDuringDraw.has(selectedItem.id)) {
        if (draggedItem && selectedItem.id === draggedItem.item.id) {
            const previewItem = { ...selectedItem, x: draggedItem.currentX, y: draggedItem.currentY };
            drawSelection(ctx, previewItem);
        } else {
            drawSelection(ctx, selectedItem);
        }
    }
    
    ctx.restore();
  }, [items, currentItem, getCanvasContext, drawItem, transform, selectedItemId, draggedItem, erasedDuringDraw]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        const resizeCanvas = () => {
            const parent = canvas.parentElement;
            if (parent) {
                canvas.width = parent.clientWidth;
                canvas.height = parent.clientHeight;
            }
            drawAll();
        };
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        return () => window.removeEventListener('resize', resizeCanvas);
    }
  }, [drawAll]);
  
  const getMousePos = (e: MouseEvent | WheelEvent | React.MouseEvent): { x: number; y: number } => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const getTransformedMousePos = (e: React.MouseEvent | WheelEvent): { x: number; y: number } => {
    const { x: mouseX, y: mouseY } = getMousePos(e);
    return {
      x: (mouseX - transform.x) / transform.scale,
      y: (mouseY - transform.y) / transform.scale,
    };
  };

  const getItemAtPos = (x: number, y: number): CanvasItem | null => {
    const sortedItems = [...items].sort((a, b) => b.zIndex - a.zIndex);
    for (const item of sortedItems) {
        if (!item.visible) continue;

        if (item.type === 'image' || item.type === 'rectangle' || item.type === 'text') {
            if (x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height) {
                return item;
            }
        } else if (item.type === 'path') {
            const margin = item.strokeWidth / 2 + 5;
            for (const point of item.points) {
                const distance = Math.sqrt(Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2));
                if (distance < margin) {
                    return item;
                }
            }
        }
    }
    return null;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 || editingText.item) return;

    const isPanActive = isPanningMode || selectedTool === 'hand';
    if (isPanActive) {
      lastMousePosRef.current = getMousePos(e);
      setIsDrawing(true); // This is for panning
      return;
    }
    
    const { x, y } = getTransformedMousePos(e);
    setIsDrawing(true);

    if (selectedTool === 'select') {
        const item = getItemAtPos(x, y);
        setSelectedItemId(item?.id ?? null);
        if (item) {
            setDraggedItem({ item, offsetX: x - item.x, offsetY: y - item.y, currentX: item.x, currentY: item.y });
        }
    } else if (selectedTool === 'text') {
        const newTextItem: TextItem = {
            id: uuidv4(), type: 'text', x, y, text: 'Text',
            color: toolOptions.strokeColor, fontSize: toolOptions.fontSize,
            fontFamily: 'sans-serif', isBold: toolOptions.isBold, isItalic: toolOptions.isItalic,
            width: 0, height: 0, zIndex: 0, visible: true
        };
        setEditingText({ item: newTextItem, isNew: true });
        setIsDrawing(false); 
    } else if (selectedTool === 'pen' || selectedTool === 'highlighter') {
        setCurrentItem({
            id: uuidv4(), type: 'path', x, y, points: [{ x, y }],
            strokeColor: toolOptions.strokeColor, strokeWidth: toolOptions.strokeWidth,
            isHighlighter: selectedTool === 'highlighter',
            zIndex: 0, visible: true
        } as PathItem);
    } else if (selectedTool === 'rectangle') {
        setCurrentItem({
            id: uuidv4(), type: 'rectangle', x, y, width: 0, height: 0,
            strokeColor: toolOptions.strokeColor, strokeWidth: toolOptions.strokeWidth,
            fillColor: toolOptions.fillColor,
            zIndex: 0, visible: true
        } as RectangleItem);
    } else if (selectedTool === 'eraser') {
      const item = getItemAtPos(x, y);
      if (item) {
        setErasedDuringDraw(new Set([item.id]));
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas || editingText.item) return;

    const isPanActive = isPanningMode || selectedTool === 'hand';

    if (!isDrawing) {
      if (selectedTool === 'select' && !isPanActive) {
        const { x, y } = getTransformedMousePos(e);
        const item = getItemAtPos(x, y);
        canvas.style.cursor = item ? 'grab' : 'default';
      }
      return;
    }

    if (isPanActive) {
      const { x, y } = getMousePos(e);
      const dx = x - lastMousePosRef.current.x;
      const dy = y - lastMousePosRef.current.y;
      lastMousePosRef.current = { x, y };
      setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      return;
    }

    const { x, y } = getTransformedMousePos(e);

    if (draggedItem) {
        const newX = x - draggedItem.offsetX;
        const newY = y - draggedItem.offsetY;
        setDraggedItem(prev => (prev ? { ...prev, currentX: newX, currentY: newY } : null));
    } else if (currentItem) {
        if (currentItem.type === 'path') {
            setCurrentItem({ ...currentItem, points: [...currentItem.points, { x, y }]});
        } else if (currentItem.type === 'rectangle') {
            setCurrentItem({ ...currentItem, width: x - currentItem.x, height: y - currentItem.y });
        }
    } else if (selectedTool === 'eraser' && isDrawing) {
      const item = getItemAtPos(x, y);
      if (item) {
        setErasedDuringDraw(prev => {
            if (prev.has(item.id)) return prev;
            const newSet = new Set(prev);
            newSet.add(item.id);
            return newSet;
        });
      }
    }
  };

  const handleMouseUp = () => {
    if (draggedItem) {
        if (draggedItem.item.x !== draggedItem.currentX || draggedItem.item.y !== draggedItem.currentY) {
          const updatedItem = { ...draggedItem.item, x: draggedItem.currentX, y: draggedItem.currentY };
          setItems(prev => prev.map(i => (i.id === updatedItem.id ? updatedItem : i)));
        }
        setDraggedItem(null);
    }
    
    if (erasedDuringDraw.size > 0) {
        setItems(prev => prev.filter(i => !erasedDuringDraw.has(i.id)));
        setErasedDuringDraw(new Set());
    }

    if (currentItem) {
        setItems(prevItems => {
            const maxZIndex = prevItems.length > 0 ? Math.max(...prevItems.map(i => i.zIndex)) : -1;
            let newItem = { ...currentItem, zIndex: maxZIndex + 1 };
            
            if (newItem.type === 'rectangle' && (newItem.width < 0 || newItem.height < 0)) {
                if (newItem.width < 0) { newItem.x += newItem.width; newItem.width = -newItem.width; }
                if (newItem.height < 0) { newItem.y += newItem.height; newItem.height = -newItem.height; }
            }
            if (newItem.type === 'path' && newItem.points.length < 2) return prevItems;

            const newItems = [...prevItems, newItem];
            return newItems;
        });
        setCurrentItem(null);
    }

    setIsDrawing(false);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (selectedTool !== 'select') return;
    const { x, y } = getTransformedMousePos(e);
    const item = getItemAtPos(x, y);
    if (item && item.type === 'text') {
        setEditingText({ item, isNew: false });
    }
  };

  const handleTextInputBlur = () => {
    if (!editingText.item || !textInputRef.current) return;
    
    const text = textInputRef.current.value;
    const currentEditingItem = editingText.item;
    const isNew = editingText.isNew;

    setEditingText({ item: null, isNew: false });

    const ctx = getCanvasContext();
    if (!ctx) return;
    
    const { width, height } = measureMultilineText(ctx, { ...currentEditingItem, text });
    const finalItem: TextItem = { ...currentEditingItem, text, width, height };

    if (isNew) {
      if (text.trim() !== '') {
        setItems(prev => {
            const maxZIndex = prev.length > 0 ? Math.max(...prev.map(i => i.zIndex)) : -1;
            const itemWithZIndex = { ...finalItem, zIndex: maxZIndex + 1 };
            return [...prev, itemWithZIndex];
        });
      }
    } else {
      setItems(prev => prev.map(i => i.id === finalItem.id ? finalItem : i));
    }
  };

  const handleTextInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;

    const ctx = getCanvasContext();
    if (ctx && editingText.item) {
        const { width } = measureMultilineText(ctx, { ...editingText.item, text: textarea.value });
        textarea.style.width = `${Math.max(20, width + 5)}px`;
    }
  };
  
  const zoomAtPoint = (factor: number, x: number, y: number) => {
    const newScale = Math.max(0.1, Math.min(transform.scale * factor, 10));
    const worldX = (x - transform.x) / transform.scale;
    const worldY = (y - transform.y) / transform.scale;
    const newX = x - worldX * newScale;
    const newY = y - worldY * newScale;
    setTransform({ scale: newScale, x: newX, y: newY });
  }

  const handleZoomIn = () => zoomAtPoint(1.2, canvasRef.current!.width / 2, canvasRef.current!.height / 2);
  const handleZoomOut = () => zoomAtPoint(1 / 1.2, canvasRef.current!.width / 2, canvasRef.current!.height / 2);
  const handleResetZoom = () => setTransform({ scale: 1, x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handleKeyDown = (e: KeyboardEvent) => { 
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            undo();
        } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
            e.preventDefault();
            redo();
        } else if (e.code === 'Space' && !isDrawing && !editingText.item) { 
            e.preventDefault(); setIsPanningMode(true); 
        }
    };
    const handleKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); setIsPanningMode(false); }};
    const handleWheel = (e: WheelEvent) => { e.preventDefault(); const { x, y } = getMousePos(e); zoomAtPoint(e.deltaY < 0 ? 1.1 : 1 / 1.1, x, y); };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [isDrawing, transform, editingText.item, undo, redo]); 
  
  useEffect(() => {
    if (editingText.item && textInputRef.current) {
        const textarea = textInputRef.current;
        textarea.value = editingText.item.text;
        textarea.focus();
        textarea.select();
        
        const ctx = getCanvasContext();
        if (ctx) {
            const { width } = measureMultilineText(ctx, editingText.item);
            textarea.style.width = `${Math.max(20, width + 5)}px`;
        }
        textarea.style.height = 'auto';
        textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [editingText.item, getCanvasContext]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const isPanActive = isPanningMode || selectedTool === 'hand';
      if (isPanActive) {
        canvas.style.cursor = isDrawing ? 'grabbing' : 'grab';
        return;
      }
      switch (selectedTool) {
        case 'pen': case 'highlighter': case 'rectangle': canvas.style.cursor = 'crosshair'; break;
        case 'text': canvas.style.cursor = 'text'; break;
        case 'eraser': canvas.style.cursor = 'cell'; break;
        case 'select': default: canvas.style.cursor = 'default'; break;
      }
    }
  }, [selectedTool, isPanningMode, isDrawing]);

  useEffect(drawAll, [drawAll]);


  return (
    <Fragment>
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        className="bg-gray-50 touch-none w-full h-full"
      />
      {editingText.item && (
          <textarea
            ref={textInputRef}
            onBlur={handleTextInputBlur}
            onInput={handleTextInputChange}
            onKeyDown={(e) => { if (e.key === 'Escape') e.currentTarget.blur(); }}
            defaultValue={editingText.item.text}
            style={{
                position: 'absolute',
                left: `${editingText.item.x * transform.scale + transform.x}px`,
                top: `${editingText.item.y * transform.scale + transform.y}px`,
                transform: `scale(${transform.scale})`,
                transformOrigin: 'top left',
                fontSize: `${editingText.item.fontSize}px`,
                fontFamily: editingText.item.fontFamily,
                fontWeight: editingText.item.isBold ? 'bold' : 'normal',
                fontStyle: editingText.item.isItalic ? 'italic' : 'normal',
                color: editingText.item.color,
                border: '1px dashed #3B82F6',
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '2px',
                margin: '0',
                resize: 'none',
                overflow: 'hidden',
                whiteSpace: 'pre',
                lineHeight: 1.2,
                minWidth: '20px',
                outline: 'none',
            }}
          />
      )}
      <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-xl p-2 flex items-center space-x-1 z-10 border border-gray-200">
        <button onClick={handleZoomOut} className="p-2 rounded-md hover:bg-gray-100 text-gray-600" title="Zoom Out">
          <Icon name="zoomOut" className="w-5 h-5"/>
        </button>
        <button onClick={handleResetZoom} className="px-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md" title="Reset Zoom">
          {Math.round(transform.scale * 100)}%
        </button>
        <button onClick={handleZoomIn} className="p-2 rounded-md hover:bg-gray-100 text-gray-600" title="Zoom In">
          <Icon name="zoomIn" className="w-5 h-5"/>
        </button>
      </div>
    </Fragment>
  );
};
