import React, { useState } from 'react';
import {
  ArrowRight,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { SiteSection } from '../../types';
import {
  MultiScreenItem,
  ScreenConnection,
  ScreenTypeOption,
} from '../../types/multiScreen';

interface ScreenInspectorPanelProps {
  selectedScreen: MultiScreenItem;
  allScreens: MultiScreenItem[];
  connections: ScreenConnection[];
  entryScreenId: string;
  canUndo: boolean;
  isEditingAi: boolean;
  heroAlternatives: SiteSection[];
  onUndo: () => void;
  onUpdateScreenMeta: (id: string, patch: Partial<MultiScreenItem>) => void;
  onSetEntryScreen: (id: string) => void;
  onRunAiEdit: (instruction: string, targetSectionId?: string) => void;
  onApplyHeroAlternative: (hero: SiteSection) => void;
  onAddConnection: (conn: Omit<ScreenConnection, 'id'>) => void;
  onRemoveConnection: (connId: string) => void;
}

const QUICK_AI_EDITS = [
  'Make this dashboard more premium.',
  'Change this screen to dark mode.',
  'Generate a mobile version.',
  'Create three alternative hero sections.',
  'Improve the navigation.',
  'Make all screens use the selected design system.',
];

export const ScreenInspectorPanel: React.FC<ScreenInspectorPanelProps> = ({
  selectedScreen,
  allScreens,
  connections,
  entryScreenId,
  canUndo,
  isEditingAi,
  heroAlternatives,
  onUndo,
  onUpdateScreenMeta,
  onSetEntryScreen,
  onRunAiEdit,
  onApplyHeroAlternative,
  onAddConnection,
  onRemoveConnection,
}) => {
  const [aiInstruction, setAiInstruction] = useState('');
  const [targetSectionId, setTargetSectionId] = useState<string>('');
  const [triggerLabel, setTriggerLabel] = useState('Continue');
  const [toScreenId, setToScreenId] = useState<string>(
    () => allScreens.find((s) => s.id !== selectedScreen.id)?.id || selectedScreen.id
  );
  const [triggerType, setTriggerType] = useState<ScreenConnection['triggerType']>('button');

  const outgoingConnections = connections.filter((c) => c.fromScreenId === selectedScreen.id);
  const otherScreens = allScreens.filter((s) => s.id !== selectedScreen.id);
  const screenMap = new Map(allScreens.map((s) => [s.id, s]));

  const handleAiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInstruction.trim()) return;
    onRunAiEdit(aiInstruction.trim(), targetSectionId || undefined);
    setAiInstruction('');
  };

  const handleAddConn = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedTarget =
      toScreenId && toScreenId !== selectedScreen.id
        ? toScreenId
        : otherScreens[0]?.id;
    if (!resolvedTarget) return;
    onAddConnection({
      fromScreenId: selectedScreen.id,
      toScreenId: resolvedTarget,
      triggerLabel: triggerLabel.trim() || 'Navigate',
      triggerType,
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full overflow-hidden">
      {/* Header + Undo */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#0F3D6E] dark:text-blue-400">
            Selected Screen
          </p>
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
            {selectedScreen.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
          title="Undo last multi-screen edit"
        >
          <Undo2 className="w-3.5 h-3.5" />
          Undo
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Screen Metadata */}
        <section className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Group
              </label>
              <select
                value={selectedScreen.group}
                onChange={(e) => onUpdateScreenMeta(selectedScreen.id, { group: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Public">Public</option>
                <option value="Authentication">Authentication</option>
                <option value="Core Portal">Core Portal</option>
                <option value="Operations">Operations</option>
                <option value="Administration">Administration</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Screen Type
              </label>
              <select
                value={selectedScreen.screenType}
                onChange={(e) =>
                  onUpdateScreenMeta(selectedScreen.id, {
                    screenType: e.target.value as ScreenTypeOption,
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Website">Website</option>
                <option value="Web App">Web App</option>
                <option value="Admin Portal">Admin Portal</option>
                <option value="Mobile App">Mobile App</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSetEntryScreen(selectedScreen.id)}
            disabled={entryScreenId === selectedScreen.id}
            className="w-full py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            {entryScreenId === selectedScreen.id
              ? 'Current Prototype Entry Screen'
              : 'Set as Prototype Entry Screen'}
          </button>
        </section>

        {/* AI Screen Editor */}
        <section className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D99B06]" />
            <h4 className="font-display font-bold text-xs text-slate-900 dark:text-white">
              AI Screen &amp; Section Editor
            </h4>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Target Scope
            </label>
            <select
              value={targetSectionId}
              onChange={(e) => setTargetSectionId(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="">Entire Screen ({selectedScreen.name})</option>
              {selectedScreen.website.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  Section: {sec.title} ({sec.type})
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleAiSubmit} className="space-y-2">
            <textarea
              rows={2}
              value={aiInstruction}
              onChange={(e) => setAiInstruction(e.target.value)}
              disabled={isEditingAi}
              placeholder="Ask AI to edit this screen or section..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F3D6E]/30"
            />
            <button
              type="submit"
              disabled={isEditingAi || !aiInstruction.trim()}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
            >
              {isEditingAi ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Applying AI Edit...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Apply AI Modification
                </>
              )}
            </button>
          </form>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-500">Quick AI Commands</p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_AI_EDITS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  disabled={isEditingAi}
                  onClick={() => onRunAiEdit(cmd, targetSectionId || undefined)}
                  className="text-left px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 hover:border-[#0F3D6E] hover:text-[#0F3D6E] dark:hover:text-blue-400 transition-colors"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Hero Alternatives Picker */}
          {heroAlternatives.length > 0 && (
            <div className="pt-2 space-y-2">
              <p className="text-[11px] font-semibold text-[#15803D] dark:text-green-400">
                Select One of 3 Hero Alternatives
              </p>
              <div className="space-y-1.5">
                {heroAlternatives.map((hero, idx) => (
                  <button
                    key={hero.id}
                    type="button"
                    onClick={() => onApplyHeroAlternative(hero)}
                    className="w-full text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-[#0F3D6E] bg-slate-50/70 dark:bg-slate-950/50"
                  >
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white">
                      Hero {idx + 1}: {hero.badgeText || hero.layout}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{hero.title}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Prototype Interaction Connections */}
        <section className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-[#15803D]" />
            <h4 className="font-display font-bold text-xs text-slate-900 dark:text-white">
              Prototype Interactions ({outgoingConnections.length})
            </h4>
          </div>

          {outgoingConnections.length === 0 ? (
            <p className="text-[11px] text-slate-500">
              No outgoing screen links yet. Connect a button or navigation link below.
            </p>
          ) : (
            <div className="space-y-1.5">
              {outgoingConnections.map((conn) => {
                const target = screenMap.get(conn.toScreenId);
                return (
                  <div
                    key={conn.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 text-[11px]"
                  >
                    <div className="min-w-0 flex items-center gap-1.5">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {conn.triggerLabel}
                      </span>
                      <ArrowRight className="w-3 h-3 text-[#0F3D6E] shrink-0" />
                      <span className="text-[#0F3D6E] dark:text-blue-400 font-semibold truncate">
                        {target?.name || 'Screen'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveConnection(conn.id)}
                      className="text-slate-400 hover:text-red-600 shrink-0"
                      aria-label="Remove connection"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {otherScreens.length > 0 && (
            <form onSubmit={handleAddConn} className="space-y-2 pt-1 text-xs">
              <input
                type="text"
                value={triggerLabel}
                onChange={(e) => setTriggerLabel(e.target.value)}
                placeholder="Trigger button or nav label"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={triggerType}
                  onChange={(e) =>
                    setTriggerType(e.target.value as ScreenConnection['triggerType'])
                  }
                  className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  <option value="button">Button Click</option>
                  <option value="nav">Navbar Link</option>
                  <option value="card">Card Action</option>
                  <option value="form">Form Submit</option>
                </select>
                <select
                  value={otherScreens.some((s) => s.id === toScreenId) ? toScreenId : otherScreens[0].id}
                  onChange={(e) => setToScreenId(e.target.value)}
                  className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  {otherScreens.map((s) => (
                    <option key={s.id} value={s.id}>
                      → {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-lg border border-[#0F3D6E] text-[#0F3D6E] dark:border-blue-500 dark:text-blue-400 text-xs font-semibold hover:bg-blue-50/50 dark:hover:bg-blue-950/30"
              >
                <Plus className="w-3.5 h-3.5" />
                Connect Screen Flow
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
