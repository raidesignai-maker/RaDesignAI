import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Layers, MonitorPlay, Code2, Archive } from 'lucide-react';
import { Header } from '../components/Header';
import { Navigation } from '../components/Navigation';
import { PromptBox } from '../components/PromptBox';
import { TemplateCard } from '../components/TemplateCard';
import { WebsitePreview } from '../components/WebsitePreview';
import { Modal } from '../components/Modal';
import { BrandLogo } from '../components/BrandLogo';
import { TEMPLATES_GALLERY } from '../data/templates';
import { ACCENT_COLORS, useApp } from '../context/AppContext';
import { TemplateItem } from '../types';

export const LandingPage: React.FC = () => {
  const { navigate, createProjectFromTemplate, settings, openModuleInWorkspace } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const accent = ACCENT_COLORS[settings.accentColor];

  const featuredTemplates = TEMPLATES_GALLERY.slice(0, 4);
  const galleryExamples = [
    TEMPLATES_GALLERY[0], // Business
    TEMPLATES_GALLERY[2], // E-commerce
    TEMPLATES_GALLERY[5], // Dashboard / Transit Portal
    TEMPLATES_GALLERY[6], // Restaurant
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Header variant="landing" onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <Navigation open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Hero Section with Prompt Box as Focal Anchor */}
      <section className="relative overflow-hidden bg-studio-grid border-b border-slate-200 dark:border-slate-800">
        {/* Subtle restrained 4-color architectural accent rule at top */}
        <div className="grid grid-cols-4 h-1 w-full">
          <div className="bg-[#0F3D6E]" />
          <div className="bg-[#C82333]" />
          <div className="bg-[#D99B06]" />
          <div className="bg-[#15803D]" />
        </div>

        {/* Subtle radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full opacity-20 dark:opacity-15 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(15,61,110,0.45) 0%, rgba(217,155,6,0.22) 55%, transparent 75%)',
          }}
        />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-xs sm:text-sm font-semibold text-[#0F3D6E] dark:text-blue-400 tracking-wide mb-4">
              AI Website &amp; Portal Designer · Websites · Dashboards · Stores
            </p>
            <h1
              style={{ textWrap: 'balance' }}
              className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] max-w-4xl mx-auto"
            >
              Turn Your Ideas Into Beautiful Websites With AI
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Describe a business website, customer portal, SaaS dashboard, or online store in plain
              language. Edit every section visually and export clean HTML, CSS, JavaScript, or ZIP
              packages.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 max-w-3xl mx-auto text-left"
          >
            <PromptBox mode="landing" isNewProject={true} />
          </motion.div>

          {/* Studio Showcase Frame */}
          <div className="mt-14 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden text-left">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C82333]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D99B06]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                RaiDesign-AI Studio Workspace
              </span>
              <button
                onClick={() => navigate('workspace')}
                style={{ color: accent.hex }}
                className="text-xs font-semibold hover:underline dark:text-blue-400 whitespace-nowrap"
              >
                Open Workspace →
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                    Split Chat &amp; Live Canvas Editing
                  </h2>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Refine copy, swap palettes, reorder sections, inspect responsive tablet and
                    mobile viewports, or view generated source code side by side.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#15803D] shrink-0" />
                      15+ multi-section industry templates included
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#15803D] shrink-0" />
                      12 specialized AI website &amp; theme modules
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#15803D] shrink-0" />
                      Instant Demo Mode + server-side Gemini AI support
                    </li>
                  </ul>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2.5">
                  <button
                    onClick={() => navigate('workspace')}
                    style={{ backgroundColor: accent.hex }}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-white hover:opacity-95"
                  >
                    Launch Builder
                  </button>
                  <button
                    onClick={() => navigate('dashboard')}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
              <div className="lg:col-span-7 bg-slate-100 dark:bg-slate-900">
                <img
                  src="/src/assets/images/hero_studio_showcase_1795770790537.jpg"
                  alt="RaiDesign-AI Studio Workstation Preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-64 lg:h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Website Templates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">
              Featured Starting Points
            </p>
            <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Featured Website Templates
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-xl">
              Start directly from a professionally structured layout and customize every section in
              the workspace.
            </p>
          </div>
          <button
            onClick={() => navigate('templates')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            Browse All 15 Templates
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredTemplates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              onPreview={(t) => setPreviewTemplate(t)}
              onUse={(t) => createProjectFromTemplate(t)}
              onCreateSimilar={(t) => createProjectFromTemplate(t, 'Variation')}
            />
          ))}
        </div>
      </section>

      {/* Capabilities & Features Section */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#C82333] dark:text-red-400">
              Built for Web Architects
            </p>
            <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Everything Required to Design, Edit &amp; Export
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: '01',
                title: 'Natural-Language Builder',
                desc: 'Generate structured business sites, dashboards, portals, and e-commerce storefronts from plain descriptions.',
                icon: MonitorPlay,
                color: '#0F3D6E',
              },
              {
                num: '02',
                title: 'Granular Section Editing',
                desc: 'Edit headings, fonts, spacing, colors, images, buttons, and navigation links—or regenerate one section at a time.',
                icon: Layers,
                color: '#D99B06',
              },
              {
                num: '03',
                title: 'Live Code & Responsive Modes',
                desc: 'Switch seamlessly between Desktop, Tablet, and Mobile viewports and inspect clean HTML, CSS, and JavaScript.',
                icon: Code2,
                color: '#15803D',
              },
              {
                num: '04',
                title: 'Complete ZIP & JSON Export',
                desc: 'Package standalone HTML, CSS, JS, and portable project JSON into a ready-to-deploy ZIP archive.',
                icon: Archive,
                color: '#C82333',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.num}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      {feat.num}.
                    </span>
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-white"
                      style={{ backgroundColor: feat.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Example Websites Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#15803D] dark:text-green-400">
              Example Output Gallery
            </p>
            <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Websites &amp; Portals Created in RaiDesign-AI
            </h2>
          </div>
          <button
            onClick={() => openModuleInWorkspace('website-generator')}
            className="text-sm font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            Try AI Website Generator →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {galleryExamples.map((ex) => (
            <div
              key={ex.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col sm:flex-row"
            >
              <div className="sm:w-56 shrink-0 bg-slate-100 dark:bg-slate-800">
                {ex.thumbnailImage ? (
                  <img
                    src={ex.thumbnailImage}
                    alt={ex.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-44 sm:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-44 sm:h-full p-5 flex flex-col justify-between bg-slate-900 text-white">
                    <span className="text-xs font-semibold text-amber-400">{ex.category}</span>
                    <div>
                      <p className="font-display font-bold text-lg">{ex.website.brandName}</p>
                      <p className="text-xs text-slate-300 mt-1">{ex.website.tagline}</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="p-5 flex flex-col justify-between flex-1">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {ex.category} · {ex.website.sections.length} sections
                  </p>
                  <h3 className="mt-1 font-display font-bold text-lg text-slate-900 dark:text-white">
                    {ex.name}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {ex.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => createProjectFromTemplate(ex)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
                  >
                    Open in Builder
                  </button>
                  <button
                    onClick={() => setPreviewTemplate(ex)}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Live Preview
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
              How RaiDesign-AI Works
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              From initial idea to production-ready code in three clear steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: 'Step 01',
                title: 'Describe Your Website or Portal',
                body: 'Enter a natural-language prompt, attach reference images or copy files, or pick from 15 industry templates.',
              },
              {
                step: 'Step 02',
                title: 'Refine Layout & Content Visually',
                body: 'Chat with AI modules or use the built-in section editor to change colors, typography, spacing, images, and navigation.',
              },
              {
                step: 'Step 03',
                title: 'Preview Responsively & Export',
                body: 'Verify Desktop, Tablet, and Mobile views, inspect generated HTML/CSS/JS, and download a complete ZIP project.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
              >
                <p className="font-mono text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">
                  {item.step}
                </p>
                <h3 className="mt-2 font-display font-bold text-lg text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <BrandLogo size="md" />
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Standalone AI Website &amp; Portal Designer built for modern web teams, agencies, and
              creators.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Workspace
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button onClick={() => navigate('dashboard')} className="hover:text-slate-900 dark:hover:text-white">
                  Home Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => navigate('multi-screen')} className="hover:text-slate-900 dark:hover:text-white">
                  Multi-Screen Designer
                </button>
              </li>
              <li>
                <button onClick={() => navigate('workspace')} className="hover:text-slate-900 dark:hover:text-white">
                  AI Website Builder
                </button>
              </li>
              <li>
                <button onClick={() => navigate('projects')} className="hover:text-slate-900 dark:hover:text-white">
                  My Projects
                </button>
              </li>
              <li>
                <button onClick={() => navigate('preview')} className="hover:text-slate-900 dark:hover:text-white">
                  Website Preview
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Libraries
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button onClick={() => navigate('templates')} className="hover:text-slate-900 dark:hover:text-white">
                  Templates Gallery
                </button>
              </li>
              <li>
                <button onClick={() => navigate('components')} className="hover:text-slate-900 dark:hover:text-white">
                  Components Library
                </button>
              </li>
              <li>
                <button onClick={() => navigate('modules')} className="hover:text-slate-900 dark:hover:text-white">
                  12 AI Modules
                </button>
              </li>
              <li>
                <button onClick={() => navigate('docs')} className="hover:text-slate-900 dark:hover:text-white">
                  Help &amp; Documentation
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Account
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button onClick={() => navigate('login')} className="hover:text-slate-900 dark:hover:text-white">
                  Login (Demo Mode)
                </button>
              </li>
              <li>
                <button onClick={() => navigate('signup')} className="hover:text-slate-900 dark:hover:text-white">
                  Create Demo Account
                </button>
              </li>
              <li>
                <button onClick={() => navigate('pricing')} className="hover:text-slate-900 dark:hover:text-white">
                  Pricing &amp; Plans
                </button>
              </li>
              <li>
                <button onClick={() => navigate('credits')} className="hover:text-slate-900 dark:hover:text-white">
                  Usage &amp; Credits
                </button>
              </li>
              <li>
                <button onClick={() => navigate('settings')} className="hover:text-slate-900 dark:hover:text-white">
                  Settings
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 RaiDesign-AI. All rights reserved.</p>
          <p>Demo mode active locally · Ready for backend integration</p>
        </div>
      </footer>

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
    </div>
  );
};
