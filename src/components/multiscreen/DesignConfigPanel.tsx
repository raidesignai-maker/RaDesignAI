import React from 'react';
import {
  Layout,
  Monitor,
  Palette,
  Smartphone,
  Sparkles,
  Tablet,
  Wand2,
} from 'lucide-react';
import { FontChoice, SiteTheme } from '../../types';
import {
  ColorThemeOption,
  DensityOption,
  DesignConfig,
  DesignStyleOption,
  LayoutOption,
  ResponsiveTargetOption,
  ScreenTypeOption,
} from '../../types/multiScreen';

interface DesignConfigPanelProps {
  config: DesignConfig;
  onChange: (next: DesignConfig) => void;
  onAutoRecommend: () => void;
  onExploreVariations: () => void;
  onGenerateDirectly: () => void;
  isGenerating: boolean;
  generationMode: 'auto' | 'demo';
  onChangeGenerationMode: (mode: 'auto' | 'demo') => void;
}

const PRESET_PROMPTS = [
  'Create a complete modern school management portal.',
  'Build a SaaS analytics & billing web application.',
  'Create a railway operations & passenger information portal.',
  'Design an e-commerce storefront with customer order portal.',
];

const STYLES: Array<{ id: DesignStyleOption; desc: string; swatch: string }> = [
  { id: 'Modern', desc: 'Crisp geometry & balanced contrast', swatch: '#0F3D6E' },
  { id: 'Minimal', desc: 'Clean whitespace & hairline frames', swatch: '#0F172A' },
  { id: 'Premium', desc: 'Editorial serif & elevated spacing', swatch: '#C82333' },
  { id: 'Corporate', desc: 'Structured enterprise hierarchy', swatch: '#1E3A8A' },
  { id: 'Creative', desc: 'Expressive color & soft corners', swatch: '#D99B06' },
  { id: 'Glassmorphism', desc: 'Layered translucent dark surfaces', swatch: '#15803D' },
];

const COLOR_THEMES: Array<{ id: ColorThemeOption; preview: string[] }> = [
  { id: 'Brand colors', preview: ['#0F3D6E', '#C82333', '#D99B06', '#15803D'] },
  { id: 'Light', preview: ['#FFFFFF', '#F1F5F9', '#1E293B', '#15803D'] },
  { id: 'Dark', preview: ['#0B1120', '#111827', '#2563EB', '#F8FAFC'] },
  { id: 'Custom', preview: ['#0F3D6E', '#D99B06', '#FFFFFF', '#0F172A'] },
];

const LAYOUTS: Array<{ id: LayoutOption; hint: string }> = [
  { id: 'Sidebar', hint: 'Left rail + workspace' },
  { id: 'Top Navigation', hint: 'Horizontal bar + sections' },
  { id: 'Dashboard', hint: 'KPI strip + modular grid' },
  { id: 'Full-width', hint: 'Edge-to-edge showcase' },
];

const SCREEN_TYPES: ScreenTypeOption[] = ['Website', 'Web App', 'Admin Portal', 'Mobile App'];
const RESPONSIVE_TARGETS: ResponsiveTargetOption[] = ['Desktop', 'Tablet', 'Mobile', 'All Devices'];
const FONTS: FontChoice[] = ['Plus Jakarta Sans', 'DM Sans', 'Manrope', 'Fraunces', 'JetBrains Mono'];
const RADII: Array<{ id: SiteTheme['borderRadius']; label: string }> = [
  { id: 'sharp', label: 'Sharp (4px)' },
  { id: 'rounded', label: 'Rounded (12px)' },
  { id: 'soft', label: 'Soft (20px)' },
];
const DENSITIES: DensityOption[] = ['Compact', 'Comfortable', 'Spacious'];

