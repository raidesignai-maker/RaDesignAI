import React, { useMemo, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const HistoryPage: React.FC = () => {
  const { history, projects, restoreHistorySnapshot } = useApp();
  const [projectFilter, setProjectFilter] = useState('all');

  const filtered = useMemo(() => {
    if (projectFilter === 'all') return history;
    return history.filter((h) => h.projectId === projectFilter);
  }, [history, projectFilter]);

  return (
    <AppShell pageTitle="Project History">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              Activity &amp; Version Snapshots
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Restore any previous website generation or manual edit checkpoint into the workspace.
            </p>
          </div>

          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
            <History className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No history entries recorded for this filter yet.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.projectName}
                    </span>
                    <span>·</span>
                    <span className="capitalize">{item.actionType}</span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{item.summary}</p>
                </div>

                {item.snapshotWebsite && (
                  <button
                    type="button"
                    onClick={() => restoreHistorySnapshot(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0F3D6E] hover:text-[#0F3D6E] whitespace-nowrap self-start sm:self-center"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore Snapshot
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};
