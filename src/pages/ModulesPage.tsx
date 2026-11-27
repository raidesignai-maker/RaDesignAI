import React from 'react';
import { AppShell } from '../components/AppShell';
import { ModuleCard } from '../components/ModuleCard';
import { AI_MODULES } from '../data/modules';
import { useApp } from '../context/AppContext';

export const ModulesPage: React.FC = () => {
  const { openModuleInWorkspace } = useApp();

  return (
    <AppShell pageTitle="AI Tools & Modules">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="max-w-2xl">
          <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
            12 Specialized AI Website &amp; Portal Modules
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            All modules run through RaiDesign-AI’s unified generation engine—tailoring system
            instructions for full-site creation, dashboards, storefronts, UI/UX audits, or color
            themes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {AI_MODULES.map((mod) => (
            <ModuleCard
              key={mod.id}
              module={mod}
              onOpen={(m) => openModuleInWorkspace(m.id)}
            />
          ))}
        </div>
      </div>
    </AppShell>
  );
};
