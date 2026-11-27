import React from 'react';
import { Eye, Layers, Sparkles } from 'lucide-react';
import { TemplateItem } from '../types';

interface TemplateCardProps {
  template: TemplateItem;
  onPreview: (template: TemplateItem) => void;
  onUse: (template: TemplateItem) => void;
  onCreateSimilar: (template: TemplateItem) => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onPreview,
  onUse,
  onCreateSimilar,
}) => {
  const { website } = template;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        {/* Visual Thumbnail */}
        <div
          className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800"
          style={{ backgroundColor: website.theme.surfaceColor }}
        >
          {template.thumbnailImage ? (
            <img
              src={template.thumbnailImage}
              alt={template.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full p-4 flex flex-col justify-between bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
              <div className="flex items-center justify-between">
                <span
                  className="text-xs font-bold tracking-tight"
                  style={{ color: website.theme.primaryColor }}
                >
                  {website.brandName}
                </span>
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                </div>
              </div>
              <div className="my-auto py-3">
                <div
                  className="h-2.5 w-16 rounded mb-2"
                  style={{ backgroundColor: template.accentHex }}
                />
                <p className="text-sm font-display font-bold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug">
                  {website.sections[0]?.title || template.name}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                  {website.tagline}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-8 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {template.category} · {website.sections.length} sections
          </p>
          <h3 className="mt-1 font-display font-bold text-base text-slate-900 dark:text-slate-100">
            {template.name}
          </h3>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
            {template.description}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 pt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onPreview(template)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5" />
          Preview
        </button>
        <button
          type="button"
          onClick={() => onUse(template)}
          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95 whitespace-nowrap"
        >
          <Layers className="w-3.5 h-3.5" />
          Use Template
        </button>
        <button
          type="button"
          onClick={() => onCreateSimilar(template)}
          title="Create Similar with AI"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D99B06]" />
          Similar
        </button>
      </div>
    </div>
  );
};
