import React from 'react';
import { Check, Download, Layers, Palette } from 'lucide-react';
import { FontChoice, SiteTheme } from '../../types';
import {
  DensityOption,
  DesignSystemSpec,
  LayoutOption,
  ResponsiveTargetOption,
} from '../../types/multiScreen';

interface DesignSystemPanelProps {
  designSystem: DesignSystemSpec;
  onChange: (next: DesignSystemSpec) => void;
  onApplyToAllScreens: () => void;
  onExportDesignSystem: () => void;
}

const FONTS: FontChoice[] = ['Plus Jakarta Sans', 'DM Sans', 'Manrope', 'Fraunces', 'JetBrains Mono'];

export const DesignSystemPanel: React.FC<DesignSystemPanelProps> = ({
  designSystem,
  onChange,
  onApplyToAllScreens,
  onExportDesignSystem,
}) => {
  const updateColors = (key: keyof DesignSystemSpec['colors'], value: string) => {
    onChange({
      ...designSystem,
      colors: { ...designSystem.colors, [key]: value },
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D6E]/10 text-[#0F3D6E] dark:text-blue-400 flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Reusable Project Design System — {designSystem.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Shared colors, typography, spacing, button geometry, cards, forms, navigation, and
              responsive breakpoints synced across every screen.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onExportDesignSystem}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON &amp; CSS
          </button>
          <button
            type="button"
            onClick={onApplyToAllScreens}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
          >
            <Layers className="w-3.5 h-3.5" />
            Apply to All Screens
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Colors */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
            Color Tokens
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {(
              [
                ['primary', 'Primary'],
                ['secondary', 'Secondary'],
                ['accent', 'Accent'],
                ['background', 'Background'],
                ['surface', 'Surface'],
                ['text', 'Text'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
              >
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{label}</p>
                  <p className="font-mono text-[10px] text-slate-500">
                    {designSystem.colors[key]}
                  </p>
                </div>
                <input
                  type="color"
                  value={designSystem.colors[key]}
                  onChange={(e) => updateColors(key, e.target.value)}
                  className="w-8 h-7 rounded cursor-pointer"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Typography & Spacing */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
            Typography &amp; Spacing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Heading Font
              </label>
              <select
                value={designSystem.typography.headingFont}
                onChange={(e) =>
                  onChange({
                    ...designSystem,
                    typography: {
                      ...designSystem.typography,
                      headingFont: e.target.value as FontChoice,
                    },
                  })
                }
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
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Body Font
              </label>
              <select
                value={designSystem.typography.bodyFont}
                onChange={(e) =>
                  onChange({
                    ...designSystem,
                    typography: {
                      ...designSystem.typography,
                      bodyFont: e.target.value as FontChoice,
                    },
                  })
                }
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
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Spacing Density
              </label>
              <select
                value={designSystem.density}
                onChange={(e) => {
                  const density = e.target.value as DensityOption;
                  onChange({
                    ...designSystem,
                    density,
                    spacing: {
                      density,
                      sectionPaddingPx: density === 'Compact' ? 44 : density === 'Spacious' ? 92 : 68,
                      gridGapPx: density === 'Compact' ? 14 : density === 'Spacious' ? 32 : 22,
                    },
                  });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Compact">Compact (44px)</option>
                <option value="Comfortable">Comfortable (68px)</option>
                <option value="Spacious">Spacious (92px)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Navigation Pattern
              </label>
              <select
                value={designSystem.navigation.pattern}
                onChange={(e) =>
                  onChange({
                    ...designSystem,
                    layout: e.target.value as LayoutOption,
                    navigation: {
                      ...designSystem.navigation,
                      pattern: e.target.value as LayoutOption,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Sidebar">Sidebar</option>
                <option value="Top Navigation">Top Navigation</option>
                <option value="Dashboard">Dashboard</option>
                <option value="Full-width">Full-width</option>
              </select>
            </div>
          </div>
        </section>

        {/* Buttons, Cards & Form Fields */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
            Buttons, Cards &amp; Form Fields
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Corner Radius
              </label>
              <select
                value={designSystem.buttons.borderRadius}
                onChange={(e) => {
                  const r = e.target.value as SiteTheme['borderRadius'];
                  onChange({
                    ...designSystem,
                    buttons: { ...designSystem.buttons, borderRadius: r },
                    formFields: { ...designSystem.formFields, radius: r },
                  });
                }}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="sharp">Sharp (4px)</option>
                <option value="rounded">Rounded (12px)</option>
                <option value="soft">Soft (20px)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Card Surface
              </label>
              <select
                value={designSystem.cards.elevation}
                onChange={(e) =>
                  onChange({
                    ...designSystem,
                    cards: {
                      ...designSystem.cards,
                      elevation: e.target.value as 'flat' | 'subtle' | 'glass',
                    },
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="flat">Flat Hairline</option>
                <option value="subtle">Subtle Shadow</option>
                <option value="glass">Glass Surface</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Form Field Style
              </label>
              <select
                value={designSystem.formFields.style}
                onChange={(e) =>
                  onChange({
                    ...designSystem,
                    formFields: {
                      ...designSystem.formFields,
                      style: e.target.value as 'outlined' | 'filled',
                    },
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="outlined">Outlined</option>
                <option value="filled">Filled</option>
              </select>
            </div>
          </div>

          {/* Live Token Specimen */}
          <div
            className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3"
            style={{
              backgroundColor: designSystem.colors.surface,
              color: designSystem.colors.text,
            }}
          >
            <div>
              <p className="text-xs font-bold" style={{ fontFamily: designSystem.typography.headingFont }}>
                Live Component Specimen
              </p>
              <p className="text-[11px] opacity-75">
                Section Pad {designSystem.spacing.sectionPaddingPx}px · Grid Gap{' '}
                {designSystem.spacing.gridGapPx}px
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="px-3.5 py-1.5 text-xs font-semibold text-white"
                style={{
                  backgroundColor: designSystem.colors.primary,
                  borderRadius:
                    designSystem.buttons.borderRadius === 'sharp'
                      ? '4px'
                      : designSystem.buttons.borderRadius === 'soft'
                      ? '20px'
                      : '10px',
                }}
              >
                Primary CTA
              </span>
              <span
                className="px-3 py-1.5 text-xs font-semibold border"
                style={{
                  borderColor: designSystem.colors.accent,
                  color: designSystem.colors.text,
                  borderRadius:
                    designSystem.buttons.borderRadius === 'sharp'
                      ? '4px'
                      : designSystem.buttons.borderRadius === 'soft'
                      ? '20px'
                      : '10px',
                }}
              >
                Secondary
              </span>
            </div>
          </div>
        </section>

        {/* Components & Responsive Rules */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
            Shared Components &amp; Responsive Rules
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Responsive Target
              </label>
              <select
                value={designSystem.responsiveRules.target}
                onChange={(e) =>
                  onChange({
                    ...designSystem,
                    responsiveTarget: e.target.value as ResponsiveTargetOption,
                    responsiveRules: {
                      ...designSystem.responsiveRules,
                      target: e.target.value as ResponsiveTargetOption,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="All Devices">All Devices</option>
                <option value="Desktop">Desktop</option>
                <option value="Tablet">Tablet</option>
                <option value="Mobile">Mobile</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Desktop Container Max Width
              </label>
              <input
                type="text"
                value={designSystem.responsiveRules.desktopMaxWidth}
                onChange={(e) =>
                  onChange({
                    ...designSystem,
                    responsiveRules: {
                      ...designSystem.responsiveRules,
                      desktopMaxWidth: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {designSystem.components.map((comp) => (
              <li
                key={comp}
                className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300"
              >
                <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                <span className="truncate">{comp}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