export const DesignConfigPanel: React.FC<DesignConfigPanelProps> = ({
  config,
  onChange,
  onAutoRecommend,
  onExploreVariations,
  onGenerateDirectly,
  isGenerating,
  generationMode,
  onChangeGenerationMode,
}) => {
  const update = (patch: Partial<DesignConfig>) => onChange({ ...config, ...patch });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Prompt + Screen Count Header Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="h-1 w-full grid grid-cols-4">
          <span className="bg-[#0F3D6E]" />
          <span className="bg-[#C82333]" />
          <span className="bg-[#D99B06]" />
          <span className="bg-[#15803D]" />
        </div>
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">
                AI Multi-Screen Website &amp; App Designer
              </p>
              <h2 className="mt-1 font-display font-bold text-2xl text-slate-900 dark:text-white tracking-tight">
                Configure Your Multi-Screen Application
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Describe the complete website or app, pick the number of screens, customize visual
                design options, and preview design directions before generating your canvas.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => onChangeGenerationMode('demo')}
                  className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                    generationMode === 'demo'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Local Demo
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGenerationMode('auto')}
                  className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                    generationMode === 'auto'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  AI Router (8)
                </button>
              </div>
            </div>
          </div>

          {/* Main Prompt Box */}
          <div className="space-y-3">
            <label
              htmlFor="ms-prompt"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Project Prompt
            </label>
            <textarea
              id="ms-prompt"
              rows={3}
              value={config.prompt}
              onChange={(e) => update({ prompt: e.target.value })}
              placeholder="Example: Create a complete modern school management portal with landing page, login, dashboard, student directory, attendance, fees, and settings..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F3D6E]/40"
            />
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_PROMPTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => update({ prompt: preset })}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs text-slate-600 dark:text-slate-300 hover:border-[#0F3D6E] hover:text-[#0F3D6E] dark:hover:text-blue-400 transition-colors"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Screen Count & AI Recommendation Bar */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Number of Screens:
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                {[3, 5, 7, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => update({ screenCount: num })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                      config.screenCount === num
                        ? 'bg-[#0F3D6E] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {num} Screens
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={12}
                value={config.screenCount}
                onChange={(e) =>
                  update({ screenCount: Math.max(1, Math.min(12, Number(e.target.value) || 1)) })
                }
                aria-label="Custom screen count"
                className="w-16 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono tabular-nums text-center"
              />
            </div>

            <button
              type="button"
              onClick={onAutoRecommend}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D99B06]/50 bg-amber-50/70 dark:bg-amber-950/20 text-xs font-semibold text-amber-900 dark:text-amber-300 hover:bg-amber-100/70 transition-colors self-start sm:self-auto"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#D99B06]" />
              Auto-Recommend Design Options
            </button>
          </div>
        </div>
      </section>

      {/* Visual Design Options Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Design Style Cards */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0F3D6E] dark:text-blue-400" />
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Design Style
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {STYLES.map((st) => {
              const active = config.designStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => update({ designStyle: st.id, autoRecommended: false })}
                  className={`text-left rounded-xl border p-3 transition-all ${
                    active
                      ? 'border-[#0F3D6E] bg-blue-50/60 dark:bg-blue-950/30 ring-1 ring-[#0F3D6E]/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {st.id}
                    </span>
                    <span
                      className="w-3.5 h-3.5 rounded-sm shrink-0"
                      style={{ backgroundColor: st.swatch }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {st.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Color Theme Cards */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#C82333] dark:text-red-400" />
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Color Theme
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {COLOR_THEMES.map((ct) => {
              const active = config.colorTheme === ct.id;
              return (
                <button
                  key={ct.id}
                  type="button"
                  onClick={() => update({ colorTheme: ct.id, autoRecommended: false })}
                  className={`text-left rounded-xl border p-3 transition-all ${
                    active
                      ? 'border-[#0F3D6E] bg-blue-50/60 dark:bg-blue-950/30 ring-1 ring-[#0F3D6E]/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{ct.id}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    {ct.preview.map((hex, i) => (
                      <span
                        key={i}
                        className="w-5 h-3.5 rounded border border-slate-200 dark:border-slate-700"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {config.colorTheme === 'Custom' && (
            <div className="pt-2 grid grid-cols-2 gap-3 text-xs">
              <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-semibold">Primary</span>
                <input
                  type="color"
                  value={config.customPrimaryColor}
                  onChange={(e) => update({ customPrimaryColor: e.target.value })}
                  className="w-8 h-6 rounded cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-semibold">Accent</span>
                <input
                  type="color"
                  value={config.customAccentColor}
                  onChange={(e) => update({ customAccentColor: e.target.value })}
                  className="w-8 h-6 rounded cursor-pointer"
                />
              </label>
            </div>
          )}
        </section>

        {/* Layout & Screen Type */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Layout className="w-4 h-4 text-[#15803D] dark:text-green-400" />
              <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                Navigation Layout
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => update({ layout: l.id, autoRecommended: false })}
                  className={`text-left rounded-xl border p-3 transition-all ${
                    config.layout === l.id
                      ? 'border-[#0F3D6E] bg-blue-50/60 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{l.id}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{l.hint}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Screen Type
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SCREEN_TYPES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => update({ screenType: st, autoRecommended: false })}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    config.screenType === st
                      ? 'border-[#0F3D6E] bg-[#0F3D6E] text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Responsive, Typography, Radius & Density */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Responsive Target
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RESPONSIVE_TARGETS.map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => update({ responsiveTarget: rt })}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                    config.responsiveTarget === rt
                      ? 'border-[#0F3D6E] bg-[#0F3D6E] text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {rt === 'Desktop' && <Monitor className="w-3.5 h-3.5" />}
                  {rt === 'Tablet' && <Tablet className="w-3.5 h-3.5" />}
                  {rt === 'Mobile' && <Smartphone className="w-3.5 h-3.5" />}
                  <span>{rt}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Heading Typography
              </label>
              <select
                value={config.headingFont}
                onChange={(e) => update({ headingFont: e.target.value as FontChoice })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Body Typography
              </label>
              <select
                value={config.bodyFont}
                onChange={(e) => update({ bodyFont: e.target.value as FontChoice })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Corner Radius
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {RADII.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => update({ borderRadius: r.id })}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold ${
                      config.borderRadius === r.id
                        ? 'border-[#0F3D6E] bg-blue-50/70 dark:bg-blue-950/40 text-[#0F3D6E] dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {r.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Layout Density
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {DENSITIES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => update({ density: d })}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold ${
                      config.density === d
                        ? 'border-[#0F3D6E] bg-blue-50/70 dark:bg-blue-950/40 text-[#0F3D6E] dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Primary Action Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-white">
            {config.screenCount} screens
          </span>{' '}
          · {config.designStyle} · {config.layout} · {config.screenType} · {config.density}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isGenerating || !config.prompt.trim()}
            onClick={onGenerateDirectly}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            Generate Screens Directly
          </button>
          <button
            type="button"
            disabled={isGenerating || !config.prompt.trim()}
            onClick={onExploreVariations}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D6E] text-white text-xs sm:text-sm font-semibold hover:opacity-95 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            Explore Design Variations (A / B / C)
          </button>
        </div>
      </div>
    </div>
  );
};
