
import React from 'react';
import { Tool, ToolOptions } from '../types';
import { Icon } from './Icon';

interface ToolbarProps {
  selectedTool: Tool;
  setSelectedTool: (tool: Tool) => void;
  toolOptions: ToolOptions;
  setToolOptions: (options: ToolOptions) => void;
}

const colors = ['#000000', '#EF4444', '#3B82F6', '#22C55E', '#FBBF24', '#A855F7'];
const fontSizes = [16, 24, 36, 48];

export const Toolbar: React.FC<ToolbarProps> = ({
  selectedTool,
  setSelectedTool,
  toolOptions,
  setToolOptions,
}) => {
  const handleColorChange = (color: string) => {
    setToolOptions({ ...toolOptions, strokeColor: color, fillColor: color + '33' });
  };
  
  const handleStrokeWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setToolOptions({ ...toolOptions, strokeWidth: parseInt(e.target.value, 10) });
  };
  
  const handleFontSizeChange = (size: number) => {
     setToolOptions({ ...toolOptions, fontSize: size });
  }

  const toggleBold = () => {
    setToolOptions({ ...toolOptions, isBold: !toolOptions.isBold });
  }

  const toggleItalic = () => {
    setToolOptions({ ...toolOptions, isItalic: !toolOptions.isItalic });
  }

  const isDrawingTool = selectedTool === 'pen' || selectedTool === 'highlighter' || selectedTool === 'rectangle';
  const isTextTool = selectedTool === 'text';

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white rounded-lg shadow-xl p-2 flex items-center space-x-2 z-10 border border-gray-200">
      <ToolButton
        icon="select"
        label="Select & Move"
        isActive={selectedTool === 'select'}
        onClick={() => setSelectedTool('select')}
      />
      <ToolButton
        icon="hand"
        label="Pan (H)"
        isActive={selectedTool === 'hand'}
        onClick={() => setSelectedTool('hand')}
      />
      <div className="w-px h-8 bg-gray-200"></div>
      <ToolButton
        icon="pen"
        label="Pen"
        isActive={selectedTool === 'pen'}
        onClick={() => setSelectedTool('pen')}
      />
      <ToolButton
        icon="highlighter"
        label="Highlighter"
        isActive={selectedTool === 'highlighter'}
        onClick={() => setSelectedTool('highlighter')}
      />
       <ToolButton
        icon="text"
        label="Text"
        isActive={selectedTool === 'text'}
        onClick={() => setSelectedTool('text')}
      />
      <ToolButton
        icon="rectangle"
        label="Rectangle"
        isActive={selectedTool === 'rectangle'}
        onClick={() => setSelectedTool('rectangle')}
      />
      <ToolButton
        icon="eraser"
        label="Eraser"
        isActive={selectedTool === 'eraser'}
        onClick={() => setSelectedTool('eraser')}
      />
      
      {(isDrawingTool || isTextTool) && (
          <div className="w-px h-8 bg-gray-200 mx-2"></div>
      )}

      {isDrawingTool && (
        <>
          <div className="flex items-center space-x-2">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => handleColorChange(color)}
                className={`w-6 h-6 rounded-full transition-transform transform hover:scale-110 ${toolOptions.strokeColor === color ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                style={{ backgroundColor: color }}
                title={`Color: ${color}`}
              />
            ))}
          </div>
          <div className="w-px h-8 bg-gray-200 mx-2"></div>
          <div className="flex items-center space-x-2">
            <label htmlFor="stroke-width" className="text-sm font-medium text-gray-600">Size:</label>
            <input
              id="stroke-width"
              type="range"
              min="2"
              max={selectedTool === 'highlighter' ? '40' : '20'}
              value={toolOptions.strokeWidth}
              onChange={handleStrokeWidthChange}
              className="w-24 cursor-pointer"
            />
          </div>
        </>
      )}

      {isTextTool && (
        <>
           <div className="flex items-center space-x-2">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => handleColorChange(color)}
                className={`w-6 h-6 rounded-full transition-transform transform hover:scale-110 ${toolOptions.strokeColor === color ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                style={{ backgroundColor: color }}
                title={`Color: ${color}`}
              />
            ))}
          </div>
          <div className="w-px h-8 bg-gray-200 mx-2"></div>
           <div className="flex items-center space-x-1 bg-gray-100 rounded-md p-1">
             {fontSizes.map(size => (
                <button key={size} onClick={() => handleFontSizeChange(size)} className={`px-2 py-1 text-sm rounded ${toolOptions.fontSize === size ? 'bg-white text-blue-600 shadow-sm' : 'hover:bg-gray-200'}`}>
                    {size}
                </button>
             ))}
           </div>
           <div className="w-px h-8 bg-gray-200 mx-2"></div>
           <div className="flex items-center space-x-1">
              <button onClick={toggleBold} className={`p-2 rounded-md ${toolOptions.isBold ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`} title="Bold">
                <Icon name="bold" className="w-5 h-5"/>
              </button>
              <button onClick={toggleItalic} className={`p-2 rounded-md ${toolOptions.isItalic ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`} title="Italic">
                <Icon name="italic" className="w-5 h-5"/>
              </button>
           </div>
        </>
      )}

    </div>
  );
};

interface ToolButtonProps {
  icon: string;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    title={label}
    className={`p-2 rounded-md transition-colors ${isActive ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-600'}`}
  >
    <Icon name={icon} />
  </button>
);
