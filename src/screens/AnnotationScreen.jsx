import { useRef, useState, useEffect, useCallback } from 'react';
import { Stage, Layer, Image as KonvaImage, Line, Ellipse, Rect, Text } from 'react-konva';
import { Pencil, Circle, Highlighter, Type, Undo2, Trash2, Check } from 'lucide-react';
import { useIssueStore } from '../stores/issueStore';

const COLORS = [
  { name: 'Red', value: '#EF4444' },
  { name: 'Blue', value: '#1A56DB' },
  { name: 'Yellow', value: '#FBBF24' },
  { name: 'Green', value: '#10B981' },
  { name: 'White', value: '#FFFFFF' },
];

const STROKE_WIDTH = 3;

function useImage(src) {
  const [image, setImage] = useState(null);
  useEffect(() => {
    if (!src) return;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setImage(img);
    img.src = src;
  }, [src]);
  return image;
}

export function AnnotationScreen({ onDone, onCancel }) {
  const capturedImage = useIssueStore((s) => s.capturedImage);
  const setAnnotationData = useIssueStore((s) => s.setAnnotationData);
  const stageRef = useRef(null);
  const bgImage = useImage(capturedImage);

  const [tool, setTool] = useState('draw');
  const [color, setColor] = useState(COLORS[0].value);
  const [elements, setElements] = useState([]);
  const [currentElement, setCurrentElement] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [stageSize, setStageSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [textInput, setTextInput] = useState(null); // { x, y }
  const [textValue, setTextValue] = useState('');

  useEffect(() => {
    const update = () => setStageSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const getPos = (e) => {
    const stage = stageRef.current;
    if (!stage) return { x: 0, y: 0 };
    const pos = stage.getPointerPosition();
    return pos || { x: 0, y: 0 };
  };

  const handleMouseDown = useCallback((e) => {
    if (tool === 'text') {
      const pos = getPos(e);
      setTextInput(pos);
      setTextValue('');
      return;
    }
    setIsDrawing(true);
    const pos = getPos(e);
    const id = Date.now();

    if (tool === 'draw') {
      setCurrentElement({ id, type: 'line', points: [pos.x, pos.y], color, strokeWidth: STROKE_WIDTH });
    } else if (tool === 'circle') {
      setCurrentElement({ id, type: 'ellipse', x: pos.x, y: pos.y, rx: 0, ry: 0, color });
    } else if (tool === 'highlight') {
      setCurrentElement({ id, type: 'rect', x: pos.x, y: pos.y, width: 0, height: 0, color });
    }
  }, [tool, color]);

  const handleMouseMove = useCallback((e) => {
    if (!isDrawing || !currentElement) return;
    const pos = getPos(e);

    if (currentElement.type === 'line') {
      setCurrentElement((el) => ({ ...el, points: [...el.points, pos.x, pos.y] }));
    } else if (currentElement.type === 'ellipse') {
      const rx = Math.abs(pos.x - currentElement.x);
      const ry = Math.abs(pos.y - currentElement.y);
      setCurrentElement((el) => ({ ...el, rx, ry }));
    } else if (currentElement.type === 'rect') {
      const width = pos.x - currentElement.x;
      const height = pos.y - currentElement.y;
      setCurrentElement((el) => ({ ...el, width, height }));
    }
  }, [isDrawing, currentElement]);

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || !currentElement) return;
    setElements((els) => [...els, currentElement]);
    setCurrentElement(null);
    setIsDrawing(false);
  }, [isDrawing, currentElement]);

  const handleTextSubmit = () => {
    if (!textInput || !textValue.trim()) { setTextInput(null); return; }
    const id = Date.now();
    setElements((els) => [...els, { id, type: 'text', x: textInput.x, y: textInput.y, text: textValue, color }]);
    setTextInput(null);
    setTextValue('');
  };

  const handleUndo = () => setElements((els) => els.slice(0, -1));
  const handleClear = () => setElements([]);

  const handleDone = async () => {
    const stage = stageRef.current;
    if (!stage) { onDone(); return; }

    // Export flattened image
    const dataUrl = stage.toDataURL({ pixelRatio: 1, mimeType: 'image/jpeg', quality: 0.85 });
    const annotationJSON = JSON.stringify(elements);
    setAnnotationData(annotationJSON, dataUrl);
    onDone(dataUrl, annotationJSON);
  };

  // Render element to Konva
  const renderElement = (el) => {
    if (el.type === 'line') {
      return (
        <Line key={el.id} points={el.points} stroke={el.color} strokeWidth={el.strokeWidth || STROKE_WIDTH}
          lineCap="round" lineJoin="round" tension={0.5} />
      );
    }
    if (el.type === 'ellipse') {
      return (
        <Ellipse key={el.id} x={el.x} y={el.y} radiusX={el.rx} radiusY={el.ry}
          stroke={el.color} strokeWidth={STROKE_WIDTH} fill="transparent" />
      );
    }
    if (el.type === 'rect') {
      return (
        <Rect key={el.id} x={el.x} y={el.y} width={el.width} height={el.height}
          fill={el.color} opacity={0.3} />
      );
    }
    if (el.type === 'text') {
      return (
        <Text key={el.id} x={el.x} y={el.y} text={el.text} fill={el.color}
          fontSize={18} fontFamily="DM Sans, sans-serif" fontStyle="bold"
          shadowColor="rgba(0,0,0,0.4)" shadowOffsetX={1} shadowOffsetY={1} shadowBlur={2} />
      );
    }
    return null;
  };

  // Compute image fit dimensions
  const imgW = bgImage?.naturalWidth || stageSize.width;
  const imgH = bgImage?.naturalHeight || stageSize.height;
  const scaleW = stageSize.width / imgW;
  const scaleH = stageSize.height / imgH;
  const scale = Math.min(scaleW, scaleH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const offsetX = (stageSize.width - drawW) / 2;
  const offsetY = (stageSize.height - drawH) / 2;

  const TOOLBAR_HEIGHT = 80;

  const tools = [
    { id: 'draw', icon: <Pencil size={20} />, label: 'Draw' },
    { id: 'circle', icon: <Circle size={20} />, label: 'Circle' },
    { id: 'highlight', icon: <Highlighter size={20} />, label: 'Highlight' },
    { id: 'text', icon: <Type size={20} />, label: 'Text' },
  ];

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)' }}>
        <button
          onClick={onCancel}
          className="text-white/70 text-sm hover:text-white transition-colors min-h-[44px] flex items-center"
        >
          Cancel
        </button>
        <span className="text-white text-sm font-medium">Annotate</span>
        <button
          onClick={handleDone}
          className="bg-[#1A56DB] text-white text-sm font-semibold px-4 py-2 rounded-xl min-h-[40px] hover:bg-[#1648C0] transition-colors"
        >
          Done
        </button>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative" style={{ paddingBottom: TOOLBAR_HEIGHT }}>
        <Stage
          ref={stageRef}
          width={stageSize.width}
          height={stageSize.height - TOOLBAR_HEIGHT}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
          style={{ touchAction: 'none' }}
        >
          <Layer>
            {bgImage && (
              <KonvaImage
                image={bgImage}
                x={offsetX}
                y={offsetY}
                width={drawW}
                height={drawH}
              />
            )}
            {elements.map(renderElement)}
            {currentElement && renderElement(currentElement)}
          </Layer>
        </Stage>

        {/* Text input overlay */}
        {textInput && (
          <div
            className="absolute z-30"
            style={{ left: textInput.x, top: textInput.y }}
          >
            <input
              autoFocus
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleTextSubmit(); if (e.key === 'Escape') setTextInput(null); }}
              onBlur={handleTextSubmit}
              placeholder="Type label..."
              style={{ color, background: 'rgba(0,0,0,0.4)', border: 'none', outline: 'none', fontSize: 18,
                fontWeight: 'bold', fontFamily: 'DM Sans, sans-serif', padding: '4px 8px',
                borderRadius: 6, minWidth: 120, backdropFilter: 'blur(4px)' }}
            />
          </div>
        )}
      </div>

      {/* Toolbar */}
      <div
        className="absolute bottom-0 left-0 right-0 z-20 flex flex-col gap-0 border-t border-white/10"
        style={{ background: 'rgba(15,17,23,0.92)', backdropFilter: 'blur(20px)', height: TOOLBAR_HEIGHT }}
      >
        {/* Color swatches row */}
        <div className="flex items-center justify-center gap-4 px-4 pt-3 pb-1">
          {COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setColor(c.value)}
              aria-label={c.name}
              className="group relative flex items-center justify-center transition-all duration-150 active:scale-90"
              style={{
                width: 28,
                height: 28,
              }}
            >
              <div
                className="rounded-full shadow-sm"
                style={{
                  width: color === c.value ? 24 : 18,
                  height: color === c.value ? 24 : 18,
                  background: c.value,
                  border: '1.5px solid rgba(255,255,255,0.2)',
                  transition: 'all 0.15s ease',
                }}
              />
              {color === c.value && (
                <div
                  className="absolute inset-0 rounded-full border-2 border-[#1A56DB] animate-pulse"
                  style={{ opacity: 0.6 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Tools row */}
        <div className="flex items-center justify-between px-6 pb-3">
          <div className="flex items-center gap-2">
            {tools.map((t) => (
              <button
                key={t.id}
                onClick={() => setTool(t.id)}
                aria-label={t.label}
                className={`flex flex-col items-center gap-1 min-w-[56px] py-1.5 rounded-xl transition-all duration-200 ${
                  tool === t.id
                    ? 'bg-[#1A56DB] text-white shadow-lg shadow-blue-900/30 ring-1 ring-blue-400/30'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                {t.icon}
                <span className="text-[9px] uppercase tracking-wider font-bold">{t.label}</span>
              </button>
            ))}
          </div>
          <div className="h-8 w-[1px] bg-white/10 mx-1" />
          <div className="flex items-center gap-1">
            <button
              onClick={handleUndo}
              disabled={elements.length === 0}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-all duration-150 disabled:opacity-20"
            >
              <Undo2 size={20} />
              <span className="text-[9px] uppercase tracking-wider font-bold">Undo</span>
            </button>
            <button
              onClick={handleClear}
              disabled={elements.length === 0}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 disabled:opacity-20"
            >
              <Trash2 size={20} />
              <span className="text-[9px] uppercase tracking-wider font-bold">Clear</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
