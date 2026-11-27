import React from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Compass,
  Cpu,
  FileText,
  Globe,
  Layers,
  LayoutDashboard,
  Palette,
  Rocket,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import { AIModuleItem } from '../types';
import { ACCENT_COLORS } from '../context/AppContext';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Globe,
  Rocket,
  Building2,
  LayoutDashboard,
  ShoppingBag,
  Briefcase,
  Compass,
  Smartphone,
  Layers,
  FileText,
  Palette,
  SlidersHorizontal,
};

interface ModuleCardProps {
  module: AIModuleItem;
  onOpen: (module: AIModuleItem) => void;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({ module, onOpen }) => {
  const Icon = ICON_MAP[module.iconName] || Cpu;
  const accent = ACCENT_COLORS[module.accentColor];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: accent.lightBg, color: accent.hex }}
          >
            <Icon className="w-5 h-5" />
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {module.category}
          </span>
        </div>

        <h3 className="mt-4 font-display font-bold text-base text-slate-900 dark:text-slate-100">
          {module.title}
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {module.description}
        </p>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onOpen(module)}
          className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#0F3D6E] hover:text-[#0F3D6E] dark:hover:text-blue-300 transition-colors"
        >
          <span>Open Module</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
