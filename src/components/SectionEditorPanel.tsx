import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  FontChoice,
  GeneratedWebsite,
  SectionLayout,
  SiteSection,
  SpacingScale,
} from '../types';
import { COMPONENT_SNIPPETS } from '../data/componentsLibrary';
import { useApp } from '../context/AppContext';

const STUDIO_IMAGES = [
  { label: 'Studio Workspace', url: '/src/assets/images/hero_studio_showcase_1795770790537.jpg' },
  { label: 'Corporate Atrium', url: '/src/assets/images/template_business_portal_1795770790958.jpg' },
  { label: 'Ceramic Storefront', url: '/src/assets/images/template_ecommerce_store_1795770789969.jpg' },
  { label: 'Bistro Dining', url: '/src/assets/images/template_restaurant_dining_1795770790127.jpg' },
  { label: 'Designer Portrait', url: '/src/assets/images/avatar_user_profile_1795770790849.jpg' },
];

interface SectionEditorPanelProps {
  website: GeneratedWebsite;
  selectedSectionId: string | null;
  onSelectSection: (id: string) => void;
  onUpdateWebsite: (next: GeneratedWebsite, summary?: string) => void;
}

export const SectionEditorPanel: React.FC<SectionEditorPanelProps> = ({
  website,
  selectedSectionId,
  onSelectSection,
  onUpdateWebsite,
}) => {
  const { activeProject, submitPrompt, isGenerating, addToast } = useApp();
  const [tab, setTab] = useState<'section' | 'theme' | 'nav'>('section');
  const [sectionPrompt, setSectionPrompt] = useState('');

  const selectedSection =
    website.sections.find((s) => s.id === selectedSectionId) || website.sections[0] || null;

  const updateSection = (patch: Partial<SiteSection>) => {
    if (!selectedSection) return;
    const nextSections = website.sections.map((s) =>
      s.id === selectedSection.id ? { ...s, ...patch } : s
    );
    onUpdateWebsite({ ...website, sections: nextSections }, `Updated "${selectedSection.title}"`);
  };

  const handleAddSnippet = (snippetId: string) => {
    const snippet = COMPONENT_SNIPPETS.find((c) => c.id === snippetId);
    if (!snippet) return;
    const newSec: SiteSection = {
      ...JSON.parse(JSON.stringify(snippet.section)),
      id: `sec-${Date.now()}`,
    };
    onUpdateWebsite(
      { ...website, sections: [...website.sections, newSec] },
      `Added ${snippet.name} section`
    );
    onSelectSection(newSec.id);
    addToast({ title: 'Section added', message: snippet.name, type: 'success' });
  };

  const handleMove = (dir: 'up' | 'down') => {
    if (!selectedSection) return;
    const idx = website.sections.findIndex((s) => s.id === selectedSection.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= website.sections.length) return;
    const next = [...website.sections];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    onUpdateWebsite({ ...website, sections: next }, `Reordered "${selectedSection.title}"`);
  };

  const handleDuplicate = () => {
    if (!selectedSection) return;
    const idx = website.sections.findIndex((s) => s.id === selectedSection.id);
    const copy: SiteSection = {
      ...JSON.parse(JSON.stringify(selectedSection)),
      id: `sec-${Date.now()}`,
      title: `${selectedSection.title} (Copy)`,
    };
    const next = [...website.sections];
    next.splice(idx + 1, 0, copy);
    onUpdateWebsite({ ...website, sections: next }, `Duplicated "${selectedSection.title}"`);
    onSelectSection(copy.id);
  };

  const handleRemove = () => {
    if (!selectedSection || website.sections.length <= 1) {
      addToast({ title: 'At least one section is required', type: 'warning' });
      return;
    }
    const next = website.sections.filter((s) => s.id !== selectedSection.id);
    onUpdateWebsite({ ...website, sections: next }, `Removed "${selectedSection.title}"`);
    onSelectSection(next[0].id);
  };

  const handleRegenerateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSection || !sectionPrompt.trim()) return;
    const ok = await submitPrompt({
      prompt: sectionPrompt,
      targetSectionId: selectedSection.id,
      isNewProject: false,
    });
    if (ok) {
      setSectionPrompt('');
    }
  };

  const uploadedImages = activeProject.files.filter((f) => f.dataUrl);

  return (
    <div className="space-y-4 text-xs">
      {/* Sub-tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
        {(['section', 'theme', 'nav'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`py-1.5 rounded-md font-semibold capitalize transition-colors ${
              tab === t
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t === 'nav' ? 'Header & Nav' : t === 'theme' ? 'Colors & Fonts' : 'Section Editor'}
          </button>
        ))}
      </div>

      {tab === 'section' && (
        <div className="space-y-4">
          {/* Section picker + Add */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Active Section
              </label>
              {selectedSection && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove('up')}
                    title="Move Up"
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove('down')}
                    title="Move Down"
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDuplicate}
                    title="Duplicate"
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRemove}
                    title="Remove"
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
            <select
              value={selectedSection?.id || ''}
              onChange={(e) => onSelectSection(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              {website.sections.map((s, idx) => (
                <option key={s.id} value={s.id}>
                  {idx + 1}. {s.title} ({s.type})
                </option>
              ))}
            </select>
          </div>

          {selectedSection && (
            <>
              {/* AI Regenerate Selected Section */}
              <form
                onSubmit={handleRegenerateSection}
                className="p-3 rounded-xl border border-[#0F3D6E]/25 bg-[#0F3D6E]/5 dark:bg-blue-950/20 space-y-2"
              >
                <label className="block font-semibold text-[#0F3D6E] dark:text-blue-300">
                  Improve Selected Section With AI
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={sectionPrompt}
                    onChange={(e) => setSectionPrompt(e.target.value)}
                    placeholder="e.g., Make headline sharper and more concise"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={isGenerating || !sectionPrompt.trim()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F3D6E] text-white font-semibold disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Update
                  </button>
                </div>
              </form>

              {/* Text & Layout Fields */}
              <div className="space-y-2.5">
                <div>
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    value={selectedSection.title}
                    onChange={(e) => updateSection({ title: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                    Subtitle / Description
                  </label>
                  <textarea
                    rows={2}
                    value={selectedSection.subtitle}
                    onChange={(e) => updateSection({ subtitle: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Layout
                    </label>
                    <select
                      value={selectedSection.layout}
                      onChange={(e) => updateSection({ layout: e.target.value as SectionLayout })}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    >
                      <option value="split">Split</option>
                      <option value="grid">Grid</option>
                      <option value="centered">Centered</option>
                      <option value="list">List</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Kicker Label
                    </label>
                    <input
                      type="text"
                      value={selectedSection.badgeText || ''}
                      onChange={(e) => updateSection({ badgeText: e.target.value })}
                      placeholder="Optional kicker"
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                {/* Image Selector */}
                <div>
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                    Section Image
                  </label>
                  <select
                    value={selectedSection.imageUrl || ''}
                    onChange={(e) => updateSection({ imageUrl: e.target.value || undefined })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    <option value="">None</option>
                    {STUDIO_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                    {uploadedImages.map((f) => (
                      <option key={f.id} value={f.dataUrl}>
                        Uploaded: {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Button Editor */}
                {selectedSection.buttons.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <label className="block font-semibold text-slate-700 dark:text-slate-300">
                      Buttons
                    </label>
                    {selectedSection.buttons.map((btn, bIdx) => (
                      <div key={btn.id} className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={btn.label}
                          onChange={(e) => {
                            const nextBtns = selectedSection.buttons.map((b, i) =>
                              i === bIdx ? { ...b, label: e.target.value } : b
                            );
                            updateSection({ buttons: nextBtns });
                          }}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                        />
                        <input
                          type="text"
                          value={btn.href}
                          onChange={(e) => {
                            const nextBtns = selectedSection.buttons.map((b, i) =>
                              i === bIdx ? { ...b, href: e.target.value } : b
                            );
                            updateSection({ buttons: nextBtns });
                          }}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Add New Section */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <label className="block font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
              Add New Section
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {COMPONENT_SNIPPETS.slice(0, 6).map((snip) => (
                <button
                  key={snip.id}
                  type="button"
                  onClick={() => handleAddSnippet(snip.id)}
                  className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left truncate"
                >
                  <Plus className="w-3 h-3 shrink-0 text-[#0F3D6E] dark:text-blue-400" />
                  <span className="truncate">{snip.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'theme' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                ['Primary Color', 'primaryColor'],
                ['Secondary Color', 'secondaryColor'],
                ['Background', 'backgroundColor'],
                ['Surface', 'surfaceColor'],
                ['Text Color', 'textColor'],
              ] as const
            ).map(([label, key]) => (
              <div key={key}>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  {label}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={website.theme[key]}
                    onChange={(e) =>
                      onUpdateWebsite({
                        ...website,
                        theme: { ...website.theme, [key]: e.target.value },
                      })
                    }
                    className="w-8 h-8 rounded border border-slate-200 cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-500">
                    {website.theme[key]}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Heading Font
              </label>
              <select
                value={website.theme.headingFont}
                onChange={(e) =>
                  onUpdateWebsite({
                    ...website,
                    theme: { ...website.theme, headingFont: e.target.value as FontChoice },
                  })
                }
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="DM Sans">DM Sans</option>
                <option value="Manrope">Manrope</option>
                <option value="Fraunces">Fraunces</option>
                <option value="JetBrains Mono">JetBrains Mono</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Body Font
              </label>
              <select
                value={website.theme.bodyFont}
                onChange={(e) =>
                  onUpdateWebsite({
                    ...website,
                    theme: { ...website.theme, bodyFont: e.target.value as FontChoice },
                  })
                }
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="DM Sans">DM Sans</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="Manrope">Manrope</option>
                <option value="Fraunces">Fraunces</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Spacing Scale
              </label>
              <select
                value={website.theme.spacing}
                onChange={(e) =>
                  onUpdateWebsite({
                    ...website,
                    theme: { ...website.theme, spacing: e.target.value as SpacingScale },
                  })
                }
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="compact">Compact</option>
                <option value="comfortable">Comfortable</option>
                <option value="relaxed">Relaxed</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Corner Radius
              </label>
              <select
                value={website.theme.borderRadius}
                onChange={(e) =>
                  onUpdateWebsite({
                    ...website,
                    theme: {
                      ...website.theme,
                      borderRadius: e.target.value as 'sharp' | 'rounded' | 'soft',
                    },
                  })
                }
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="sharp">Sharp</option>
                <option value="rounded">Rounded</option>
                <option value="soft">Soft</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {tab === 'nav' && (
        <div className="space-y-3">
          <div>
            <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
              Site Brand Name
            </label>
            <input
              type="text"
              value={website.brandName}
              onChange={(e) => onUpdateWebsite({ ...website, brandName: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
              Header CTA Label
            </label>
            <input
              type="text"
              value={website.headerCta.label}
              onChange={(e) =>
                onUpdateWebsite({
                  ...website,
                  headerCta: { ...website.headerCta, label: e.target.value },
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Navigation Links
              </label>
              <button
                type="button"
                onClick={() =>
                  onUpdateWebsite({
                    ...website,
                    navigation: [
                      ...website.navigation,
                      { id: `nav-${Date.now()}`, label: 'New Link', href: '#section' },
                    ],
                  })
                }
                className="text-[11px] font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
              >
                + Add Link
              </button>
            </div>
            {website.navigation.map((nav, idx) => (
              <div key={nav.id} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={nav.label}
                  onChange={(e) => {
                    const nextNav = website.navigation.map((n, i) =>
                      i === idx ? { ...n, label: e.target.value } : n
                    );
                    onUpdateWebsite({ ...website, navigation: nextNav });
                  }}
                  className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={nav.href}
                  onChange={(e) => {
                    const nextNav = website.navigation.map((n, i) =>
                      i === idx ? { ...n, href: e.target.value } : n
                    );
                    onUpdateWebsite({ ...website, navigation: nextNav });
                  }}
                  className="w-24 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateWebsite({
                      ...website,
                      navigation: website.navigation.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
