import React, { useMemo, useState } from 'react';
import { Plus, Search, FolderKanban } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ProjectCard } from '../components/ProjectCard';
import { ACCENT_COLORS, useApp } from '../context/AppContext';

export const ProjectsPage: React.FC = () => {
  const {
    projects,
    openProject,
    renameProject,
    duplicateProject,
    deleteProject,
    createBlankProject,
    settings,
  } = useApp();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'name'>('recent');
  const accent = ACCENT_COLORS[settings.accentColor];

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects
      .filter((p) => {
        const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [projects, categoryFilter, search, sortBy]);

  return (
    <AppShell pageTitle="My Projects">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              Saved Websites &amp; Portals
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Stored locally in demo storage and structured for future cloud database sync.
            </p>
          </div>

          <button
            onClick={createBlankProject}
            style={{ backgroundColor: accent.hex }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white hover:opacity-95 whitespace-nowrap self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            New Website Project
          </button>
        </div>

        {/* Search, Filter, Sort Bar */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects by name, category, or prompt..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'name')}
              aria-label="Sort projects"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium"
            >
              <option value="recent">Recent Activity</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Grid or Empty State */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
            <FolderKanban className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              No matching projects found
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Adjust your search filter or start a fresh website project.
            </p>
            <button
              onClick={createBlankProject}
              className="mt-4 px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
            >
              Create New Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={(id) => openProject(id, 'workspace')}
                onRename={renameProject}
                onDuplicate={duplicateProject}
                onDelete={deleteProject}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};
