import React, { useState } from 'react';
import {
  Archive,
  Code2,
  Edit3,
  Eye,
  FolderOpen,
  Maximize2,
  MessageSquare,
  Monitor,
  RefreshCw,
  Save,
  Smartphone,
  Sliders,
  Tablet,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ChatPanel } from '../components/ChatPanel';
import { SectionEditorPanel } from '../components/SectionEditorPanel';
import { FilePanel } from '../components/FilePanel';
import { WebsitePreview } from '../components/WebsitePreview';
import { CodeViewPanel } from '../components/CodeViewPanel';
import { ProjectMenu } from '../components/ProjectMenu';
import { ACCENT_COLORS, useApp } from '../context/AppContext';
import { ViewportMode } from '../types';
import { exportProjectZip } from '../utils/codeExporter';

export const WorkspacePage: React.FC = () => {
  const {
    activeProject,
    updateActiveWebsite,
    saveActiveProject,
    renameProject,
    navigate,
    settings,
    addToast,
  } = useApp();

  const [leftTab, setLeftTab] = useState<'chat' | 'edit' | 'files'>('chat');
  const [mobileView, setMobileView] = useState<'chat' | 'preview'>('preview');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [rightMode, setRightMode] = useState<'preview' | 'code'>('preview');
  const [editMode, setEditMode] = useState<boolean>(false);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    activeProject.website.sections[0]?.id || null
  );
  const [reloadNonce, setReloadNonce] = useState(0);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(activeProject.name);

  const accent = ACCENT_COLORS[settings.accentColor];

  const handleMoveSection = (sectionId: string, dir: 'up' | 'down') => {
    const secs = [...activeProject.website.sections];
    const idx = secs.findIndex((s) => s.id === sectionId);
    const swap = dir === 'up' ? idx - 1 : idx + 1;
    if (swap < 0 || swap >= secs.length) return;
    [secs[idx], secs[swap]] = [secs[swap], secs[idx]];
    updateActiveWebsite({ ...activeProject.website, sections: secs }, 'Reordered sections');
  };

  const handleDuplicateSection = (sectionId: string) => {
    const secs = [...activeProject.website.sections];
    const idx = secs.findIndex((s) => s.id === sectionId);
    if (idx === -1) return;
    const copy = {
      ...JSON.parse(JSON.stringify(secs[idx])),
      id: `sec-${Date.now()}`,
      title: `${secs[idx].title} (Copy)`,
    };
    secs.splice(idx + 1, 0, copy);
    updateActiveWebsite({ ...activeProject.website, sections: secs }, 'Duplicated section');
    setSelectedSectionId(copy.id);
  };

  const handleDeleteSection = (sectionId: string) => {
    if (activeProject.website.sections.length <= 1) {
      addToast({ title: 'Keep at least one section', type: 'warning' });
      return;
    }
    const next = activeProject.website.sections.filter((s) => s.id !== sectionId);
    updateActiveWebsite({ ...activeProject.website, sections: next }, 'Removed section');
    setSelectedSectionId(next[0]?.id || null);
  };

  const handleApplyImageToHero = (dataUrl: string, filename: string) => {
    const hero = activeProject.website.sections[0];
    if (!hero) return;
    const nextSecs = activeProject.website.sections.map((s, idx) =>
      idx === 0 ? { ...s, imageUrl: dataUrl } : s
    );
    updateActiveWebsite(
      { ...activeProject.website, sections: nextSecs },
      `Applied ${filename} to hero section`
    );
    addToast({ title: 'Image applied to hero', message: filename, type: 'success' });
  };

  const handleDownloadZip = async () => {
    const res = await exportProjectZip(activeProject);
    if (res.ok) {
      addToast({ title: 'Project ZIP downloaded', message: res.filename, type: 'success' });
    } else {
      addToast({ title: 'ZIP export failed', message: res.error, type: 'error' });
    }
  };

  return (
    <AppShell pageTitle="Website Builder Workspace" fullBleed>
      {/* Workspace Top Toolbar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Project Name */}
        <div className="flex items-center gap-2.5 min-w-0">
          {editingTitle ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (titleDraft.trim()) renameProject(activeProject.id, titleDraft.trim());
                setEditingTitle(false);
              }}
            >
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={() => {
                  if (titleDraft.trim()) renameProject(activeProject.id, titleDraft.trim());
                  setEditingTitle(false);
                }}
                autoFocus
                className="px-2 py-1 text-sm font-bold rounded border border-[#0F3D6E] bg-white dark:bg-slate-900"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTitleDraft(activeProject.name);
                setEditingTitle(true);
              }}
              title="Click to rename project"
              className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white hover:text-[#0F3D6E] truncate max-w-[220px]"
            >
              {activeProject.name}
            </button>
          )}
          <span className="hidden sm:inline text-xs text-slate-400">·</span>
          <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {activeProject.website.category}
          </span>
        </div>

        {/* Preview & Action Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Viewport Mode Switcher */}
          <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(
              [
                ['desktop', Monitor, 'Desktop'],
                ['tablet', Tablet, 'Tablet'],
                ['mobile', Smartphone, 'Mobile'],
              ] as const
            ).map(([mode, Icon, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewport(mode)}
                title={`${label} Preview`}
                className={`p-1.5 rounded-md transition-colors ${
                  viewport === mode
                    ? 'bg-white dark:bg-slate-900 text-[#0F3D6E] dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            title="Reload preview"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !editMode;
              setEditMode(next);
              if (next) {
                setRightMode('preview');
                setLeftTab('edit');
              }
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              editMode
                ? 'border-[#D99B06] bg-[#D99B06]/15 text-slate-900 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{editMode ? 'Editing On' : 'Edit Mode'}</span>
          </button>

          <button
            type="button"
            onClick={() => setRightMode((m) => (m === 'preview' ? 'code' : 'preview'))}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              rightMode === 'code'
                ? 'border-[#0F3D6E] bg-[#0F3D6E]/10 text-[#0F3D6E] dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {rightMode === 'code' ? <Eye className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{rightMode === 'code' ? 'Live Preview' : 'Code View'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('preview')}
            title="Full-Screen Preview"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Full Screen</span>
          </button>

          <button
            type="button"
            onClick={saveActiveProject}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadZip}
            style={{ backgroundColor: accent.hex }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
          >
            <Archive className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download ZIP</span>
          </button>

          <ProjectMenu />
        </div>
      </div>

      {/* Mobile Chat / Preview Tab Switcher */}
      <div className="lg:hidden grid grid-cols-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <button
          type="button"
          onClick={() => setMobileView('chat')}
          className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 ${
            mobileView === 'chat'
              ? 'border-[#0F3D6E] text-[#0F3D6E] dark:text-blue-400'
              : 'border-transparent text-slate-500'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          AI Chat &amp; Edit
        </button>
        <button
          type="button"
          onClick={() => setMobileView('preview')}
          className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 ${
            mobileView === 'preview'
              ? 'border-[#0F3D6E] text-[#0F3D6E] dark:text-blue-400'
              : 'border-transparent text-slate-500'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          Website Preview
        </button>
      </div>

      {/* Main Split Workspace (40% Left / 60% Right on Desktop) */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Left Panel (~40%) */}
        <div
          className={`${
            mobileView === 'chat' ? 'flex' : 'hidden'
          } lg:flex flex-col w-full lg:w-[40%] lg:max-w-[520px] lg:min-w-[360px] border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 h-[calc(100vh-8.5rem)] lg:h-[calc(100vh-7.25rem)]`}
        >
          {/* Left Sub-Navigation */}
          <div className="px-3 pt-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1">
            {(
              [
                ['chat', 'AI Chat', MessageSquare],
                ['edit', 'Visual Editor', Sliders],
                ['files', `Files (${activeProject.files.length})`, FolderOpen],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setLeftTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  leftTab === id
                    ? 'border-[#0F3D6E] text-[#0F3D6E] dark:text-blue-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 overflow-hidden">
            {leftTab === 'chat' && <ChatPanel />}
            {leftTab === 'edit' && (
              <div className="h-full overflow-y-auto p-4">
                <SectionEditorPanel
                  website={activeProject.website}
                  selectedSectionId={selectedSectionId}
                  onSelectSection={(id) => {
                    setSelectedSectionId(id);
                    setEditMode(true);
                  }}
                  onUpdateWebsite={updateActiveWebsite}
                />
              </div>
            )}
            {leftTab === 'files' && (
              <div className="h-full overflow-y-auto p-4">
                <FilePanel onApplyImageToHero={handleApplyImageToHero} />
              </div>
            )}
          </div>
        </div>

        {/* Right Panel (~60%) */}
        <div
          className={`${
            mobileView === 'preview' ? 'flex' : 'hidden'
          } lg:flex flex-col flex-1 min-w-0 bg-slate-100/80 dark:bg-slate-900/60 h-[calc(100vh-8.5rem)] lg:h-[calc(100vh-7.25rem)] overflow-y-auto p-4 sm:p-6`}
        >
          {rightMode === 'code' ? (
            <CodeViewPanel project={activeProject} />
          ) : (
            <WebsitePreview
              website={activeProject.website}
              viewport={viewport}
              editMode={editMode}
              selectedSectionId={selectedSectionId}
              onSelectSection={(id) => {
                setSelectedSectionId(id);
                setLeftTab('edit');
              }}
              onMoveSection={handleMoveSection}
              onDuplicateSection={handleDuplicateSection}
              onDeleteSection={handleDeleteSection}
              reloadNonce={reloadNonce}
            />
          )}
        </div>
      </div>
    </AppShell>
  );
};
