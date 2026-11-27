import React, { useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Monitor,
  RefreshCw,
  Share2,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { WebsitePreview } from '../components/WebsitePreview';
import { useApp } from '../context/AppContext';
import { ViewportMode } from '../types';
import { exportProjectZip } from '../utils/codeExporter';

export const PreviewPage: React.FC = () => {
  const { activeProject, projects, openProject, navigate, addToast } = useApp();
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [reloadNonce, setReloadNonce] = useState(0);

  const handleZip = async () => {
    const res = await exportProjectZip(activeProject);
    if (res.ok) {
      addToast({ title: 'ZIP exported', message: res.filename, type: 'success' });
    } else {
      addToast({ title: 'ZIP export failed', message: res.error, type: 'error' });
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/#preview`;
    try {
      await navigator.clipboard.writeText(url);
      addToast({ title: 'Preview URL copied', message: url, type: 'success' });
    } catch {
      addToast({ title: 'Preview URL ready', message: url, type: 'info' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col">
      {/* Top Preview Control Bar */}
      <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate('workspace')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Workspace
          </button>

          <select
            value={activeProject.id}
            onChange={(e) => openProject(e.target.value, 'preview')}
            className="text-xs sm:text-sm font-semibold bg-transparent text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 max-w-[200px] truncate"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Viewport Controls */}
        <div className="hidden md:flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {(
            [
              ['desktop', Monitor, 'Desktop'],
              ['tablet', Tablet, 'Tablet'],
              ['mobile', Smartphone, 'Mobile'],
            ] as const
          ).map(([mode, Icon, label]) => (
            <button
              key={mode}
              onClick={() => setViewport(mode)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                viewport === mode
                  ? 'bg-white dark:bg-slate-900 text-[#0F3D6E] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setReloadNonce((n) => n + 1)}
            title="Reload preview"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleShare}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share
          </button>
          <button
            onClick={handleZip}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
          >
            <Archive className="w-3.5 h-3.5" />
            Export ZIP
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
        <WebsitePreview
          website={activeProject.website}
          viewport={viewport}
          reloadNonce={reloadNonce}
        />
      </main>
    </div>
  );
};
