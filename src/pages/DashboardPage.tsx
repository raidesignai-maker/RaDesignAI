import React, { useState } from 'react';
import {
  ArrowRight,
  Cpu,
  CreditCard,
  FolderKanban,
  Layers,
  Plus,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PromptBox } from '../components/PromptBox';
import { ProjectCard } from '../components/ProjectCard';
import { TemplateCard } from '../components/TemplateCard';
import { Modal } from '../components/Modal';
import { WebsitePreview } from '../components/WebsitePreview';
import { ACCENT_COLORS, useApp } from '../context/AppContext';
import { TEMPLATES_GALLERY } from '../data/templates';
import { TemplateItem } from '../types';

export const DashboardPage: React.FC = () => {
  const {
    user,
    projects,
    credits,
    subscription,
    providersStatus,
    routerConfig,
    settings,
    openProject,
    createBlankProject,
    renameProject,
    duplicateProject,
    deleteProject,
    createProjectFromTemplate,
    navigate,
  } = useApp();

  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);

  const accent = ACCENT_COLORS[settings.accentColor];
  const remainingCredits = Math.max(0, credits.totalAllowance - credits.used);
  const usedPct =
    credits.totalAllowance > 0
      ? Math.min(100, Math.round((credits.used / credits.totalAllowance) * 100))
      : 0;

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  const featuredTemplates = TEMPLATES_GALLERY.slice(0, 4);
  const configuredProviders = providersStatus.filter((p) => p.configured);
  const lastLog = credits.logs[0];

  return (
    <AppShell pageTitle="Home Dashboard">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Welcome Header */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="h-1 w-full grid grid-cols-4">
            <span className="bg-[#0F3D6E]" />
            <span className="bg-[#C82333]" />
            <span className="bg-[#D99B06]" />
            <span className="bg-[#15803D]" />
          </div>
          <div className="p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <p className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">
                {subscription.planName} ·{' '}
                {user.authMode === 'google' ? 'Google Workspace Session' : 'Local Studio Session'}
              </p>
              <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                Welcome back, {user.isAuthenticated ? user.name : 'Creator'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Design responsive websites, customer portals, and dashboards with multi-provider AI
                routing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={createBlankProject}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Blank Project
              </button>
              <button
                type="button"
                onClick={() => navigate('multi-screen')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0F3D6E]/40 bg-blue-50/70 dark:bg-blue-950/30 text-xs font-semibold text-[#0F3D6E] dark:text-blue-300 hover:bg-blue-100/70 transition-colors"
              >
                <Layers className="w-4 h-4" />
                Multi-Screen Designer
              </button>
              <button
                type="button"
                onClick={() => navigate('workspace')}
                style={{ backgroundColor: accent.hex }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white hover:opacity-95 transition-opacity"
              >
                <Sparkles className="w-4 h-4" />
                Open AI Builder
              </button>
              <button
                type="button"
                onClick={() => navigate('pricing')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D99B06]/50 bg-amber-50/70 dark:bg-amber-950/20 text-xs font-semibold text-amber-900 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-950/40 transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-[#D99B06]" />
                Upgrade Plan
              </button>
            </div>
          </div>
        </section>

        {/* Focal Hero Grid: 8 cols Prompt Studio / 4 cols Credits & Plan */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                    Create a New Website or Portal
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Describe sections, industry, tone, and pages. Press Cmd/Ctrl + Enter to build.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('settings')}
                  className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0F3D6E] dark:hover:text-blue-400"
                >
                  {routerConfig?.routingMode === 'manual'
                    ? `Manual: ${routerConfig.preferredProvider}`
                    : 'Auto AI Routing'}{' '}
                  · {configuredProviders.length > 0 ? `${configuredProviders.length} live` : 'Demo mode'}
                </button>
              </div>
              <PromptBox mode="compact" isNewProject={true} />
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Try: “SaaS analytics portal with dark navigation” · “Modern architectural studio”
              </span>
              <button
                type="button"
                onClick={() => navigate('modules')}
                className="font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
              >
                Browse 12 AI Modules →
              </button>
            </div>
          </div>

          {/* Credits & Plan Summary Card */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  AI Credits &amp; Plan
                </p>
                <button
                  type="button"
                  onClick={() => navigate('credits')}
                  className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
                >
                  Usage Details
                </button>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display font-bold text-3xl text-slate-900 dark:text-white tabular-nums">
                  {remainingCredits.toLocaleString()}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  / {credits.totalAllowance.toLocaleString()} credits left
                </span>
              </div>

              <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${usedPct}%`, backgroundColor: accent.hex }}
                />
              </div>

              <dl className="mt-5 space-y-2.5 text-xs border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Active Plan</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {subscription.planName}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Credits Used</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white tabular-nums">
                    {credits.used.toLocaleString()} ({usedPct}%)
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Last Generation</dt>
                  <dd className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[160px]">
                    {lastLog ? lastLog.projectName : 'None yet'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate('pricing')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Buy Credits
              </button>
              <button
                type="button"
                onClick={() => navigate('billing')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Billing
              </button>
            </div>
          </div>
        </section>

        {/* Recent Projects */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <FolderKanban className="w-4 h-4 text-[#0F3D6E] dark:text-blue-400" />
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Recent Projects
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                ({projects.length} saved)
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('projects')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
            >
              Manage All Projects
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentProjects.map((proj) => (
              <ProjectCard
                key={proj.id}
                project={proj}
                onOpen={(id) => openProject(id, 'workspace')}
                onRename={renameProject}
                onDuplicate={duplicateProject}
                onDelete={deleteProject}
              />
            ))}
          </div>
        </section>

        {/* Quick-Start Templates */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-[#15803D] dark:text-green-400" />
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Curated Starter Templates
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('templates')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
            >
              Explore All 15 Templates
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredTemplates.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                onPreview={(t) => setPreviewTemplate(t)}
                onUse={(t) => createProjectFromTemplate(t)}
                onCreateSimilar={(t) => createProjectFromTemplate(t, 'Custom')}
              />
            ))}
          </div>
        </section>

        {/* Multi-Provider AI Architecture Summary */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-4 h-4 text-[#C82333] dark:text-red-400" />
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  8-Provider AI Routing Architecture
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Credentials stay exclusively on the Express backend; unconfigured providers fall
                  back cleanly to Demo Mode.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline shrink-0"
            >
              Configure AI Providers
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(providersStatus.length > 0
              ? providersStatus
              : [
                  { id: 'gemini', name: 'Google Gemini', configured: false, defaultModel: 'gemini-4-hydrogen' },
                  { id: 'openai', name: 'OpenAI / ChatGPT', configured: false, defaultModel: 'gpt-4o-mini' },
                  { id: 'deepseek', name: 'DeepSeek', configured: false, defaultModel: 'deepseek-chat' },
                  { id: 'anthropic', name: 'Anthropic Claude', configured: false, defaultModel: 'claude-3-5-haiku' },
                  { id: 'groq', name: 'Groq', configured: false, defaultModel: 'llama-3.3-70b' },
                  { id: 'openrouter', name: 'OpenRouter', configured: false, defaultModel: 'gemini-2.5-pro' },
                  { id: 'mistral', name: 'Mistral AI', configured: false, defaultModel: 'mistral-small' },
                  { id: 'qwen', name: 'Qwen AI', configured: false, defaultModel: 'qwen-plus' },
                ]
            ).map((prov) => (
              <div
                key={prov.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                    {prov.name}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      prov.configured ? 'bg-[#15803D]' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {prov.configured ? 'Configured' : 'Demo Fallback'}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400 dark:text-slate-500 truncate">
                  {prov.defaultModel}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Template Quick Preview Modal */}
      <Modal
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate?.name || 'Template Preview'}
        subtitle={previewTemplate ? `${previewTemplate.category} Template` : ''}
        maxWidthClass="max-w-5xl"
      >
        {previewTemplate && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">{previewTemplate.description}</p>
              <button
                type="button"
                onClick={() => {
                  const tpl = previewTemplate;
                  setPreviewTemplate(null);
                  createProjectFromTemplate(tpl);
                }}
                className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Use This Template
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <WebsitePreview website={previewTemplate.website} viewport="desktop" />
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
};
