import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { FileUploadButton } from './components/FileUploadButton';
import { CanvasItem, Tool, ToolOptions, Transform, SaveMetadata, ImageItem } from './types';
import { Icon } from './components/Icon';
import { saveData, loadData, deleteData } from './lib/db';

declare const pdfjsLib: any;
declare const jspdf: any;

const ITEMS_STORAGE_KEY = 'pdf-canvas-items';
const TRANSFORM_STORAGE_KEY = 'pdf-canvas-transform';
const SAVES_LIST_KEY = 'pdf-canvas-saves-list';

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

  const [transform, setTransform] = useState<Transform>(() => {
    try {
      const savedTransform = localStorage.getItem(TRANSFORM_STORAGE_KEY);
      return savedTransform ? JSON.parse(savedTransform) : { scale: 1, x: 0, y: 0 };
    } catch (error) {
      console.error("Failed to load canvas transform from localStorage:", error);
      return { scale: 1, x: 0, y: 0 };
    }
  });

  const [selectedTool, setSelectedTool] = useState<Tool>('select');
  const [toolOptions, setToolOptions] = useState<ToolOptions>({
    strokeColor: '#000000',
    strokeWidth: 4,
    fillColor: '#00000033',
    fontSize: 24,
    isBold: false,
    isItalic: false,
  });
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);
  const [isSavingPdf, setIsSavingPdf] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  
  // Cloud save/load state
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [savesList, setSavesList] = useState<SaveMetadata[]>([]);
  const [saveName, setSaveName] = useState('');
  const [isProcessingCloud, setIsProcessingCloud] = useState<string | null>(null); // Stores ID of item being processed

  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [statusMessage]);

  useEffect(() => {
    const loadCanvasState = async () => {
        try {
            const savedItems = await loadData<CanvasItem[]>(ITEMS_STORAGE_KEY);
            if (savedItems) {
                const parsed = savedItems.map((item: any, index: number) => ({
                    ...item,
                    zIndex: item.zIndex ?? index,
                    visible: item.visible ?? true,
                }));
                resetItemsHistory(parsed);
            }
        } catch (error) {
            console.error("Failed to load canvas items from IndexedDB:", error);
        } finally {
            setIsLoadedFromDB(true);
        }
    };
    loadCanvasState();
  }, [resetItemsHistory]);

  useEffect(() => {
    if (!isLoadedFromDB) {
        return; // Don't save until initial load is complete
    }
    
    saveData(ITEMS_STORAGE_KEY, items).catch(error => {
        console.error("Failed to save items to IndexedDB:", error);
        alert("Could not save canvas state. Your browser's storage may be full or there was an error with the database.");
    });
  }, [items, isLoadedFromDB]);

  useEffect(() => {
    localStorage.setItem(TRANSFORM_STORAGE_KEY, JSON.stringify(transform));
  }, [transform]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSaveModalOpen(false);
        setIsLoadModalOpen(false);
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setSelectedTool('hand');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);


  const handleFileChange = useCallback(async (file: File) => {
    if (!file) return;

    setIsLoadingPdf(true);
    try {
      const loadingTask = pdfjsLib.getDocument(URL.createObjectURL(file));
      const pdf = await loadingTask.promise;
      // Store page data without position
      const newPdfPagesData: Omit<ImageItem, 'id' | 'x' | 'y' | 'zIndex' | 'visible'>[] = [];
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          await page.render({ canvasContext: context, viewport: viewport }).promise;
          const dataUrl = canvas.toDataURL();
          newPdfPagesData.push({
            type: 'image',
            width: viewport.width,
            height: viewport.height,
            dataUrl: dataUrl,
          });
        }
      }

      setItems(currentItems => {
        let startX = 50;
        if (currentItems.length > 0) {
            let maxX = -Infinity;
            currentItems.forEach(item => {
                if (item.type === 'image' || item.type === 'rectangle' || item.type === 'text') {
                    maxX = Math.max(maxX, item.x + item.width);
                } else if (item.type === 'path') {
                   if (item.points.length > 0) {
                       const pathMaxX = Math.max(...item.points.map(p => p.x));
                       maxX = Math.max(maxX, pathMaxX);
                   }
                }
            });
            // if maxX is still -Infinity (e.g. only empty path items exist), default to 0
            startX = (maxX === -Infinity ? 0 : maxX) + 50; // Add 50px padding
        }

        let currentX = startX;
        const newPdfPages: CanvasItem[] = newPdfPagesData.map(pageData => {
            const item: ImageItem = {
                id: uuidv4(),
                ...pageData,
                x: currentX,
                y: 50,
                zIndex: 0, // Placeholder
                visible: true,
            };
            currentX += pageData.width + 20; // 20px padding between pages of the same PDF
            return item;
        });

        const currentMaxZIndex = currentItems.length > 0 ? Math.max(...currentItems.map(i => i.zIndex)) : -1;
        const finalNewItems = newPdfPages.map((item, index) => ({
            ...item,
            zIndex: currentMaxZIndex + 1 + index,
        }));
        return [...currentItems, ...finalNewItems];
      });

    } catch (error) {
      console.error("Error loading PDF:", error);
      alert("Failed to load PDF. Please check the console for details.");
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
        if (item.type === 'image' || item.type === 'rectangle' || item.type === 'text') {
          maxX = Math.max(maxX, item.x + item.width);
          maxY = Math.max(maxY, item.y + item.height);
        } else if (item.type === 'path') {
           item.points.forEach(p => {
            maxX = Math.max(maxX, p.x);
            maxY = Math.max(maxY, p.y);
          });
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
      
      const sortedItems = [...visibleItems].sort((a,b) => a.zIndex - b.zIndex);

      for (const item of sortedItems) {
        const x = item.x - minX;
        const y = item.y - minY;
        
        switch (item.type) {
          case 'image':
            doc.addImage(item.dataUrl, 'PNG', x, y, item.width, item.height);
            break;
          case 'rectangle':
            doc.setDrawColor(item.strokeColor);
            doc.setFillColor(item.fillColor.slice(0, 7));
            doc.setLineWidth(item.strokeWidth);
            const alpha = parseInt(item.fillColor.slice(7), 16) / 255;
            doc.setGState(new doc.GState({opacity: alpha, 'stroke-opacity': 1.0}));
            doc.rect(x, y, item.width, item.height, 'FD');
            doc.setGState(new doc.GState({opacity: 1.0}));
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
      setSelectedItemId(null);
      deleteData(ITEMS_STORAGE_KEY).catch(err => console.error("Failed to clear IndexedDB canvas items:", err));
      localStorage.removeItem(TRANSFORM_STORAGE_KEY);
    }
  };

  const fetchSavesList = async () => {
    const list = await loadData<SaveMetadata[]>(SAVES_LIST_KEY);
    setSavesList(list || []);
    return list || [];
  };

  const handleOpenSaveModal = () => {
    setSaveName('');
    setIsSaveModalOpen(true);
  };

  const handleOpenLoadModal = async () => {
    await fetchSavesList();
    setIsLoadModalOpen(true);
  };

  const handleSave = async () => {
    if (!saveName.trim()) return;
    
    setIsProcessingCloud('save-button');
    setStatusMessage(null);
    try {
      const currentList = await fetchSavesList();
      let saveId = uuidv4();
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
            const savedItems = await loadData<CanvasItem[]>(`save-items-${id}`);
            const savedTransform = await loadData<Transform>(`save-transform-${id}`);
            
            if (savedItems) {
                resetItemsHistory(savedItems);
            } else {
                resetItemsHistory([]);
            }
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


  return (
    <div className="w-screen h-screen flex flex-col font-sans overflow-hidden">
      <header className="flex items-center justify-between p-2 bg-white shadow-md z-20">
        <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-gray-800">PDF Canvas Annotator</h1>
            <div className="w-px h-6 bg-gray-300"></div>
             <button
                onClick={undo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                className="flex items-center space-x-2 px-3 py-2 text-sm bg-white text-gray-700 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
             >
                <Icon name="undo" className="w-5 h-5"/>
             </button>
             <button
                onClick={redo}
                disabled={!canRedo}
                title="Redo (Ctrl+Y)"
                className="flex items-center space-x-2 px-3 py-2 text-sm bg-white text-gray-700 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
             >
                <Icon name="redo" className="w-5 h-5"/>
             </button>
        </div>
        <div className="flex items-center space-x-2">
            {statusMessage && (
              <div className={`text-sm px-3 py-1 rounded-md transition-opacity duration-300 ${statusMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {statusMessage.text}
              </div>
            )}
           <button
            onClick={handleClearCanvas}
            title="Clear Canvas"
            disabled={items.length === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Icon name="trash" />
            <span>Clear</span>
          </button>
          <div className="w-px h-6 bg-gray-300"></div>
            <button
                onClick={handleOpenSaveModal}
                disabled={!!isProcessingCloud}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed transition-colors"
                title="Save to Cloud"
            >
                <Icon name="cloud-upload" />
                <span>Save</span>
            </button>
            <button
                onClick={handleOpenLoadModal}
                disabled={!!isProcessingCloud}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
                title="Load from Cloud"
            >
                <Icon name="cloud-download" />
                <span>Load</span>
            </button>
          <div className="w-px h-6 bg-gray-300"></div>
          <button
            onClick={handleSavePdf}
            disabled={isSavingPdf || items.length === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg shadow-md hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isSavingPdf ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Icon name="save" />
                <span>Save PDF</span>
              </>
            )}
          </button>
          <FileUploadButton onFileChange={handleFileChange} isLoading={isLoadingPdf} />
        </div>
      </header>
      <div className="relative flex-grow overflow-hidden">
          <Toolbar
            selectedTool={selectedTool}
            setSelectedTool={setSelectedTool}
            toolOptions={toolOptions}
            setToolOptions={setToolOptions}
          />
          <Canvas
            items={items}
            setItems={setItems}
            selectedTool={selectedTool}
            toolOptions={toolOptions}
            transform={transform}
            setTransform={setTransform}
            selectedItemId={selectedItemId}
            setSelectedItemId={setSelectedItemId}
            undo={undo}
            redo={redo}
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
                                          {isProcessingCloud === save.id ? '...' : <Icon name="trash" className="h-4 w-4"/>}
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

    </div>
  );
};

export default App;