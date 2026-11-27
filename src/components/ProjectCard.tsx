import React, { useState } from 'react';
import { Copy, Edit3, ExternalLink, Trash2 } from 'lucide-react';
import { ProjectRecord } from '../types';

interface ProjectCardProps {
  project: ProjectRecord;
  onOpen: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(project.name);

  const formattedDate = new Date(project.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftName.trim()) {
      onRename(project.id, draftName.trim());
    }
    setEditingName(false);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md">
      {/* Mini Live Schematic */}
      <button
        type="button"
        onClick={() => onOpen(project.id)}
        className="text-left w-full p-4 border-b border-slate-200 dark:border-slate-800 transition-colors"
        style={{ backgroundColor: project.website.theme.surfaceColor }}
      >
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-xs font-bold truncate"
            style={{ color: project.website.theme.primaryColor }}
          >
            {project.website.brandName}
          </span>
          <span className="text-[11px] text-slate-500 tabular-nums">
            {project.website.sections.length} sections
          </span>
        </div>
        <p
          className="text-sm font-display font-bold line-clamp-2 leading-snug"
          style={{ color: project.website.theme.textColor === '#F8FAFC' ? '#0F172A' : project.website.theme.textColor }}
        >
          {project.website.sections[0]?.title || project.name}
        </p>
        <div className="mt-3 flex gap-1.5">
          <span
            className="h-1.5 w-10 rounded-full"
            style={{ backgroundColor: project.website.theme.primaryColor }}
          />
          <span
            className="h-1.5 w-6 rounded-full"
            style={{ backgroundColor: project.website.theme.secondaryColor }}
          />
          <span
            className="h-1.5 w-6 rounded-full"
            style={{ backgroundColor: project.website.theme.accentColor }}
          />
        </div>
      </button>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {project.category} · Updated {formattedDate}
          </p>

          {editingName ? (
            <form onSubmit={handleRenameSubmit} className="mt-1.5 flex gap-1.5">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                autoFocus
                onBlur={handleRenameSubmit}
                className="flex-1 px-2 py-1 text-sm font-semibold rounded border border-[#0F3D6E] bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </form>
          ) : (
            <h3 className="mt-1 font-display font-bold text-base text-slate-900 dark:text-slate-100 truncate">
              {project.name}
            </h3>
          )}

          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
            {project.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpen(project.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95 whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Workspace
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setDraftName(project.name);
                setEditingName(true);
              }}
              title="Rename project"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(project.id)}
              title="Duplicate project"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project.id)}
              title="Delete project"
              className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
