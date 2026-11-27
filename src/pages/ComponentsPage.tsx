import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { COMPONENT_SNIPPETS } from '../data/componentsLibrary';
import { useApp } from '../context/AppContext';
import { ComponentSnippet, SiteSection } from '../types';

export const ComponentsPage: React.FC = () => {
  const { activeProject, updateActiveWebsite, navigate, addToast } = useApp();
  const [selectedCat, setSelectedCat] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(COMPONENT_SNIPPETS.map((c) => c.category)))],
    []
  );

  const filtered = COMPONENT_SNIPPETS.filter(
    (c) => selectedCat === 'All' || c.category === selectedCat
  );

  const handleInsertIntoWorkspace = (snippet: ComponentSnippet) => {
    const cloned: SiteSection = {
      ...JSON.parse(JSON.stringify(snippet.section)),
      id: `sec-${Date.now()}`,
    };
    updateActiveWebsite(
      {
        ...activeProject.website,
        sections: [...activeProject.website.sections, cloned],
      },
      `Inserted "${snippet.name}" from Components Library`
    );
    addToast({
      title: 'Component inserted',
      message: `Added "${snippet.name}" to ${activeProject.name}.`,
      type: 'success',
    });
    navigate('workspace');
  };

  return (
    <AppShell pageTitle="Components Library">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              Modular Website Sections &amp; UI Blocks
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Insert production-grade heroes, KPI strips, pricing tables, and forms directly into{' '}
              <strong>{activeProject.name}</strong>.
            </p>
          </div>
          <button
            onClick={() => navigate('workspace')}
            className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            Return to Active Workspace →
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCat === cat
                  ? 'bg-[#0F3D6E] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((snip) => (
            <div
              key={snip.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {snip.category} · {snip.section.type}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {snip.section.layout}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display font-bold text-base text-slate-900 dark:text-white">
                  {snip.name}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {snip.description}
                </p>

                {/* Live Mini Preview Box */}
                <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    {snip.section.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {snip.section.subtitle}
                  </p>
                  {snip.section.items.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {snip.section.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                        >
                          <p className="text-[11px] font-semibold truncate">{item.title}</p>
                          {(item.metric || item.price) && (
                            <p className="text-xs font-bold text-[#0F3D6E] dark:text-blue-400 mt-0.5 tabular-nums">
                              {item.metric || item.price}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleInsertIntoWorkspace(snip)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Insert Into Current Project
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
};
