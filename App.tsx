
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { PresentationToolbar } from './components/PresentationToolbar';
import { FileUploadButton } from './components/FileUploadButton';
import { CanvasItem, Tool, ToolOptions, Transform, SaveMetadata, ImageItem, TagItem, StickerItem } from './types';
import { Icon } from './components/Icon';
import { saveData, loadData, deleteData } from './lib/db';
import { db } from './lib/firebase'; // Import Firebase
import { Calculator } from './components/Calculator';
import { Timer } from './components/Timer';
import { PresenterRaffle } from './components/PresenterRaffle';
import { TagPanel } from './components/TagPanel';
import { Checklist } from './components/Checklist';

declare const pdfjsLib: any;
declare const jspdf: any;
declare const pako: any;

const ITEMS_STORAGE_KEY = 'pdf-canvas-items';
const TRANSFORM_STORAGE_KEY = 'pdf-canvas-transform';
const SAVES_LIST_KEY = 'pdf-canvas-saves-list';
const BACKGROUND_COLOR_STORAGE_KEY = 'pdf-canvas-background-color';

const backgroundColors = [
    { name: 'Chalkboard', color: '#3A6B35' },
    { name: 'Off-white', color: '#F3F4F6' },
    { name: 'Black', color: '#000000' },
];

// Helper to compress data string to base64 using pako
const compressData = (data: string): string => {
    const compressed = pako.deflate(data);
    // Efficiently convert Uint8Array to binary string
    let binary = '';
    const len = compressed.byteLength;
    const CHUNK_SIZE = 0x8000; // 32768
    for (let i = 0; i < len; i += CHUNK_SIZE) {
        const slice = compressed.subarray(i, Math.min(i + CHUNK_SIZE, len));
        binary += String.fromCharCode.apply(null, slice as unknown as number[]);
    }
    return btoa(binary);
};

// Helper to decompress base64 string to original data using pako
const decompressData = (base64: string): string => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return pako.inflate(bytes, { to: 'string' });
};

// This function validates and migrates data loaded from storage to ensure it's
// compatible with the current version of the application.
const validateAndMigrateItems = (
  itemsData: any[] | null,
  statusSetter: React.Dispatch<React.SetStateAction<{ text: string; type: "success" | "error"; } | null>>
): CanvasItem[] => {
    if (!itemsData || !Array.isArray(itemsData)) {
        return [];
    }

    const validatedItems = itemsData
        .map((item: any, index: number): CanvasItem | null => {
            if (typeof item !== 'object' || item === null || !item.id || !item.type) {
                console.warn('Discarding invalid item from storage:', item);
                return null;
            }

            const migratedItem = { ...item, zIndex: item.zIndex ?? index, visible: item.visible ?? true };

            switch (migratedItem.type) {
                case 'image':
                case 'shape':
                case 'text':
                    if (typeof migratedItem.x !== 'number' || typeof migratedItem.y !== 'number') {
                        console.warn('Discarding item with invalid coordinates:', item);
                        return null;
                    }
                    migratedItem.width = migratedItem.width ?? 100;
                    migratedItem.height = migratedItem.height ?? 100;
                    break;
                case 'path':
                    if (!Array.isArray(migratedItem.points) || migratedItem.points.length === 0) {
                        console.warn('Discarding invalid path item:', item);
                        return null;
                    }
                    migratedItem.x = migratedItem.x ?? migratedItem.points[0].x;
                    migratedItem.y = migratedItem.y ?? migratedItem.points[0].y;
                    break;
                case 'sticker':
                    if (typeof migratedItem.x !== 'number' || typeof migratedItem.y !== 'number' || !migratedItem.dataUrl || !migratedItem.stickerType) {
                        console.warn('Discarding invalid sticker item:', item);
                        return null;
                    }
                    migratedItem.width = migratedItem.width ?? 64;
                    migratedItem.height = migratedItem.height ?? 64;
                    break;
                case 'tag':
                     if (typeof migratedItem.x !== 'number' || typeof migratedItem.y !== 'number') {
                        console.warn('Discarding item with invalid coordinates:', item);
                        return null;
                    }
                    migratedItem.title = migratedItem.title ?? `Tag ${index + 1}`;
                    break;
                default:
                    console.warn(`Discarding item with unknown type "${migratedItem.type}":`, item);
                    return null;
            }
            return migratedItem as CanvasItem;
        })
        .filter((item): item is CanvasItem => item !== null);

    const discardedCount = itemsData.length - validatedItems.length;
    if (discardedCount > 0) {
        // Use a timeout to ensure this message doesn't get immediately overwritten
        setTimeout(() => {
            statusSetter({
                text: `${discardedCount} incompatible item(s) were discarded during load.`,
                type: 'error'
            });
        }, 100);
    }

    return validatedItems;
};


