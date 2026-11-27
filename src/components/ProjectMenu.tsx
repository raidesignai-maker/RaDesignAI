import React, { useState } from 'react';
import {
  Archive,
  Copy,
  Download,
  Edit3,
  FilePlus,
  MoreVertical,
  Save,
  Settings,
  Share2,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  downloadTextFile,
  exportProjectZip,
  generateWebsiteCss,
  generateWebsiteHtml,
  generateWebsiteJs,
} from '../utils/codeExporter';
import { Modal } from './Modal';

export const ProjectMenu: React.FC = () => {
  const {
    activeProject,
    createBlankProject,
    renameProject,
    duplicateProject,
    saveActiveProject,
    deleteProject,
    updateActiveWebsite,
    addToast,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [modalMode, setModalMode] = useState<null | 'rename' | 'download' | 'share' | 'settings'>(null);
  const [nameInput, setNameInput] = useState(activeProject.name);
  const [categoryInput, setCategoryInput] = useState(activeProject.website.category);
  const [taglineInput, setTaglineInput] = useState(activeProject.website.tagline);

  const handleExportZip = async () => {
    setOpen(false);
    const res = await exportProjectZip(activeProject);
    if (res.ok) {
      addToast({ title: 'ZIP archive exported', message: res.filename, type: 'success' });
    } else {
      addToast({ title: 'ZIP export failed', message: res.error, type: 'error' });
    }
  };

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/#preview`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      addToast({ title: 'Preview link copied', message: shareUrl, type: 'success' });
    } catch {
      addToast({ title: 'Link ready', message: shareUrl, type: 'info' });
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Project menu"
        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1.5 z-30 text-xs">
            <button
              onClick={() => {
                setOpen(false);
                createBlankProject();
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <FilePlus className="w-3.5 h-3.5" />
              New Project
            </button>
            <button
              onClick={() => {
                setOpen(false);
                setNameInput(activeProject.name);
                setModalMode('rename');
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Rename Project
            </button>
            <button
              onClick={() => {
                setOpen(false);
                duplicateProject(activeProject.id);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Copy className="w-3.5 h-3.5" />
              Duplicate Project
            </button>
            <button
              onClick={() => {
                setOpen(false);
                saveActiveProject();
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Save className="w-3.5 h-3.5" />
              Save Project
            </button>
            <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
            <button
              onClick={() => {
                setOpen(false);
                setModalMode('download');
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              Download Project
            </button>
            <button
              onClick={handleExportZip}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Archive className="w-3.5 h-3.5" />
              Export ZIP
            </button>
            <button
              onClick={() => {
                setOpen(false);
                setModalMode('share');
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share Project
            </button>
            <button
              onClick={() => {
                setOpen(false);
                setCategoryInput(activeProject.website.category);
                setTaglineInput(activeProject.website.tagline);
                setModalMode('settings');
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Settings className="w-3.5 h-3.5" />
              Project Settings
            </button>
            <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
            <button
              onClick={() => {
                setOpen(false);
                deleteProject(activeProject.id);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Project
            </button>
          </div>
        </>
      )}

      {/* Rename Modal */}
      <Modal
        open={modalMode === 'rename'}
        onClose={() => setModalMode(null)}
        title="Rename Project"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            renameProject(activeProject.id, nameInput);
            setModalMode(null);
          }}
          className="space-y-4"
        >
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            required
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-sm font-semibold"
            >
              Save Name
            </button>
          </div>
        </form>
      </Modal>

      {/* Download Options Modal */}
      <Modal
        open={modalMode === 'download'}
        onClose={() => setModalMode(null)}
        title="Download & Export Project"
        subtitle="Export standalone source files or a complete bundled ZIP archive."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() =>
              downloadTextFile('index.html', generateWebsiteHtml(activeProject.website), 'text/html')
            }
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-left hover:border-[#0F3D6E]"
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">HTML (index.html)</p>
            <p className="text-xs text-slate-500 mt-0.5">Semantic markup structure</p>
          </button>
          <button
            onClick={() =>
              downloadTextFile('styles.css', generateWebsiteCss(activeProject.website), 'text/css')
            }
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-left hover:border-[#0F3D6E]"
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">CSS (styles.css)</p>
            <p className="text-xs text-slate-500 mt-0.5">Theme tokens & responsive layout</p>
          </button>
          <button
            onClick={() =>
              downloadTextFile('script.js', generateWebsiteJs(activeProject.website), 'application/javascript')
            }
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-left hover:border-[#0F3D6E]"
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">JavaScript (script.js)</p>
            <p className="text-xs text-slate-500 mt-0.5">Form & scroll interactions</p>
          </button>
          <button
            onClick={() =>
              downloadTextFile('project.json', JSON.stringify(activeProject, null, 2), 'application/json')
            }
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-left hover:border-[#0F3D6E]"
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Project JSON</p>
            <p className="text-xs text-slate-500 mt-0.5">Portable RaiDesign-AI schema</p>
          </button>
        </div>
        <button
          onClick={handleExportZip}
          className="mt-4 w-full py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95"
        >
          <Archive className="w-4 h-4" />
          Download Complete Project ZIP
        </button>
      </Modal>

      {/* Share Modal */}
      <Modal
        open={modalMode === 'share'}
        onClose={() => setModalMode(null)}
        title="Share Project (Demo Mode)"
        subtitle="Preview link and publishing readiness."
      >
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            In Demo Mode, projects are stored locally in your browser. Connecting a cloud database and publishing host enables public custom domains.
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={`${window.location.origin}/#preview`}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
            >
              Copy Link
            </button>
          </div>
        </div>
      </Modal>

      {/* Project Settings Modal */}
      <Modal
        open={modalMode === 'settings'}
        onClose={() => setModalMode(null)}
        title="Project Settings"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateActiveWebsite(
              {
                ...activeProject.website,
                category: categoryInput,
                tagline: taglineInput,
              },
              'Updated project metadata'
            );
            addToast({ title: 'Project settings updated', type: 'success' });
            setModalMode(null);
          }}
          className="space-y-4 text-sm"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Category</label>
            <input
              type="text"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Site Tagline</label>
            <input
              type="text"
              value={taglineInput}
              onChange={(e) => setTaglineInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white font-semibold"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
