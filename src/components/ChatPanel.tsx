import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  ImagePlus,
  Loader2,
  Paperclip,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { ACCENT_COLORS, useApp } from '../context/AppContext';
import { AI_MODULES } from '../data/modules';
import { UploadedFile } from '../types';
import { parseUploadedFileList } from './FilePanel';

const QUICK_REFINEMENTS = [
  'Add a 3-tier pricing section',
  'Switch to a dark executive color theme',
  'Add client testimonials section',
  'Apply Deep Blue and Golden Yellow accent palette',
];

export const ChatPanel: React.FC = () => {
  const {
    activeProject,
    activeModuleId,
    setActiveModuleId,
    submitPrompt,
    isGenerating,
    generationError,
    retryGeneration,
    runPendingInDemoMode,
    clearGenerationError,
    settings,
    updateSettings,
    addToast,
    navigate,
  } = useApp();

  const [prompt, setPrompt] = useState('');
  const [attachments, setAttachments] = useState<UploadedFile[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const accent = ACCENT_COLORS[settings.accentColor];

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const { accepted, rejectedNames } = await parseUploadedFileList(files);
    if (accepted.length > 0) setAttachments((prev) => [...prev, ...accepted]);
    if (rejectedNames.length > 0) {
      addToast({ title: 'Unsupported file skipped', type: 'warning' });
    }
    e.target.value = '';
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;
    const ok = await submitPrompt({
      prompt,
      attachments,
      isNewProject: false,
    });
    if (ok) {
      setPrompt('');
      setAttachments([]);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Module & Generation Mode Bar */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900/50">
        <div className="flex items-center gap-2 min-w-0">
          <label htmlFor="module-select" className="text-[11px] font-semibold text-slate-500 shrink-0">
            Module:
          </label>
          <select
            id="module-select"
            value={activeModuleId}
            onChange={(e) => setActiveModuleId(e.target.value)}
            className="text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-800 dark:text-slate-200 max-w-[180px] truncate"
          >
            {AI_MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => updateSettings({ defaultGenerationMode: 'auto' })}
            className={`px-2 py-1 rounded-md transition-colors ${
              settings.defaultGenerationMode === 'auto'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Auto AI
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ defaultGenerationMode: 'demo' })}
            className={`px-2 py-1 rounded-md transition-colors ${
              settings.defaultGenerationMode === 'demo'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Demo Mode
          </button>
        </div>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {activeProject.messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-5 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Describe what you want to change or add to {activeProject.name}.
            </p>
          </div>
        ) : (
          activeProject.messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'ml-6 bg-[#0F3D6E] text-white'
                  : 'mr-4 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1 opacity-75 text-[11px]">
                <span className="font-semibold">
                  {msg.role === 'user' ? 'You' : msg.moduleUsed || 'RaiDesign-AI'}
                </span>
                {msg.modeUsed && (
                  <span>
                    {msg.modeUsed === 'ai' ? msg.providerUsed || 'AI Router' : 'Demo Mode'}
                  </span>
                )}
              </div>
              <p>{msg.content}</p>
              {msg.attachmentNames && msg.attachmentNames.length > 0 && (
                <p className="mt-1.5 text-[11px] opacity-80">
                  Attached: {msg.attachmentNames.join(', ')}
                </p>
              )}
            </div>
          ))
        )}

        {isGenerating && (
          <div className="mr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3.5 py-3 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <Loader2 className="w-4 h-4 animate-spin text-[#0F3D6E] dark:text-blue-400" />
            <span>Synthesizing layout, typography, and sections...</span>
          </div>
        )}

        {generationError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 space-y-2.5"
          >
            <div className="flex items-start gap-2 text-xs text-red-800 dark:text-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <p>{generationError}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {generationError.toLowerCase().includes('insufficient credits') && (
                <button
                  type="button"
                  onClick={() => navigate('pricing')}
                  className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#D99B06] text-white"
                >
                  Upgrade / Buy Credits
                </button>
              )}
              <button
                type="button"
                onClick={() => retryGeneration()}
                disabled={isGenerating}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border border-red-300 dark:border-red-800 bg-white dark:bg-slate-900 text-red-800 dark:text-red-200"
              >
                <RotateCcw className="w-3 h-3" />
                Retry
              </button>
              <button
                type="button"
                onClick={() => runPendingInDemoMode()}
                disabled={isGenerating}
                className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#0F3D6E] text-white"
              >
                Use Demo Mode
              </button>
              <button
                type="button"
                onClick={clearGenerationError}
                className="px-2 py-1 text-xs text-slate-500 hover:text-slate-700"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Suggestions */}
      <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto">
        {QUICK_REFINEMENTS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => setPrompt(chip)}
            className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-[#0F3D6E] whitespace-nowrap shrink-0"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Prompt Input */}
      <form
        onSubmit={handleSend}
        className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
      >
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-2.5">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            rows={2}
            disabled={isGenerating}
            placeholder="Ask AI to edit layout, add a pricing section, change colors, or rebuild..."
            className="w-full resize-none bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {attachments.map((att) => (
                <span
                  key={att.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                >
                  <span className="truncate max-w-[100px]">{att.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                title="Attach file or image"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                <Paperclip className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                title="Upload image"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                <ImagePlus className="w-3.5 h-3.5" />
              </button>
              {prompt && (
                <button
                  type="button"
                  onClick={() => setPrompt('')}
                  title="Clear prompt"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                multiple
                accept=".png,.jpg,.jpeg,.svg,.webp,.pdf,.txt"
                onChange={handleFiles}
                className="hidden"
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating || !prompt.trim()}
              style={{ backgroundColor: accent.hex }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50 whitespace-nowrap"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ArrowUp className="w-3.5 h-3.5" />
              )}
              Send
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
