import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Download,
  Hand,
  Image as ImageIcon,
  Maximize2,
  MousePointer,
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { MultiScreenItem, ScreenConnection } from '../../types/multiScreen';
import { WebsitePreview } from '../WebsitePreview';

interface MultiScreenCanvasProps {
  screens: MultiScreenItem[];
  connections: ScreenConnection[];
  selectedScreenId: string;
  entryScreenId: string;
  onSelectScreen: (id: string) => void;
  onMoveScreenPosition: (id: string, pos: { x: number; y: number }) => void;
  onReorderScreen: (id: string, direction: 'prev' | 'next') => void;
  onRenameScreen: (id: string, newName: string) => void;
  onDuplicateScreen: (id: string) => void;
  onDeleteScreen: (id: string) => void;
  onAddScreen: (name: string, group: string) => void;
  onExportScreenHtml: (screen: MultiScreenItem) => void;
  onExportScreenImage: (screen: MultiScreenItem) => void;
}

const ARTBOARD_W = 320;
const ARTBOARD_H = 260;

export const MultiScreenCanvas: React.FC<MultiScreenCanvasProps> = ({
  screens,
  connections,
  selectedScreenId,
  entryScreenId,
  onSelectScreen,
  onMoveScreenPosition,
  onReorderScreen,
  onRenameScreen,
  onDuplicateScreen,
  onDeleteScreen,
  onAddScreen,
  onExportScreenHtml,
  onExportScreenImage,
}) => {
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 24, y: 24 });
  const [tool, setTool] = useState<'select' | 'pan'>('select');
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newScreenName, setNewScreenName] = useState('');
  const [newScreenGroup, setNewScreenGroup] = useState('Core Portal');

  const dragRef = useRef<{
    kind: 'canvas' | 'card';
    cardId?: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const groups = ['All', ...Array.from(new Set(screens.map((s) => s.group)))];
  const visibleScreens =
    groupFilter === 'All' ? screens : screens.filter((s) => s.group === groupFilter);

  const visibleIdSet = new Set(visibleScreens.map((s) => s.id));
  const screenById = new Map(screens.map((s) => [s.id, s]));

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tool === 'pan' || e.target === e.currentTarget) {
      dragRef.current = {
        kind: 'canvas',
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: pan.x,
        origY: pan.y,
      };
    }
  };

  const handleCardPointerDown = (e: React.PointerEvent, screen: MultiScreenItem) => {
    if (tool === 'pan') return;
    e.stopPropagation();
    onSelectScreen(screen.id);
    dragRef.current = {
      kind: 'card',
      cardId: screen.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: screen.position.x,
      origY: screen.position.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (drag.kind === 'canvas') {
      setPan({ x: drag.origX + dx, y: drag.origY + dy });
    } else if (drag.kind === 'card' && drag.cardId) {
      onMoveScreenPosition(drag.cardId, {
        x: Math.max(0, Math.round(drag.origX + dx / zoom)),
        y: Math.max(0, Math.round(drag.origY + dy / zoom)),
      });
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newScreenName.trim();
    if (!trimmed) return;
    onAddScreen(trimmed, newScreenGroup);
    setNewScreenName('');
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950 overflow-hidden">
      {/* Canvas Top Controls */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTool('select')}
              title="Select & Move Artboards"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                tool === 'select'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <MousePointer className="w-3.5 h-3.5" />
              Select
            </button>
            <button
              type="button"
              onClick={() => setTool('pan')}
              title="Pan Canvas"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                tool === 'pan'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              Pan
            </button>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {groups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setGroupFilter(grp)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  groupFilter === grp
                    ? 'bg-[#0F3D6E] text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Screen
          </button>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
              aria-label="Zoom out"
              className="p-1 text-slate-600 dark:text-slate-300 hover:text-slate-900"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono tabular-nums px-1.5 text-slate-700 dark:text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))}
              aria-label="Zoom in"
              className="p-1 text-slate-600 dark:text-slate-300 hover:text-slate-900"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(0.85);
                setPan({ x: 24, y: 24 });
              }}
              title="Reset Zoom & Pan"
              className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Inline Add Screen Bar */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-blue-50/50 dark:bg-slate-900 flex flex-wrap items-center gap-2.5"
        >
          <input
            type="text"
            value={newScreenName}
            onChange={(e) => setNewScreenName(e.target.value)}
            placeholder="New screen name (e.g. Exam Results, Parent Portal)"
            className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          />
          <select
            value={newScreenGroup}
            onChange={(e) => setNewScreenGroup(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          >
            <option value="Public">Public</option>
            <option value="Authentication">Authentication</option>
            <option value="Core Portal">Core Portal</option>
            <option value="Operations">Operations</option>
            <option value="Administration">Administration</option>
            <option value="Custom">Custom</option>
          </select>
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
          >
            Create Screen
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm(false)}
            className="px-2.5 py-1.5 text-xs text-slate-500"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Interactive Pan/Zoom Artboard Field */}
      <div
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative flex-1 min-h-[560px] overflow-hidden select-none ${
          tool === 'pan' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(148,163,184,0.32) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            width: '2000px',
            height: '1600px',
          }}
        >
          {/* SVG Prototype Flow Arrows */}
          <svg
            className="absolute inset-0 pointer-events-none"
            width="2000"
            height="1600"
          >
            <defs>
              <marker
                id="raidesign-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L7,3 z" fill="#0F3D6E" />
              </marker>
            </defs>
            {connections.map((conn) => {
              if (!visibleIdSet.has(conn.fromScreenId) || !visibleIdSet.has(conn.toScreenId)) {
                return null;
              }
              const from = screenById.get(conn.fromScreenId);
              const to = screenById.get(conn.toScreenId);
              if (!from || !to) return null;

              const x1 = from.position.x + ARTBOARD_W;
              const y1 = from.position.y + ARTBOARD_H / 2;
              const x2 = to.position.x;
              const y2 = to.position.y + ARTBOARD_H / 2;
              const cx = (x1 + x2) / 2;

              return (
                <path
                  key={conn.id}
                  d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke="#0F3D6E"
                  strokeOpacity={0.45}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  markerEnd="url(#raidesign-arrow)"
                />
              );
            })}
          </svg>

          {/* Artboard Cards */}
          {visibleScreens.map((screen, idx) => {
            const isSelected = screen.id === selectedScreenId;
            const isEntry = screen.id === entryScreenId;
            const outCount = connections.filter((c) => c.fromScreenId === screen.id).length;

            return (
              <div
                key={screen.id}
                onPointerDown={(e) => handleCardPointerDown(e, screen)}
                style={{
                  left: `${screen.position.x}px`,
                  top: `${screen.position.y}px`,
                  width: `${ARTBOARD_W}px`,
                }}
                className={`absolute rounded-xl border bg-white dark:bg-slate-900 shadow-sm transition-shadow ${
                  isSelected
                    ? 'border-[#0F3D6E] ring-2 ring-[#0F3D6E]/30 shadow-lg z-20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 z-10'
                }`}
              >
                {/* Artboard Header */}
                <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/90 dark:bg-slate-950/80 rounded-t-xl">
                  <div className="min-w-0 flex-1">
                    {editingId === screen.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          onRenameScreen(screen.id, renameValue);
                          setEditingId(null);
                        }}
                      >
                        <input
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={() => {
                            if (renameValue.trim()) onRenameScreen(screen.id, renameValue);
                            setEditingId(null);
                          }}
                          className="w-full px-1.5 py-0.5 text-xs font-bold rounded border border-[#0F3D6E] bg-white dark:bg-slate-900"
                        />
                      </form>
                    ) : (
                      <button
                        type="button"
                        onDoubleClick={() => {
                          setEditingId(screen.id);
                          setRenameValue(screen.name);
                        }}
                        className="text-left w-full truncate text-xs font-bold text-slate-900 dark:text-white"
                        title="Double-click to rename"
                      >
                        {String(idx + 1).padStart(2, '0')}. {screen.name}
                      </button>
                    )}
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {screen.group} · {screen.screenType}
                      {isEntry ? ' · Entry' : ''}
                      {outCount > 0 ? ` · ${outCount} link${outCount > 1 ? 's' : ''}` : ''}
                    </p>
                  </div>

                  {/* Quick Artboard Controls */}
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onReorderScreen(screen.id, 'prev');
                      }}
                      title="Move earlier"
                      className="p-1 rounded text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onReorderScreen(screen.id, 'next');
                      }}
                      title="Move later"
                      className="p-1 rounded text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicateScreen(screen.id);
                      }}
                      title="Duplicate screen"
                      className="p-1 rounded text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteScreen(screen.id);
                      }}
                      title="Delete screen"
                      className="p-1 rounded text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Scaled Screen UI Frame */}
                <div
                  className="relative overflow-hidden bg-white dark:bg-slate-900"
                  style={{ height: `${ARTBOARD_H - 42}px` }}
                >
                  <div
                    className="origin-top-left pointer-events-none"
                    style={{ width: '1060px', transform: 'scale(0.301)' }}
                  >
                    <WebsitePreview
                      website={screen.website}
                      viewport={screen.screenType === 'Mobile App' ? 'mobile' : 'desktop'}
                    />
                  </div>
                </div>

                {/* Artboard Footer Actions */}
                <div className="px-3 py-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] bg-slate-50/70 dark:bg-slate-950/60 rounded-b-xl">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(screen.id);
                      setRenameValue(screen.name);
                    }}
                    className="text-slate-500 hover:text-slate-900 dark:hover:text-white font-medium"
                  >
                    Rename
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onExportScreenImage(screen);
                      }}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-[#0F3D6E] dark:hover:text-blue-400 font-medium"
                    >
                      <ImageIcon className="w-3 h-3" />
                      PNG
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onExportScreenHtml(screen);
                      }}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-[#0F3D6E] dark:hover:text-blue-400 font-medium"
                    >
                      <Download className="w-3 h-3" />
                      HTML
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
