import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { TemplateCard } from '../components/TemplateCard';
import { Modal } from '../components/Modal';
import { WebsitePreview } from '../components/WebsitePreview';
import { TEMPLATES_GALLERY } from '../data/templates';
import { TemplateCategory, TemplateItem } from '../types';
import { useApp } from '../context/AppContext';

const ALL_CATEGORIES: ('All' | TemplateCategory)[] = [
  'All',
  'Business',
  'Portfolio',
  'E-commerce',
  'Education',
  'SaaS',
  'Dashboard',
  'Restaurant',
  'Real Estate',
  'Blog',
  'Travel',
  'Healthcare',
  'Agency',
  'Personal Website',
  'Landing Page',
  'Admin Portal',
];

export const TemplatesPage: React.FC = () => {
  const { createProjectFromTemplate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All' | TemplateCategory>('All');
  const [search, setSearch] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);

  const filtered = useMemo(() => {
    return TEMPLATES_GALLERY.filter((tpl) => {
      const catMatch = selectedCategory === 'All' || tpl.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const qMatch =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [selectedCategory, search]);

  return (
    <AppShell pageTitle="Templates Gallery">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              15 Production-Ready Website &amp; Portal Templates
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Select any template to open it inside the Website Builder Workspace or generate a
              similar variation.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap gap-1.5">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#0F3D6E] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              onPreview={(t) => setPreviewTemplate(t)}
              onUse={(t) => createProjectFromTemplate(t)}
              onCreateSimilar={(t) => createProjectFromTemplate(t, 'Custom Variation')}
            />
          ))}
        </div>
      </div>

      <Modal
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate?.name || 'Template Preview'}
        subtitle={previewTemplate ? `${previewTemplate.category} · Live Interactive Preview` : ''}
        maxWidthClass="max-w-5xl"
      >
        {previewTemplate && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {previewTemplate.description}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const t = previewTemplate;
                    setPreviewTemplate(null);
                    createProjectFromTemplate(t, 'Similar');
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  Create Similar
                </button>
                <button
                  onClick={() => {
                    const t = previewTemplate;
                    setPreviewTemplate(null);
                    createProjectFromTemplate(t);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
                >
                  Use Template
                </button>
              </div>
            </div>
            <div className="max-h-[65vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <WebsitePreview website={previewTemplate.website} viewport="desktop" />
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
};
