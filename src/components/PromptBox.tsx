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
import { UploadedFile } from '../types';
import { parseUploadedFileList } from './FilePanel';

const SUGGESTION_PROMPTS = [
  'Create a modern business website',
  'Create a professional portfolio',
  'Create an e-commerce website',
  'Create a school management portal',
  'Create a railway information portal',
  'Create a SaaS dashboard',
  'Create a restaurant website',
  'Create a personal blog',
  'Create a real estate website',
  'Create an admin dashboard',
];

interface PromptBoxProps {
  mode?: 'landing' | 'compact';
  initialValue?: string;
  placeholder?: string;
  isNewProject?: boolean;
  onSuccess?: () => void;
}

export const PromptBox: React.FC<PromptBoxProps> = ({
  mode = 'landing',
  initialValue = '',
  placeholder = 'Describe the website, portal, dashboard, or online store you want to create...',
  isNewProject = true,
  onSuccess,
}) => {
  const {
    submitPrompt,
    isGenerating,
    generationError,
    retryGeneration,
    runPendingInDemoMode,
    clearGenerationError,
    settings,
    addToast,
    navigate,
  } = useApp();

  const [prompt, setPrompt] = useState(initialValue);
  const [attachments, setAttachments] = useState<UploadedFile[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const accent = ACCENT_COLORS[settings.accentColor];

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const { accepted, rejectedNames } = await parseUploadedFileList(files);
    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted]);
    }
    if (rejectedNames.length > 0) {
      addToast({
        title: 'Unsupported file skipped',
        message: 'Allowed formats: PNG, JPG, JPEG, SVG, WEBP, PDF, TXT.',
        type: 'warning',
      });
    }
    e.target.value = '';
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) {
      setLocalError('Please enter a description or select a suggestion below.');
      return;
    }
    setLocalError(null);
    const ok = await submitPrompt({
      prompt,
      attachments,
      isNewProject,
    });
    if (ok) {
      if (!isNewProject) {
        setPrompt('');
        setAttachments([]);
      }
      onSuccess?.();
    }
  };

  const activeError = localError || generationError;

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className={`rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-lg transition-shadow focus-within:ring-2 focus-within:ring-[#0F3D6E]/30 ${
          mode === 'landing' ? 'p-4 sm:p-5' : 'p-3'
        }`}
      >
        <textarea
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            if (localError) setLocalError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          rows={mode === 'landing' ? 3 : 2}
          placeholder={placeholder}
          disabled={isGenerating}
          className="w-full resize-none bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none leading-relaxed"
        />

        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {attachments.map((att) => (
              <span
                key={att.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
              >
                {att.dataUrl && (
                  <img src={att.dataUrl} alt={att.name} className="w-4 h-4 rounded object-cover" />
                )}
                <span className="max-w-[140px] truncate">{att.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== att.id))}
                  aria-label={`Remove ${att.name}`}
                  className="text-slate-400 hover:text-red-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span>Attach File</span>
            </button>
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Add Image</span>
            </button>
            {prompt.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPrompt('');
                  setLocalError(null);
                  clearGenerationError();
                }}
                disabled={isGenerating}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".png,.jpg,.jpeg,.svg,.webp,.pdf,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />
            <input
              ref={imageInputRef}
              type="file"
              multiple
              accept=".png,.jpg,.jpeg,.svg,.webp"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            style={{ backgroundColor: accent.hex }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-opacity whitespace-nowrap shrink-0"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <span>Generate Website</span>
                <ArrowUp className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Recovery Area (keeps prompt intact, offers Retry + Demo Mode) */}
      {activeError && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-red-800 dark:text-red-200">{activeError}</p>
          </div>
          {generationError && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {generationError.toLowerCase().includes('insufficient credits') && (
                <button
                  type="button"
                  onClick={() => navigate('pricing')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D99B06] text-white hover:opacity-95"
                >
                  Upgrade / Buy Credits
                </button>
              )}
              <button
                type="button"
                onClick={() => retryGeneration()}
                disabled={isGenerating}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-300 dark:border-red-800 bg-white dark:bg-slate-900 text-red-800 dark:text-red-200 hover:bg-red-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry AI
              </button>
              <button
                type="button"
                onClick={() => runPendingInDemoMode()}
                disabled={isGenerating}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0F3D6E] text-white hover:opacity-95"
              >
                Use Demo Mode
              </button>
            </div>
          )}
        </div>
      )}

      {/* Suggestion Chips */}
      {mode === 'landing' && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {SUGGESTION_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setPrompt(chip);
                setLocalError(null);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#0F3D6E] hover:text-[#0F3D6E] dark:hover:text-blue-300 transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
