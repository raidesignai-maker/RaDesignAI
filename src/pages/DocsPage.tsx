import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

const DOC_SECTIONS = [
  {
    id: 'getting-started',
    title: '01. Getting Started with RaiDesign-AI',
    summary: 'How to generate your first website, portal, or dashboard from natural language.',
    body: [
      'Enter a descriptive prompt on the Landing Page or Home Dashboard—for example, "Create a school management portal" or "Create a SaaS dashboard".',
      'RaiDesign-AI opens the Website Builder Workspace with an AI Chat & Editing panel on the left (40%) and an interactive Live Website Preview on the right (60%).',
      'If a server-side Gemini API key is configured, generations use live AI; otherwise, you can generate immediately in Demo Mode without losing your prompt.',
    ],
  },
  {
    id: 'editing',
    title: '02. Visual Editing & Section Controls',
    summary: 'Edit text, colors, fonts, spacing, layouts, images, buttons, and navigation links.',
    body: [
      'Toggle Edit Mode in the workspace toolbar or switch to the Visual Editor tab on the left panel.',
      'Click any section in the preview to edit its heading, subtitle, layout (Split, Grid, Centered, List), kicker text, images, and action buttons.',
      'Use the floating controls on each section to move it up or down, duplicate it, or remove it. You can also regenerate a single selected section using a targeted AI prompt.',
    ],
  },
  {
    id: 'files-export',
    title: '03. File Uploads & ZIP Code Export',
    summary: 'Attach brand assets and export complete HTML, CSS, JavaScript, JSON, or ZIP packages.',
    body: [
      'Supported upload formats include PNG, JPG, JPEG, SVG, WEBP, PDF, and TXT. Uploaded images can be applied directly to your website sections.',
      'Switch to Code View in the workspace to inspect and copy index.html, styles.css, script.js, and project.json.',
      'Click Download ZIP in the workspace toolbar or Project Menu to bundle all generated source files and README.md into a downloadable archive.',
    ],
  },
  {
    id: 'modules-templates',
    title: '04. Using Templates, Components & AI Modules',
    summary: 'Jumpstart projects with 15 category templates and 12 specialized AI modules.',
    body: [
      'Browse the Templates Gallery across 15 categories including Business, Portfolio, E-commerce, Education, SaaS, Dashboard, Restaurant, Real Estate, and Admin Portal.',
      'Visit AI Tools / Modules to select specialized system focus modes—such as the Website Color & Theme Assistant or Responsive Design Assistant—all powered by the same unified engine.',
    ],
  },
  {
    id: 'backend-readiness',
    title: '05. Demo Mode & Backend Readiness',
    summary: 'Understanding local demo storage and future database, auth, and publishing integration.',
    body: [
      'Authentication, project storage, history snapshots, and credit logs currently run locally in Demo Mode so the entire studio works immediately.',
      'The service layer separates storage, AI generation proxy routes (/api/ai/generate), and export utilities so you can plug in a cloud database, OAuth provider, or custom domain publisher cleanly.',
    ],
  },
];

export const DocsPage: React.FC = () => {
  const { navigate } = useApp();
  const [query, setQuery] = useState('');

  const filtered = DOC_SECTIONS.filter(
    (s) =>
      !query.trim() ||
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      s.summary.toLowerCase().includes(query.toLowerCase()) ||
      s.body.some((p) => p.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <AppShell pageTitle="Help & Documentation">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              RaiDesign-AI Documentation
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Guides for prompting, visual editing, responsive previewing, and exporting code.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((doc) => (
            <article
              key={doc.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
            >
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {doc.title}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#0F3D6E] dark:text-blue-400">
                {doc.summary}
              </p>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-disc pl-5">
                {doc.body.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Ready to try building?
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jump back into the Website Builder Workspace or browse 15 ready-made templates.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate('templates')}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Templates
            </button>
            <button
              onClick={() => navigate('workspace')}
              className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
