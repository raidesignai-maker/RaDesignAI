import React, { useState } from 'react';
import { ArrowLeft, Check, Columns2, Eye, Layers, Loader2, RefreshCw } from 'lucide-react';
import { DesignVariation } from '../../types/multiScreen';
import { WebsitePreview } from '../WebsitePreview';
import { Modal } from '../Modal';

interface DesignVariationsModalProps {
  variations: DesignVariation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onGenerateMore: () => void;
  onApplyToAllScreens: (variation: DesignVariation) => void;
  onBackToConfig: () => void;
  isApplying: boolean;
}

export const DesignVariationsView: React.FC<DesignVariationsModalProps> = ({
  variations,
  selectedId,
  onSelect,
  onGenerateMore,
  onApplyToAllScreens,
  onBackToConfig,
  isApplying,
}) => {
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    variations.slice(0, 2).map((v) => v.id)
  );
  const [previewVar, setPreviewVar] = useState<DesignVariation | null>(null);

  const activeVariation =
    variations.find((v) => v.id === selectedId) || variations[0] || null;

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedItems = variations.filter((v) => compareIds.includes(v.id)).slice(0, 2);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Toolbar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToConfig}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Design Options
          </button>
          <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
            Select a Design Direction ({variations.length} Variations)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Preview or compare design options before generating all screens onto the Multi-Screen
            Canvas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
              compareMode
                ? 'border-[#0F3D6E] bg-blue-50/70 dark:bg-blue-950/30 text-[#0F3D6E] dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            {compareMode ? 'Exit Compare View' : 'Compare Options'}
          </button>

          <button
            type="button"
            onClick={onGenerateMore}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Generate More Variations
          </button>

          {activeVariation && (
            <button
              type="button"
              disabled={isApplying}
              onClick={() => onApplyToAllScreens(activeVariation)}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95 disabled:opacity-60"
            >
              {isApplying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating All Screens...
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" />
                  Apply {activeVariation.label} to All Screens
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Compare Side-by-Side View */}
      {compareMode && comparedItems.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Side-by-Side Comparison ({comparedItems.map((c) => c.label).join(' vs ')})
            </h3>
            <span className="text-xs text-slate-500">Click Compare on any card below to swap</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {comparedItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.label}: {item.name}
                    </span>
                    <span className="ml-2 text-[11px] text-slate-500">
                      {item.designSystem.typography.headingFont} · {item.style}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyToAllScreens(item)}
                    className="px-3 py-1 rounded-lg bg-[#0F3D6E] text-white text-[11px] font-semibold"
                  >
                    Select &amp; Apply
                  </button>
                </div>
                <div className="h-[360px] overflow-y-auto pointer-events-none">
                  <WebsitePreview website={item.previewWebsite} viewport="desktop" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Variations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {variations.map((v) => {
          const isSelected = activeVariation?.id === v.id;
          const isCompared = compareIds.includes(v.id);
          return (
            <div
              key={v.id}
              onClick={() => onSelect(v.id)}
              className={`rounded-2xl border bg-white dark:bg-slate-900 overflow-hidden cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? 'border-[#0F3D6E] ring-2 ring-[#0F3D6E]/25 shadow-md'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                {/* Scaled Live Preview Frame */}
                <div className="relative h-56 overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                  <div
                    className="origin-top-left pointer-events-none"
                    style={{ width: '1080px', transform: 'scale(0.35)' }}
                  >
                    <WebsitePreview website={v.previewWebsite} viewport="desktop" />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">
                      {v.label} · {v.style}
                    </p>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-green-400">
                        <Check className="w-3.5 h-3.5" />
                        Selected
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-display font-bold text-base text-slate-900 dark:text-white">
                    {v.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {v.rationale}
                  </p>

                  {/* Palette + Font summary */}
                  <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1.5">
                      {[
                        v.designSystem.colors.primary,
                        v.designSystem.colors.secondary,
                        v.designSystem.colors.accent,
                        v.designSystem.colors.background,
                      ].map((hex, idx) => (
                        <span
                          key={idx}
                          className="w-4 h-4 rounded border border-slate-200 dark:border-slate-700"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">
                      {v.designSystem.typography.headingFont}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewVar(v);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCompare(v.id);
                    if (!compareMode) setCompareMode(true);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                    isCompared
                      ? 'border-[#0F3D6E] text-[#0F3D6E] dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isCompared ? 'In Compare' : 'Compare'}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(v.id);
                    onApplyToAllScreens(v);
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
                >
                  Use Design
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Variation Preview Modal */}
      <Modal
        open={Boolean(previewVar)}
        onClose={() => setPreviewVar(null)}
        title={previewVar ? `${previewVar.label}: ${previewVar.name}` : 'Preview'}
        subtitle={previewVar?.rationale}
        maxWidthClass="max-w-5xl"
      >
        {previewVar && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Layout: {previewVar.designSystem.layout} · Heading Font:{' '}
                {previewVar.designSystem.typography.headingFont}
              </p>
              <button
                type="button"
                onClick={() => {
                  const chosen = previewVar;
                  setPreviewVar(null);
                  onApplyToAllScreens(chosen);
                }}
                className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
              >
                Apply to All Screens
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <WebsitePreview website={previewVar.previewWebsite} viewport="desktop" />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
