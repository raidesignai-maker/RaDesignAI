import React, { useState } from 'react';
import { Check, Copy, Download, Archive } from 'lucide-react';
import { ProjectRecord } from '../types';
import {
  downloadTextFile,
  exportProjectZip,
  generateWebsiteCss,
  generateWebsiteHtml,
  generateWebsiteJs,
} from '../utils/codeExporter';
import { useApp } from '../context/AppContext';

interface CodeViewPanelProps {
  project: ProjectRecord;
}

export const CodeViewPanel: React.FC<CodeViewPanelProps> = ({ project }) => {
  const { settings, addToast } = useApp();
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js' | 'json'>('html');
  const [copied, setCopied] = useState(false);

  const html = generateWebsiteHtml(project.website);
  const css = generateWebsiteCss(project.website);
  const js = generateWebsiteJs(project.website);
  const json = JSON.stringify(project, null, 2);

  const contentMap = { html, css, js, json };
  const filenameMap = {
    html: 'index.html',
    css: 'styles.css',
    js: 'script.js',
    json: 'project.json',
  };

  const currentCode = contentMap[activeTab];
  const lines = currentCode.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      addToast({ title: `Copied ${filenameMap[activeTab]}`, type: 'success' });
    } catch {
      addToast({ title: 'Clipboard unavailable', type: 'warning' });
    }
  };

  const handleZip = async () => {
    const res = await exportProjectZip(project);
    if (res.ok) {
      addToast({ title: 'ZIP exported', message: res.filename, type: 'success' });
    } else {
      addToast({ title: 'ZIP export unavailable', message: res.error, type: 'error' });
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900">
        <div className="flex items-center gap-1">
          {(
            [
              ['html', 'index.html'],
              ['css', 'styles.css'],
              ['js', 'script.js'],
              ['json', 'project.json'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors ${
                activeTab === key
                  ? 'bg-[#0F3D6E] text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-700 text-xs text-slate-200 hover:bg-slate-800"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(filenameMap[activeTab], currentCode)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-700 text-xs text-slate-200 hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            Download {filenameMap[activeTab]}
          </button>
          <button
            type="button"
            onClick={handleZip}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#15803D] text-xs font-semibold text-white hover:opacity-90"
          >
            <Archive className="w-3.5 h-3.5" />
            Export ZIP
          </button>
        </div>
      </div>

      <div className="max-h-[600px] overflow-auto p-4 font-mono text-xs leading-relaxed">
        {lines.map((line, idx) => (
          <div key={idx} className="flex">
            {settings.showCodeLineNumbers && (
              <span className="w-10 shrink-0 select-none text-slate-600 text-right pr-4 tabular-nums">
                {idx + 1}
              </span>
            )}
            <span className="whitespace-pre text-slate-200">{line || ' '}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