// Custom hook to manage state history for undo/redo
const useHistory = <T,>(initialState: T) => {
  const [state, setState] = useState({ history: [initialState], index: 0 });

  const set = useCallback((action: React.SetStateAction<T>) => {
    setState(prevState => {
      const currentState = prevState.history[prevState.index];
      const newState = typeof action === 'function'
        ? (action as (prevState: T) => T)(currentState)
        : action;

      // Prevent adding to history if state hasn't changed
      if (JSON.stringify(newState) === JSON.stringify(currentState)) {
        return prevState;
      }
      
      const newHistory = prevState.history.slice(0, prevState.index + 1);
      newHistory.push(newState);
      return { history: newHistory, index: newHistory.length - 1 };
    });
  }, []);

  const undo = useCallback(() => {
    setState(prevState => prevState.index > 0 ? { ...prevState, index: prevState.index - 1 } : prevState);
  }, []);

  const redo = useCallback(() => {
    setState(prevState => prevState.index < prevState.history.length - 1 ? { ...prevState, index: prevState.index + 1 } : prevState);
  }, []);
  
  const reset = useCallback((resetState: T) => {
    setState({ history: [resetState], index: 0 });
  }, []);
  
  return {
    state: state.history[state.index] || initialState,
    set,
    undo,
    redo,
    reset,
    canUndo: state.index > 0,
    canRedo: state.index < state.history.length - 1,
  };
};

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const App: React.FC = () => {
  const [isLoadedFromDB, setIsLoadedFromDB] = useState(false);
  const {
    state: items,
    set: setItems,
    undo,
    redo,
    reset: resetItemsHistory,
    canUndo,
    canRedo,
  } = useHistory<CanvasItem[]>([]);

  const [transform, setTransform] = useState<Transform>({ scale: 1, x: 0, y: 0 });
  const [backgroundColor, setBackgroundColor] = useState<string>('#3A6B35'); // Chalkboard green default

  const [selectedTool, setSelectedTool] = useState<Tool>('select');
  const [toolOptions, setToolOptions] = useState<ToolOptions>({
    strokeColor: '#000000',
    strokeWidth: 4,
    fillColor: '#00000033',
    fontSize: 24,
    isBold: false,
    isItalic: false,
    stickerType: 'smile',
    stickerSize: 64,
  });
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);
  const [isSavingPdf, setIsSavingPdf] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  
  // Cloud save/load state
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareableLink, setShareableLink] = useState('');
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [savesList, setSavesList] = useState<SaveMetadata[]>([]);
  const [saveName, setSaveName] = useState('');
  const [isProcessingCloud, setIsProcessingCloud] = useState<string | null>(null); // Stores ID of item being processed

  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const autoSaveMessage = useRef<string>('');
  const autoSaveMessageTimeoutRef = useRef<number | null>(null);
  const [autoSaveOpacity, setAutoSaveOpacity] = useState(0);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [isPresenterRaffleOpen, setIsPresenterRaffleOpen] = useState(false);
  const [isTagPanelVisible, setIsTagPanelVisible] = useState(false);
  const [isChecklistVisible, setIsChecklistVisible] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Refs for keyboard shortcuts
  const previousToolRef = useRef<Tool | null>(null);
  const isSpacePressedRef = useRef(false);

  // Presentation mode state
  const [presentationState, setPresentationState] = useState<{
    item: ImageItem | null;
    preTransform: Transform | null;
    fitHeightTransform: Transform | null;
    fitWidthTransform: Transform | null;
    zoomMode: 'fitHeight' | 'fitWidth' | null;
  }>({ item: null, preTransform: null, fitHeightTransform: null, fitWidthTransform: null, zoomMode: null });
  const canvasWrapperRef = useRef<HTMLDivElement>(null);

    const handleToolSelect = useCallback((newTool: Tool) => {
    const isDrawingOrTextTool = ['pen', 'rectangle', 'circle', 'triangle', 'pentagon', 'text'].includes(newTool);
    if (selectedTool === 'highlighter' && isDrawingOrTextTool) {
        setToolOptions(prev => ({
            ...prev,
            strokeColor: '#000000',
            fillColor: '#00000033',
            strokeWidth: 4,
        }));
    }

    if (newTool === 'highlighter') {
        setToolOptions(prev => ({
            ...prev,
            strokeColor: '#FBBF24', // Yellow
            fillColor: '#FBBF2433',
            strokeWidth: 30,
        }));
    }

    setSelectedTool(newTool);
  }, [selectedTool]);
  
  const handleExitPresentation = useCallback(() => {
    if (presentationState.preTransform) {
      setTransform(presentationState.preTransform);
    }
    setPresentationState({ item: null, preTransform: null, fitHeightTransform: null, fitWidthTransform: null, zoomMode: null });
  }, [presentationState.preTransform]);
  
  useEffect(() => {
    // This effect runs after the component re-renders due to entering presentation mode.
    // By this time, the header is hidden, and the canvas wrapper has its final, correct height.
    if (presentationState.item && !presentationState.fitHeightTransform) {
      const canvasWrapper = canvasWrapperRef.current;
      if (!canvasWrapper) return;

      const { clientWidth, clientHeight } = canvasWrapper;
      const { item } = presentationState;

      const padding = 0; // Padding is not used around the presentation item
      const effectiveWidth = Math.max(clientWidth - padding * 2, 1);
      const effectiveHeight = Math.max(clientHeight - padding * 2, 1);
      
      const scaleX = effectiveWidth / item.width;
      const fitWidthTransform = {
        scale: scaleX,
        x: (clientWidth / 2) - (item.x + item.width / 2) * scaleX,
        y: (clientHeight / 2) - (item.y + item.height / 2) * scaleX,
      };

      const scaleY = effectiveHeight / item.height;
      const fitHeightTransform = {
        scale: scaleY,
        x: (clientWidth / 2) - (item.x + item.width / 2) * scaleY,
        // The core calculation for vertical centering.
        y: (clientHeight / 2) - (item.y + item.height / 2) * scaleY,
      };
      
      const isVertical = item.height > item.width;
      const initialTransform = isVertical ? fitHeightTransform : fitWidthTransform;
      const initialZoomMode = isVertical ? 'fitHeight' : 'fitWidth';

      // Update the presentation state with the correct transforms
      setPresentationState(prev => ({ 
          ...prev, 
          fitHeightTransform, 
          fitWidthTransform, 
          zoomMode: isVertical ? initialZoomMode : null 
      }));
      // Apply the initial transform to the canvas
      setTransform(initialTransform);
    }
  }, [presentationState.item, presentationState.fitHeightTransform, setTransform]);

  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [statusMessage]);
  
  const tagItems = items.filter((item): item is TagItem => item.type === 'tag');

  useEffect(() => {
    if (tagItems.length > 0 && !isTagPanelVisible) {
        setIsTagPanelVisible(true);
    }
  }, [tagItems.length, isTagPanelVisible]);

  useEffect(() => {
    const processSharedUrl = async () => {
        if (window.location.hash.startsWith('#sharedCanvas=')) {
            const sharedId = window.location.hash.substring(14); // Remove #sharedCanvas=
            if (!sharedId) return;

            try {
                if (window.confirm('You\'ve opened a shared canvas link. Do you want to load it? This will replace your current canvas.')) {
                    setStatusMessage({ text: 'Loading shared canvas...', type: 'success' });
                    const docRef = db.collection('sharedCanvases').doc(sharedId);
                    const docSnap = await docRef.get();

                    if (docSnap.exists) {
                        const data = docSnap.data();
                        let finalPackedData = '';
                        
                        if (data.packedData) {
                            // Legacy or small file
                            finalPackedData = data.packedData;
                        } else if (data.totalChunks) {
                             // Large chunked file
                             setStatusMessage({ text: 'Downloading large canvas...', type: 'success' });
                             const chunksSnapshot = await docRef.collection('chunks').orderBy('index').get();
                             chunksSnapshot.forEach((chunkDoc: any) => {
                                 finalPackedData += chunkDoc.data().data;
                             });
                        }

                        let sharedItems, sharedTransform;
                        
                        if (finalPackedData) {
                            try {
                                const jsonString = decompressData(finalPackedData);
                                const parsed = JSON.parse(jsonString);
                                sharedItems = parsed.items;
                                sharedTransform = parsed.transform;
                            } catch (e) {
                                console.error("Decompression failed", e);
                                throw new Error("Failed to process shared data.");
                            }
                        } else {
                            // Fallback for older uncompressed shares (V1)
                            sharedItems = data.items;
                            sharedTransform = data.transform;
                        }

                        const itemsToLoad = validateAndMigrateItems(sharedItems, setStatusMessage);
                        resetItemsHistory(itemsToLoad);
                        if (sharedTransform) setTransform(sharedTransform);
                        setStatusMessage({ text: 'Shared canvas loaded successfully!', type: 'success' });
                    } else {
                        throw new Error("Shared canvas not found.");
                    }
                }
            } catch (error) {
                console.error("Failed to load shared canvas from Firebase:", error);
                setStatusMessage({ text: 'Failed to load shared canvas.', type: 'error' });
            } finally {
                history.replaceState(null, '', window.location.pathname + window.location.search);
            }
        }
    };

    const loadCanvasState = async () => {
        try {
            const savedItemsData = await loadData<any[]>(ITEMS_STORAGE_KEY);
            const itemsToLoad = validateAndMigrateItems(savedItemsData, setStatusMessage);
            resetItemsHistory(itemsToLoad);

            const savedTransform = await loadData<Transform>(TRANSFORM_STORAGE_KEY);
            if (savedTransform) {
                setTransform(savedTransform);
            }
            const savedBackgroundColor = await loadData<string>(BACKGROUND_COLOR_STORAGE_KEY);
            if (savedBackgroundColor) {
                setBackgroundColor(savedBackgroundColor);
            }
        } catch (error) {
            console.error("Failed to load canvas items from IndexedDB:", error);
        } finally {
            setIsLoadedFromDB(true);
            await processSharedUrl();
        }
    };
    loadCanvasState();
  }, [resetItemsHistory]);

  // Auto-save every minute
  useEffect(() => {
    const intervalId = setInterval(async () => {
      if (!isLoadedFromDB || items.length === 0) {
        return;
      }
      
      try {
        await saveData(ITEMS_STORAGE_KEY, items);
        await saveData(TRANSFORM_STORAGE_KEY, transform);
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        autoSaveMessage.current = `Auto-saved at ${time}`;
        setAutoSaveOpacity(1);

        if (autoSaveMessageTimeoutRef.current) {
            clearTimeout(autoSaveMessageTimeoutRef.current);
        }

        autoSaveMessageTimeoutRef.current = window.setTimeout(() => {
            setAutoSaveOpacity(0);
        }, 3000);

      } catch (error) {
        console.error("Auto-save failed:", error);
        autoSaveMessage.current = 'Auto-save failed.';
        setAutoSaveOpacity(1);
      }
    }, 60000); // 60 seconds

    return () => {
        clearInterval(intervalId);
        if (autoSaveMessageTimeoutRef.current) {
            clearTimeout(autoSaveMessageTimeoutRef.current);
        }
    };
  }, [items, transform, isLoadedFromDB]);
  
  useEffect(() => {
    if (isLoadedFromDB) {
      saveData(BACKGROUND_COLOR_STORAGE_KEY, backgroundColor).catch(err => {
        console.error("Failed to save background color:", err);
      });
    }
  }, [backgroundColor, isLoadedFromDB]);

  const handleNewCanvas = useCallback(() => {
    if (window.confirm('Are you sure you want to create a new canvas? This will clear the current canvas and cannot be undone.')) {
      resetItemsHistory([]);
      setTransform({ scale: 1, x: 0, y: 0 });
      setSelectedItemIds([]);
      deleteData(ITEMS_STORAGE_KEY).catch(err => console.error("Failed to clear IndexedDB canvas items:", err));
      deleteData(TRANSFORM_STORAGE_KEY).catch(err => console.error("Failed to clear IndexedDB canvas transform:", err));
    }
  }, [resetItemsHistory]);

  const fetchSavesList = useCallback(async () => {
    const list = await loadData<SaveMetadata[]>(SAVES_LIST_KEY);
    setSavesList(list || []);
    return list || [];
  }, []);

  const handleOpenSaveModal = useCallback(() => {
    setSaveName('');
    setIsSaveModalOpen(true);
  }, []);
  
  const handleOpenLoadModal = useCallback(async () => {
    await fetchSavesList();
    setIsLoadModalOpen(true);
  }, [fetchSavesList]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (presentationState.item) {
          handleExitPresentation();
          return;
        }
        setIsSaveModalOpen(false);
        setIsLoadModalOpen(false);
        setIsShareModalOpen(false);
        setIsCalculatorOpen(false);
        setIsTimerOpen(false);
        setIsPresenterRaffleOpen(false);
        setIsTagPanelVisible(false);
        setIsChecklistVisible(false);
        setIsMobileMenuOpen(false);
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      // Spacebar for Hand tool (Temporary Toggle)
      if (e.code === 'Space') {
        e.preventDefault();
        if (!isSpacePressedRef.current) {
            isSpacePressedRef.current = true;
            previousToolRef.current = selectedTool;
            handleToolSelect('hand');
        }
        return;
      }

      const key = e.key.toLowerCase();
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;

      if (isCtrlOrMeta && key === 's') {
        e.preventDefault();
        if (!isProcessingCloud) handleOpenSaveModal();
        return;
      }
      if (isCtrlOrMeta && key === 'l') {
        e.preventDefault();
        if (!isProcessingCloud) handleOpenLoadModal();
        return;
      }
      if (isCtrlOrMeta && key === 'n') {
        e.preventDefault();
        if (items.length > 0) handleNewCanvas();
        return;
      }
      
      const toolMap: { [key: string]: Tool } = {
        's': 'select',
        'h': 'hand',
        'p': 'pen',
        'l': 'highlighter',
        'c': 'circle',
        'r': 'rectangle',
        't': 'tag',
        'e': 'eraser',
        'q': 'sticker',
      };

      if (toolMap[key]) {
        e.preventDefault();
        handleToolSelect(toolMap[key]);
      } else if (['1', '2', '3'].includes(key)) {
        e.preventDefault();
        let color = '';
        if (key === '1') color = '#000000'; // Black
        if (key === '2') color = '#FFFFFF'; // White
        if (key === '3') color = '#3B82F6'; // Blue
        
        if (color) {
          setToolOptions(prevOptions => ({
            ...prevOptions,
            strokeColor: color,
            fillColor: color + '33',
          }));
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
        if (e.code === 'Space') {
             if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return;
            }
            // e.preventDefault(); // Often unnecessary on keyup but safe
            if (isSpacePressedRef.current) {
                isSpacePressedRef.current = false;
                if (previousToolRef.current) {
                    handleToolSelect(previousToolRef.current);
                    previousToolRef.current = null;
                }
            }
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleToolSelect, presentationState.item, handleExitPresentation, items, isProcessingCloud, handleNewCanvas, handleOpenLoadModal, handleOpenSaveModal, selectedTool]);

  const handlePaste = useCallback(async (event: ClipboardEvent) => {
    const clipboardItems = event.clipboardData?.items;
    if (!clipboardItems) return;

    // Check if the paste is happening inside a text input to avoid overriding default behavior
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
    }

    for (const item of clipboardItems) {
        if (item.type.startsWith('image/')) {
            event.preventDefault();
            const file = item.getAsFile();
            if (!file) continue;

            try {
                const dataUrl = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });

                const { width, height } = await new Promise<{width: number, height: number}>((resolve) => {
                    const img = new Image();
                    img.onload = () => resolve({ width: img.width, height: img.height });
                    img.src = dataUrl;
                });

                // Calculate position to paste in the center of the current view
                const viewportCenterX = (window.innerWidth / 2 - transform.x) / transform.scale;
                const viewportCenterY = (window.innerHeight / 2 - transform.y) / transform.scale;

                const newImageItem: ImageItem = {
                    id: generateId(),
                    type: 'image',
                    width,
                    height,
                    dataUrl,
                    x: viewportCenterX - width / 2,
                    y: viewportCenterY - height / 2,
                    zIndex: 0, // Will be calculated below
                    visible: true,
                };
                
                setItems(currentItems => {
                    const maxZIndex = currentItems.length > 0 ? Math.max(...currentItems.map(i => i.zIndex)) : -1;
                    return [...currentItems, { ...newImageItem, zIndex: maxZIndex + 1 }];
                });
                
                setStatusMessage({ text: 'Image pasted successfully!', type: 'success' });

            } catch (error) {
                console.error("Error pasting image:", error);
                setStatusMessage({ text: 'Failed to paste image.', type: 'error' });
            }
            // Handle only the first image found
            break;
        }
    }
  }, [transform, setItems]);

  useEffect(() => {
    window.addEventListener('paste', handlePaste);
    return () => {
        window.removeEventListener('paste', handlePaste);
    };
  }, [handlePaste]);


  const handleFileChange = useCallback(async (files: File[]) => {
    if (!files || files.length === 0) return;

    setIsLoadingPdf(true);
    try {
      const allNewPagesByFile: Omit<ImageItem, 'id' | 'x' | 'y' | 'zIndex' | 'visible'>[][] = [];

      for (const file of files) {
        const pagesForThisFile: Omit<ImageItem, 'id' | 'x' | 'y' | 'zIndex' | 'visible'>[] = [];
        const loadingTask = pdfjsLib.getDocument(URL.createObjectURL(file));
        const pdf = await loadingTask.promise;
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          if (context) {
            await page.render({ canvasContext: context, viewport: viewport }).promise;
            // Use JPEG with 0.7 quality to drastically reduce size for Firestore storage
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            pagesForThisFile.push({
              type: 'image',
              width: viewport.width,
              height: viewport.height,
              dataUrl: dataUrl,
              isPdfPage: true,
            });
          }
        }
        if (pagesForThisFile.length > 0) {
            allNewPagesByFile.push(pagesForThisFile);
        }
      }


      setItems(currentItems => {
        const startX = 50;
        let currentY = 50;

        if (currentItems.length > 0) {
            let maxY = -Infinity;
            currentItems.forEach(item => {
                let itemBottom = item.y;
                if (item.type === 'image' || item.type === 'shape' || item.type === 'text' || item.type === 'tag' || item.type === 'sticker') {
                    itemBottom += (item as any).height || 0;
                } else if (item.type === 'path' && item.points.length > 0) {
                   itemBottom = Math.max(...item.points.map(p => p.y));
                }
                maxY = Math.max(maxY, itemBottom);
            });
            currentY = (maxY === -Infinity ? 50 : maxY) + 50; // Add 50px padding below existing content
        }

        const allNewItems: ImageItem[] = [];
        let rowMaxHeight = 0;

        allNewPagesByFile.forEach((pagesFromFile, fileIndex) => {
            let currentX = startX;
            
            if (fileIndex > 0) {
                currentY += rowMaxHeight + 50; // Add vertical padding for new file row
            }
            rowMaxHeight = 0;
            
            pagesFromFile.forEach(pageData => {
                const item: ImageItem = {
                    id: generateId(),
                    ...pageData,
                    x: currentX,
                    y: currentY,
                    zIndex: 0, // Placeholder
                    visible: true,
                };
                allNewItems.push(item);
                currentX += pageData.width + 20; // 20px padding between pages
                rowMaxHeight = Math.max(rowMaxHeight, pageData.height);
            });
        });

        const currentMaxZIndex = currentItems.length > 0 ? Math.max(...currentItems.map(i => i.zIndex)) : -1;
        const finalNewItems = allNewItems.map((item, index) => ({
            ...item,
            zIndex: currentMaxZIndex + 1 + index,
        }));
        return [...currentItems, ...finalNewItems];
      });

    } catch (error) {
      console.error("Error loading PDF(s):", error);
      alert("Failed to load one or more PDFs. Please check the console for details.");
    } finally {
      setIsLoadingPdf(false);
    }
  }, [setItems]);

  const handleSavePdf = async () => {
    if (items.length === 0) return;
    setIsSavingPdf(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 0));

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

      const visibleItems = items.filter(item => item.visible);
      if (visibleItems.length === 0) {
        alert("There are no visible items to save.");
        setIsSavingPdf(false);
        return;
      }

      visibleItems.forEach(item => {
        minX = Math.min(minX, item.x);
        minY = Math.min(minY, item.y);
        if (item.type === 'image' || item.type === 'shape' || item.type === 'text' || item.type === 'sticker') {
          maxX = Math.max(maxX, item.x + item.width);
          maxY = Math.max(maxY, item.y + item.height);
        } else if (item.type === 'path') {
           item.points.forEach(p => {
            maxX = Math.max(maxX, p.x);
            maxY = Math.max(maxY, p.y);
          });
        } else if (item.type === 'tag') {
          // Tags have a visual size, let's account for it
          const tagSize = 32;
          maxX = Math.max(maxX, item.x + tagSize / 2);
          maxY = Math.max(maxY, item.y + tagSize / 2);
        }
      });
      
      const padding = 20;
      minX -= padding;
      minY -= padding;
      const width = (maxX - minX) + padding * 2;
      const height = (maxY - minY) + padding * 2;
      
      const { jsPDF } = jspdf;
      const doc = new jsPDF({
        orientation: width > height ? 'l' : 'p',
        unit: 'px',
        format: [width, height],
      });
      
      // Pre-process stickers to convert SVG to PNG data URLs for jsPDF compatibility
      const stickerPngPromises = visibleItems
        .filter((item): item is StickerItem => item.type === 'sticker')
        .map(item => new Promise<{ id: string, pngDataUrl: string | null }>(resolve => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                // Use item dimensions for accurate sizing
                canvas.width = item.width * 2; // Render at 2x for better quality
                canvas.height = item.height * 2;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve({ id: item.id, pngDataUrl: canvas.toDataURL('image/png') });
                } else {
                    resolve({ id: item.id, pngDataUrl: null });
                }
            };
            img.onerror = () => resolve({ id: item.id, pngDataUrl: null });
            img.src = item.dataUrl;
        }));

      const stickerPngResults = await Promise.all(stickerPngPromises);
      const stickerPngMap = new Map(stickerPngResults.map(s => [s.id, s.pngDataUrl]));

      const sortedItems = [...visibleItems].sort((a,b) => a.zIndex - b.zIndex);

      for (const item of sortedItems) {
        const x = item.x - minX;
        const y = item.y - minY;
        
        switch (item.type) {
          case 'image':
            doc.addImage(item.dataUrl, 'PNG', x, y, item.width, item.height);
            break;
          case 'sticker':
            const pngDataUrl = stickerPngMap.get(item.id);
            if (pngDataUrl) {
                doc.addImage(pngDataUrl, 'PNG', x, y, item.width, item.height);
            }
            break;
          case 'tag':
            // Tags are not saved to the PDF output
            break;
          case 'shape':
            doc.setDrawColor(item.strokeColor);
            doc.setFillColor(item.fillColor.slice(0, 7)); // remove alpha for jspdf
            doc.setLineWidth(item.strokeWidth);
            const alpha = parseInt(item.fillColor.slice(7), 16) / 255;
            doc.setGState(new doc.GState({ opacity: alpha, 'stroke-opacity': 1.0 }));

            const shapeX = x, shapeY = y, shapeW = item.width, shapeH = item.height;

            switch (item.shape) {
                case 'rectangle':
                    doc.rect(shapeX, shapeY, shapeW, shapeH, 'FD');
                    break;
                case 'circle':
                    doc.ellipse(shapeX + shapeW / 2, shapeY + shapeH / 2, shapeW / 2, shapeH / 2, 'FD');
                    break;
                case 'triangle': {
                    const points = [
                        [shapeX + shapeW / 2, shapeY],
                        [shapeX + shapeW, shapeY + shapeH],
                        [shapeX, shapeY + shapeH]
                    ];
                    doc.lines(points, 0, 0, [1, 1], 'FD', true);
                    break;
                }
                case 'pentagon': {
                    const points = [];
                    const centerX = shapeX + shapeW / 2;
                    const centerY = shapeY + shapeH / 2;
                    const radiusX = shapeW / 2;
                    const radiusY = shapeH / 2;
                    const rotation = -Math.PI / 2; // Start from top point
                    for (let i = 0; i < 5; i++) {
                        points.push([
                            centerX + radiusX * Math.cos(rotation + i * 2 * Math.PI / 5),
                            centerY + radiusY * Math.sin(rotation + i * 2 * Math.PI / 5)
                        ]);
                    }
                    doc.lines(points, 0, 0, [1, 1], 'FD', true);
                    break;
                }
            }
            doc.setGState(new doc.GState({ opacity: 1.0 }));
            break;
          case 'path':
            doc.setDrawColor(item.strokeColor);
            doc.setLineWidth(item.strokeWidth);
            doc.setLineCap('round');
            doc.setLineJoin('round');
            
            if (item.isHighlighter) {
                doc.setGState(new doc.GState({opacity: 0.3}));
            }
            
            const lines = item.points.map(p => [p.x - minX, p.y - minY]);
            doc.lines(lines);

            if (item.isHighlighter) {
              doc.setGState(new doc.GState({opacity: 1.0}));
            }
            break;
          case 'text':
            let style = 'normal';
            if (item.isBold && item.isItalic) style = 'bolditalic';
            else if (item.isBold) style = 'bold';
            else if (item.isItalic) style = 'italic';
            
            doc.setFont('helvetica', style); // Using a standard font
            doc.setFontSize(item.fontSize);
            doc.setTextColor(item.color);
            
            const textLines = item.text.split('\n');
            doc.text(textLines, x, y, {
              baseline: 'top',
              lineHeightFactor: 1.2,
              maxWidth: item.width > 0 ? item.width + 5 : undefined,
            });
            break;
        }
      }
      doc.save('annotated_canvas.pdf');
    } catch (error) {
      console.error("Failed to save PDF:", error);
      alert("An error occurred while saving the PDF.");
    } finally {
      setIsSavingPdf(false);
    }
  };

  const handleClearCanvas = () => {
    if (window.confirm('Are you sure you want to clear the entire canvas? This action cannot be undone.')) {
      resetItemsHistory([]);
      setTransform({ scale: 1, x: 0, y: 0 });
      setSelectedItemIds([]);
      deleteData(ITEMS_STORAGE_KEY).catch(err => console.error("Failed to clear IndexedDB canvas items:", err));
      deleteData(TRANSFORM_STORAGE_KEY).catch(err => console.error("Failed to clear IndexedDB canvas transform:", err));
    }
  };

  const handleOpenShareModal = () => {
    setShareableLink('');
    setIsShareModalOpen(true);
  };

  const handleGenerateShareLink = async () => {
    setIsGeneratingLink(true);
    try {
        // Serialize and compress the data to fit into Firestore's 1MB limit
        // Using Pako to deflate the JSON string, then converting to Base64
        const jsonString = JSON.stringify({ items, transform });
        const compressedBase64 = compressData(jsonString);

        // Firestore Document Limit is 1MB. 
        // We use a safer threshold (e.g., ~800KB) to decide whether to chunk.
        const CHUNK_SIZE = 800000; // approx 800KB characters
        
        // Create a new document reference to get an ID
        const docRef = db.collection('sharedCanvases').doc();
        
        if (compressedBase64.length <= CHUNK_SIZE) {
            // Data is small enough to fit in a single document field
            await docRef.set({ 
                packedData: compressedBase64,
                version: 2,
                createdAt: new Date().toISOString()
            });
        } else {
            // Data is too large, split into chunks
            const chunks: string[] = [];
            for (let i = 0; i < compressedBase64.length; i += CHUNK_SIZE) {
                chunks.push(compressedBase64.substring(i, i + CHUNK_SIZE));
            }
            
            // 1. Write the main document first with metadata
            await docRef.set({
                version: 2,
                createdAt: new Date().toISOString(),
                totalChunks: chunks.length,
            });

            // 2. Write chunks in batches (Firestore batch limit is 500 ops, total size limit 10MB)
            // We batch 5 chunks at a time (approx 4MB) to stay well within 10MB limit per commit.
            const BATCH_SIZE = 5; 
            for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
                const batch = db.batch();
                const currentBatchChunks = chunks.slice(i, i + BATCH_SIZE);
                
                currentBatchChunks.forEach((chunkData, indexInBatch) => {
                    const globalIndex = i + indexInBatch;
                    const chunkRef = docRef.collection('chunks').doc(globalIndex.toString());
                    batch.set(chunkRef, { index: globalIndex, data: chunkData });
                });
                
                await batch.commit();
            }
        }
        
        // Use window.location.origin + pathname to avoid stacking hashes
        const baseUrl = window.location.origin + window.location.pathname;
        const url = `${baseUrl}#sharedCanvas=${docRef.id}`;
        
        setShareableLink(url);
    } catch (error) {
        console.error("Failed to generate share link with Firebase:", error);
        setShareableLink('ERROR: Could not generate share link. Check console for details.');
    } finally {
        setIsGeneratingLink(false);
    }
  };

  const handleSave = async () => {
    if (!saveName.trim()) return;
    
    setIsProcessingCloud('save-button');
    setStatusMessage(null);
    try {
      const currentList = await fetchSavesList();
      let saveId = generateId();
      let isOverwriting = false;

      const existingSave = currentList.find(s => s.name === saveName);
      if (existingSave) {
        if (!window.confirm(`A save with the name "${saveName}" already exists. Do you want to overwrite it?`)) {
            setIsProcessingCloud(null);
            return;
        }
        saveId = existingSave.id;
        isOverwriting = true;
      }
      
      const newSave: SaveMetadata = { id: saveId, name: saveName, lastModified: Date.now() };

      const newList = isOverwriting
        ? currentList.map(s => s.id === saveId ? newSave : s)
        : [...currentList, newSave];

      await saveData(`save-items-${saveId}`, items);
      await saveData(`save-transform-${saveId}`, transform);
      await saveData(SAVES_LIST_KEY, newList);

      setSavesList(newList);
      setStatusMessage({ text: 'Saved successfully!', type: 'success' });
      setIsSaveModalOpen(false);

    } catch (error) {
      console.error("Failed to save to cloud:", error);
      setStatusMessage({ text: 'Save failed.', type: 'error' });
    } finally {
      setIsProcessingCloud(null);
    }
  };

  const handleLoad = async (id: string) => {
    if (window.confirm('Are you sure you want to load this canvas? Any unsaved changes will be lost.')) {
        setIsProcessingCloud(id);
        setStatusMessage(null);
        try {
            const savedItemsData = await loadData<any[]>(`save-items-${id}`);
            const itemsToLoad = validateAndMigrateItems(savedItemsData, setStatusMessage);
            resetItemsHistory(itemsToLoad);

            const savedTransform = await loadData<Transform>(`save-transform-${id}`);
            if (savedTransform) {
                setTransform(savedTransform);
            } else {
                setTransform({ scale: 1, x: 0, y: 0 });
            }

            setStatusMessage({ text: 'Loaded successfully!', type: 'success' });
            setIsLoadModalOpen(false);
        } catch (error) {
            console.error("Failed to load from cloud:", error);
            setStatusMessage({ text: 'Load failed.', type: 'error' });
        } finally {
            setIsProcessingCloud(null);
        }
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
        setIsProcessingCloud(id);
        setStatusMessage(null);
        try {
            // First, delete the main canvas data
            await deleteData(`save-items-${id}`);
            await deleteData(`save-transform-${id}`);
            
            // Then, fetch the most recent list of saves to avoid stale state
            const currentList = await loadData<SaveMetadata[]>(SAVES_LIST_KEY) || [];
            const newList = currentList.filter(s => s.id !== id);
            await saveData(SAVES_LIST_KEY, newList);

            // Finally, update the UI state
            setSavesList(newList);
            setStatusMessage({ text: 'Deleted successfully.', type: 'success' });
        } catch (error) {
            console.error("Failed to delete from cloud:", error);
            setStatusMessage({ text: 'Delete failed.', type: 'error' });
        } finally {
            setIsProcessingCloud(null);
        }
    }
  };
  
  const handleEnterPresentation = useCallback((item: ImageItem) => {
    // Just set the state to trigger presentation mode.
    // The actual transform calculation will happen in a useEffect.
    setPresentationState({
      item,
      preTransform: transform,
      fitHeightTransform: null, // Nullify to indicate recalculation is needed
      fitWidthTransform: null,
      zoomMode: null,
    });
  }, [transform]);

  const handleTogglePresentationZoom = useCallback(() => {
    setPresentationState(prev => {
        if (!prev.item || !prev.zoomMode || !prev.fitHeightTransform || !prev.fitWidthTransform) return prev;
        
        const newZoomMode = prev.zoomMode === 'fitHeight' ? 'fitWidth' : 'fitHeight';
        const newTransform = newZoomMode === 'fitHeight' ? prev.fitHeightTransform : prev.fitWidthTransform;
        
        setTransform(newTransform);
        
        return { ...prev, zoomMode: newZoomMode };
    });
  }, []);

  const handlePresentNavigate = useCallback((direction: 'next' | 'prev') => {
    if (!presentationState.item) return;

    const pdfPages = items
      .filter((item): item is ImageItem => item.type === 'image' && !!item.isPdfPage)
      .sort((a, b) => a.x - b.x);

    const currentIndex = pdfPages.findIndex(p => p.id === presentationState.item?.id);
    if (currentIndex === -1) return;

    const nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

    if (nextIndex >= 0 && nextIndex < pdfPages.length) {
      handleEnterPresentation(pdfPages[nextIndex]);
    }
  }, [items, presentationState.item, handleEnterPresentation]);
  
    const handleTagNavigation = (tag: TagItem) => {
        const canvasWrapper = canvasWrapperRef.current;
        if (!canvasWrapper) return;

        const { clientWidth, clientHeight } = canvasWrapper;
        const newScale = 1; // Or any other desired zoom level

        const newX = (clientWidth / 2) - tag.x * newScale;
        const newY = (clientHeight / 2) - tag.y * newScale;

        setTransform({ scale: newScale, x: newX, y: newY });
        setIsTagPanelVisible(false); // Close list after navigating
    };

    const handleUpdateTagTitle = (id: string, newTitle: string) => {
        setItems(currentItems =>
            currentItems.map(item => {
                if (item.id === id && item.type === 'tag') {
                    return { ...item, title: newTitle };
                }
                return item;
            })
        );
    };

  const pdfPagesForNav = presentationState.item ? items
      .filter((item): item is ImageItem => item.type === 'image' && !!item.isPdfPage)
      .sort((a, b) => a.x - b.x) : [];
  
  const currentPdfIndex = presentationState.item ? pdfPagesForNav.findIndex(p => p.id === presentationState.item?.id) : -1;
  const hasPrevPdf = currentPdfIndex > 0;
  const hasNextPdf = currentPdfIndex !== -1 && currentPdfIndex < pdfPagesForNav.length - 1;
  
  const getCurrentFitTransform = useCallback(() => {
      if (!presentationState.item) return null;
      if (presentationState.zoomMode === 'fitHeight') return presentationState.fitHeightTransform;
      if (presentationState.zoomMode === 'fitWidth') return presentationState.fitWidthTransform;
      
      if (presentationState.fitHeightTransform && presentationState.fitWidthTransform) {
        return presentationState.fitHeightTransform.scale < presentationState.fitWidthTransform.scale
            ? presentationState.fitHeightTransform
            : presentationState.fitWidthTransform;
      }
      return null;
  }, [presentationState]);
  
  const currentFitTransform = getCurrentFitTransform();
  const isZoomedInPresentation = !!currentFitTransform && JSON.stringify(transform) !== JSON.stringify(currentFitTransform);

  const singleSelectedItem = selectedItemIds.length === 1 ? items.find(i => i.id === selectedItemIds[0]) : null;
  const canPresent = singleSelectedItem?.type === 'image' && !!singleSelectedItem.isPdfPage;

  const renderMobileMenu = () => {
    const MenuItem: React.FC<{icon: string, title: string, onClick: () => void, disabled?: boolean}> = ({icon, title, onClick, disabled}) => (
        <button
            onClick={() => { onClick(); setIsMobileMenuOpen(false); }}
            disabled={disabled}
            className="w-full flex items-center space-x-3 px-3 py-3 text-left text-gray-700 rounded-lg hover:bg-gray-100 disabled:text-gray-400 disabled:bg-white disabled:cursor-not-allowed transition-colors"
        >
            <Icon name={icon} className="w-5 h-5" />
            <span>{title}</span>
        </button>
    );

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={() => setIsMobileMenuOpen(false)}>
          <div
              className="absolute right-0 top-0 h-full w-72 max-w-[80vw] bg-white shadow-xl p-4 overflow-y-auto animate-slide-in-right"
              onClick={e => e.stopPropagation()}
          >
              <div className="flex justify-between items-center mb-4 pb-2 border-b">
                  <h2 className="text-lg font-bold">Menu</h2>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 -mr-2 rounded-full hover:bg-gray-100">
                      <Icon name="exit" />
                  </button>
              </div>
              <div className="flex flex-col space-y-1">
                  <MenuItem icon="undo" title="Undo" onClick={undo} disabled={!canUndo} />
                  <MenuItem icon="redo" title="Redo" onClick={redo} disabled={!canRedo} />
                  <div className="pt-1 pb-2"><div className="h-px bg-gray-200"></div></div>
                  <MenuItem icon="present" title="Present Page" onClick={() => handleEnterPresentation(singleSelectedItem as ImageItem)} disabled={!canPresent} />
                  <MenuItem icon="new-canvas" title="New Canvas" onClick={handleNewCanvas} disabled={items.length === 0} />
                  <MenuItem icon="trash" title="Clear Canvas" onClick={handleClearCanvas} disabled={items.length === 0} />
                  <MenuItem icon="checklist" title="Toggle Checklist" onClick={() => setIsChecklistVisible(prev => !prev)} />
                   <div className="pt-1 pb-2"><div className="h-px bg-gray-200"></div></div>
                  <MenuItem icon="cloud-upload" title="Save to Cloud" onClick={handleOpenSaveModal} disabled={!!isProcessingCloud} />
                  <MenuItem icon="cloud-download" title="Load from Cloud" onClick={handleOpenLoadModal} disabled={!!isProcessingCloud} />
                  <MenuItem icon="share" title="Share Canvas" onClick={handleOpenShareModal} disabled={items.length === 0} />
                  <MenuItem icon="save" title="Save as PDF" onClick={handleSavePdf} disabled={isSavingPdf || items.length === 0} />
                  <div className="pt-1 pb-2"><div className="h-px bg-gray-200"></div></div>
                  <MenuItem icon="raffle" title="Presenter Raffle" onClick={() => setIsPresenterRaffleOpen(prev => !prev)} />
                  <MenuItem icon="calculator" title="Calculator" onClick={() => setIsCalculatorOpen(prev => !prev)} />
                  <MenuItem icon="timer" title="Timer" onClick={() => setIsTimerOpen(prev => !prev)} />
                  <div className="pt-1 pb-2"><div className="h-px bg-gray-200"></div></div>
                  <div className="px-3 py-2">
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Background</h3>
                    <div className="flex items-center space-x-3">
                        {backgroundColors.map(({ name, color }) => (
                            <button
                                key={color}
                                title={name}
                                onClick={() => setBackgroundColor(color)}
                                className={`w-8 h-8 rounded-full border-2 border-white transition-transform transform hover:scale-110 ${backgroundColor === color ? 'ring-2 ring-blue-500 ring-offset-1' : 'ring-1 ring-gray-300'}`}
                                style={{ backgroundColor: color }}
                            />
                        ))}
                    </div>
                  </div>
              </div>
          </div>
      </div>
    );
  };

  return (
    <div className="w-screen h-screen flex flex-col font-sans overflow-hidden">
      {!presentationState.item && (
        <>
        {/* Desktop Header */}
        <header className="hidden md:grid grid-cols-3 items-center p-2 bg-white shadow-md z-20">
          {/* Left Controls */}
          <div className="flex items-center space-x-2 justify-start">
            <button onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" className="flex items-center space-x-2 px-3 py-2 text-sm bg-white text-gray-700 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors">
                <Icon name="undo" className="w-5 h-5"/>
            </button>
            <button onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" className="flex items-center space-x-2 px-3 py-2 text-sm bg-white text-gray-700 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors">
                <Icon name="redo" className="w-5 h-5"/>
            </button>
            <button onClick={() => handleEnterPresentation(singleSelectedItem as ImageItem)} disabled={!canPresent} title="Present Page" className="flex items-center space-x-2 px-3 py-2 text-sm bg-white text-gray-700 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors">
                <Icon name="present" className="w-5 h-5"/>
            </button>
            <button onClick={handleNewCanvas} disabled={items.length === 0} title="New Canvas (Ctrl+N)" className="flex items-center space-x-2 px-3 py-2 text-sm bg-white text-gray-700 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors">
                <Icon name="new-canvas" className="w-5 h-5"/>
            </button>
            <div className="relative flex items-center">
              <button onClick={() => setIsChecklistVisible(prev => !prev)} title="Checklist" className="flex items-center space-x-2 px-3 py-2 text-sm bg-white text-gray-700 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 transition-colors">
                  <Icon name="checklist" className="w-5 h-5"/>
              </button>
              <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 text-sm text-gray-500 transition-opacity duration-500 whitespace-nowrap pointer-events-none" style={{ opacity: autoSaveOpacity }}>
                {autoSaveMessage.current}
              </div>
            </div>
          </div>
          {/* Centered Title */}
          <div className="flex items-center space-x-2 justify-center">
            <h1 className="text-xl font-bold text-gray-800">PDF 칠판</h1>
            <div>
              <div
                  className="text-xs text-gray-500 hover:text-gray-800 cursor-pointer transition-colors"
                  title="kang@tcreator.kr"
                  onClick={() => {
                      navigator.clipboard.writeText('kang@tcreator.kr');
                      setStatusMessage({ text: 'Email copied to clipboard!', type: 'success' });
                  }}
              >
                  by @teacher.kang
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center space-x-2 justify-end">
            {statusMessage && (
              <div className={`hidden lg:block text-sm px-3 py-1 rounded-md transition-opacity duration-300 ${statusMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {statusMessage.text}
              </div>
            )}
            <button onClick={() => setIsPresenterRaffleOpen(prev => !prev)} title="Presenter Raffle" className={`p-2 rounded-lg shadow-md transition-colors ${isPresenterRaffleOpen ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
                <Icon name="raffle" />
            </button>
            <button onClick={() => setIsCalculatorOpen(prev => !prev)} title="Calculator" className={`p-2 rounded-lg shadow-md transition-colors ${isCalculatorOpen ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
                <Icon name="calculator" />
            </button>
             <button onClick={() => setIsTimerOpen(prev => !prev)} title="Timer" className={`p-2 rounded-lg shadow-md transition-colors ${isTimerOpen ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
                <Icon name="timer" />
            </button>
            <button onClick={handleClearCanvas} title="Clear Canvas" disabled={items.length === 0} className="p-2 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
              <Icon name="trash" />
            </button>
            <div className="w-px h-6 bg-gray-300"></div>
            <button onClick={handleOpenSaveModal} disabled={!!isProcessingCloud} className="p-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed transition-colors" title="Save to Cloud (Ctrl+S)">
                <Icon name="cloud-upload" />
            </button>
            <button onClick={handleOpenLoadModal} disabled={!!isProcessingCloud} className="p-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors" title="Load from Cloud (Ctrl+L)">
                <Icon name="cloud-download" />
            </button>
            <button onClick={handleOpenShareModal} disabled={items.length === 0} className="p-2 bg-purple-600 text-white rounded-lg shadow-md hover:bg-purple-700 disabled:bg-purple-300 disabled:cursor-not-allowed transition-colors" title="Share Canvas">
                <Icon name="share" />
            </button>
            <div className="w-px h-6 bg-gray-300"></div>
            <button onClick={handleSavePdf} disabled={isSavingPdf || items.length === 0} title="Save as PDF" className={`flex items-center justify-center ${isSavingPdf ? 'px-4 py-2' : 'p-2'} bg-gray-600 text-white rounded-lg shadow-md hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors`}>
              {isSavingPdf ? (
                <><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><span>Saving...</span></>
              ) : ( <Icon name="save" /> )}
            </button>
            <FileUploadButton onFileChange={handleFileChange} isLoading={isLoadingPdf} title="Upload PDF(s)" />
          </div>
        </header>

        {/* Mobile Header */}
        <header className="flex md:hidden items-center justify-between p-2 bg-white shadow-md z-20">
            <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold text-gray-800">PDF 칠판</h1>
            </div>
            <div className="flex items-center space-x-2">
                <FileUploadButton onFileChange={handleFileChange} isLoading={isLoadingPdf} title="Upload PDF(s)" />
                <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-gray-700 rounded-lg hover:bg-gray-100">
                    <Icon name="menu" />
                </button>
            </div>
        </header>

        {isMobileMenuOpen && renderMobileMenu()}
        </>
      )}
      <div className="relative flex-grow overflow-hidden" ref={canvasWrapperRef}>
          {!presentationState.item ? (
            <>
            <Toolbar
              selectedTool={selectedTool}
              setSelectedTool={handleToolSelect}
              toolOptions={toolOptions}
              setToolOptions={setToolOptions}
            />
            {isTagPanelVisible && tagItems.length > 0 && (
                <TagPanel
                    tags={tagItems}
                    onNavigate={handleTagNavigation}
                    onUpdateTitle={handleUpdateTagTitle}
                    onClose={() => setIsTagPanelVisible(false)}
                />
            )}
            {isChecklistVisible && <Checklist onClose={() => setIsChecklistVisible(false)} />}
            </>
          ) : (
            <>
              <PresentationToolbar
                selectedTool={selectedTool}
                setSelectedTool={handleToolSelect}
                toolOptions={toolOptions}
                setToolOptions={setToolOptions}
                onExit={handleExitPresentation}
                onToggleZoom={handleTogglePresentationZoom}
                zoomMode={presentationState.zoomMode}
              />
               <button
                  onClick={() => handlePresentNavigate('prev')}
                  disabled={!hasPrevPdf}
                  className="fixed left-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-black bg-opacity-30 text-white rounded-full hover:bg-opacity-50 disabled:opacity-20 disabled:cursor-not-allowed transition-opacity"
                  title="Previous Page"
               >
                  <Icon name="arrow-left-circle" className="w-8 h-8"/>
               </button>
               <button
                  onClick={() => handlePresentNavigate('next')}
                  disabled={!hasNextPdf}
                  className="fixed right-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-black bg-opacity-30 text-white rounded-full hover:bg-opacity-50 disabled:opacity-20 disabled:cursor-not-allowed transition-opacity"
                  title="Next Page"
               >
                  <Icon name="arrow-right-circle" className="w-8 h-8"/>
               </button>
               {isZoomedInPresentation && (
                   <button
                        onClick={() => setTransform(currentFitTransform!)}
                        className="fixed top-4 right-4 z-30 p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100 text-gray-700 transition-transform transform hover:scale-105"
                        title="Fit to Screen"
                   >
                       <Icon name="fit-to-screen" className="w-6 h-6"/>
                   </button>
               )}
            </>
          )}
          <Canvas
            items={items}
            setItems={setItems}
            selectedTool={selectedTool}
            toolOptions={toolOptions}
            transform={transform}
            setTransform={setTransform}
            selectedItemIds={selectedItemIds}
            setSelectedItemIds={setSelectedItemIds}
            undo={undo}
            redo={redo}
            backgroundColor={backgroundColor}
            setBackgroundColor={setBackgroundColor}
            backgroundColors={backgroundColors}
            onEnterPresentation={handleEnterPresentation}
            isPresentationMode={!!presentationState.item}
            presentationFitTransform={currentFitTransform}
          />
      </div>

      {/* Save Modal */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Save Canvas</h3>
                <div>
                    <label htmlFor="save-name" className="block text-sm font-medium text-gray-700">File Name</label>
                    <div className="mt-1">
                        <input
                            type="text"
                            id="save-name"
                            value={saveName}
                            onChange={(e) => setSaveName(e.target.value)}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="My Awesome Canvas"
                            autoFocus
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button type="button" onClick={() => setIsSaveModalOpen(false)} className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={!saveName.trim() || isProcessingCloud === 'save-button'}
                        className="inline-flex justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
                    >
                        {isProcessingCloud === 'save-button' && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                        Save
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Load Modal */}
      {isLoadModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">Load Canvas</h3>
                    <button onClick={() => setIsLoadModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <span className="sr-only">Close</span>
                        <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="flex-grow overflow-y-auto pr-2">
                    {savesList.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No saved canvases found.</p>
                    ) : (
                        <ul className="divide-y divide-gray-200">
                            {[...savesList].sort((a,b) => b.lastModified - a.lastModified).map(save => (
                                <li key={save.id} className="py-3 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">{save.name}</p>
                                        <p className="text-sm text-gray-500">
                                            Last saved: {new Date(save.lastModified).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => handleLoad(save.id)}
                                            disabled={!!isProcessingCloud}
                                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300"
                                        >
                                            {isProcessingCloud === save.id && <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                                            Load
                                        </button>
                                        <button
                                            onClick={() => handleDelete(save.id, save.name)}
                                            disabled={!!isProcessingCloud}
                                            className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-200"
                                        >
                                          {isProcessingCloud === save.id ? '...' : <Icon name="trash" />}
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Share Modal */}
      {isShareModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">Share Canvas</h3>
                     <button onClick={() => setIsShareModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <span className="sr-only">Close</span>
                        <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div>
                    {isGeneratingLink ? (
                        <div className="flex items-center justify-center p-4">
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <span>Generating link...</span>
                        </div>
                    ) : shareableLink ? (
                        <div>
                            <label htmlFor="share-url" className="block text-sm font-medium text-gray-700">Your unique share link:</label>
                            <div className="mt-1 flex rounded-md shadow-sm">
                                <input
                                    type="text"
                                    id="share-url"
                                    value={shareableLink}
                                    readOnly
                                    className="block w-full flex-1 rounded-none rounded-l-md border-gray-300 px-3 py-2 bg-gray-50 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    onFocus={(e) => e.target.select()}
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        navigator.clipboard.writeText(shareableLink);
                                        setStatusMessage({ text: 'Link copied to clipboard!', type: 'success' });
                                    }}
                                    className="relative -ml-px inline-flex items-center space-x-2 rounded-r-md border border-gray-300 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                >
                                    <Icon name="copy" className="h-5 w-5 text-gray-400" />
                                    <span>Copy</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-sm text-gray-600 mb-4">Click the button below to generate a unique link to share this canvas. Anyone with the link will be able to view and load it.</p>
                            <button
                                type="button"
                                onClick={handleGenerateShareLink}
                                className="inline-flex items-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                            >
                                Generate Share Link
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
      
      {/* Conditional rendering for tools */}
      {isCalculatorOpen && <Calculator onClose={() => setIsCalculatorOpen(false)} />}
      {isTimerOpen && <Timer onClose={() => setIsTimerOpen(false)} />}
      {isPresenterRaffleOpen && <PresenterRaffle onClose={() => setIsPresenterRaffleOpen(false)} />}
    </div>
  );
};

export default App;
