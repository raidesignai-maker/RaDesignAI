import React, { useEffect, useState } from 'react';
import {
  Archive,
  Image as ImageIcon,
  Layers,
  Palette,
  Play,
  Sliders,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DesignConfigPanel } from '../components/multiscreen/DesignConfigPanel';
import { DesignVariationsView } from '../components/multiscreen/DesignVariationsModal';
import { MultiScreenCanvas } from '../components/multiscreen/MultiScreenCanvas';
import { ScreenInspectorPanel } from '../components/multiscreen/ScreenInspectorPanel';
import { DesignSystemPanel } from '../components/multiscreen/DesignSystemPanel';
import { PrototypePlayerModal } from '../components/multiscreen/PrototypePlayerModal';
import { useApp } from '../context/AppContext';
import { SiteSection } from '../types';
import {
  DesignConfig,
  DesignSystemSpec,
  DesignVariation,
  MultiScreenItem,
  MultiScreenProject,
  ScreenConnection,
} from '../types/multiScreen';
import { aiService } from '../services/aiService';
import { storageService } from '../services/storageService';
import {
  applyAiScreenEditDemo,
  applyDesignSystemToWebsite,
  buildAutoConnections,
  buildDesignSystemFromConfig,
  computeCanvasPosition,
  createNewBlankScreen,
  DEFAULT_DESIGN_CONFIG,
  generateDesignVariations,
  generateMultiScreenProjectDemo,
  recommendDesignConfig,
} from '../services/multiScreenGenerator';
import {
  exportAllScreenImagesZip,
  exportDesignSystemBundle,
  exportIndividualScreenHtml,
  exportIndividualScreenImage,
  exportMultiScreenProjectZip,
} from '../utils/multiScreenExporter';

type DesignerStage = 'configure' | 'variations' | 'canvas' | 'design-system';

function createInitialProject(): MultiScreenProject {
  const saved = storageService.loadMultiScreenProject();
  if (saved && Array.isArray(saved.screens) && saved.screens.length > 0) {
    return saved;
  }
  const ds = buildDesignSystemFromConfig(DEFAULT_DESIGN_CONFIG);
  const project = generateMultiScreenProjectDemo(DEFAULT_DESIGN_CONFIG, ds, null);
  project.variations = generateDesignVariations(DEFAULT_DESIGN_CONFIG, 3, 0);
  project.selectedVariationId = project.variations[0]?.id || null;
  return project;
}

export const MultiScreenDesignerPage: React.FC = () => {
  const { addToast, aiConfiguredOnServer } = useApp();

  const [project, setProject] = useState<MultiScreenProject>(createInitialProject);
  const [undoStack, setUndoStack] = useState<MultiScreenProject[]>([]);
  const [stage, setStage] = useState<DesignerStage>('configure');
  const [config, setConfig] = useState<DesignConfig>(() => project.config || DEFAULT_DESIGN_CONFIG);
  const [variations, setVariations] = useState<DesignVariation[]>(() =>
    project.variations?.length
      ? project.variations
      : generateDesignVariations(project.config || DEFAULT_DESIGN_CONFIG, 3, 0)
  );
  const [selectedVariationId, setSelectedVariationId] = useState<string | null>(
    () => project.selectedVariationId || null
  );
  const [selectedScreenId, setSelectedScreenId] = useState<string>(
    () => project.screens[0]?.id || ''
  );
  const [generationMode, setGenerationMode] = useState<'auto' | 'demo'>('demo');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditingAi, setIsEditingAi] = useState(false);
  const [heroAlternatives, setHeroAlternatives] = useState<SiteSection[]>([]);
  const [prototypeOpen, setPrototypeOpen] = useState(false);
  const [aiErrorBanner, setAiErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    storageService.saveMultiScreenProject(project);
  }, [project]);

  const commitProject = (next: MultiScreenProject, pushUndo = true) => {
    if (pushUndo) {
      setUndoStack((prev) => [JSON.parse(JSON.stringify(project)), ...prev].slice(0, 20));
    }
    const updated = { ...next, updatedAt: new Date().toISOString() };
    setProject(updated);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const [previous, ...rest] = undoStack;
    setUndoStack(rest);
    setProject(previous);
    if (!previous.screens.some((s) => s.id === selectedScreenId)) {
      setSelectedScreenId(previous.screens[0]?.id || '');
    }
    addToast({ title: 'Reverted last change', type: 'info' });
  };

  const handleAutoRecommend = () => {
    const rec = recommendDesignConfig(config.prompt, config.screenCount);
    setConfig(rec);
    addToast({
      title: 'AI Design Recommendations Applied',
      message: `${rec.designStyle} style · ${rec.layout} layout · ${rec.screenType}`,
      type: 'success',
    });
  };

  const handleExploreVariations = () => {
    const nextVars = generateDesignVariations(config, 3, 0);
    setVariations(nextVars);
    setSelectedVariationId(nextVars[0]?.id || null);
    setStage('variations');
  };

  const handleGenerateMoreVariations = () => {
    const extra = generateDesignVariations(config, 3, variations.length);
    setVariations((prev) => [...prev, ...extra]);
    addToast({ title: `Added ${extra.length} more design directions`, type: 'info' });
  };

  const buildMultiScreenProject = async (
    targetConfig: DesignConfig,
    targetDs: DesignSystemSpec,
    varId: string | null,
    varsList: DesignVariation[]
  ) => {
    setIsGenerating(true);
    setAiErrorBanner(null);

    if (generationMode === 'auto') {
      const aiRes = await aiService.generateMultiScreenSuite({
        prompt: targetConfig.prompt,
        screenCount: targetConfig.screenCount,
        designStyle: targetDs.style,
        layout: targetDs.layout,
        screenType: targetDs.screenType,
        colorTheme: targetConfig.colorTheme,
      });

      if (aiRes.ok && aiRes.screens && aiRes.screens.length > 0) {
        const screens: MultiScreenItem[] = aiRes.screens.map((s, idx) => ({
          id: `scr-ai-${idx}-${Date.now()}`,
          name: s.name,
          role: s.role,
          group: s.group,
          order: idx,
          position: computeCanvasPosition(idx),
          screenType: targetConfig.screenType,
          layout: targetDs.layout,
          website: applyDesignSystemToWebsite(s.website, targetDs),
        }));
        const nextProj: MultiScreenProject = {
          id: `msproj-${Date.now()}`,
          name: aiRes.projectName || 'AI Multi-Screen Suite',
          prompt: targetConfig.prompt,
          config: targetConfig,
          designSystem: targetDs,
          screens,
          connections: buildAutoConnections(screens),
          entryScreenId: screens[0]?.id || '',
          variations: varsList,
          selectedVariationId: varId,
          updatedAt: new Date().toISOString(),
        };
        commitProject(nextProj);
        setSelectedScreenId(screens[0]?.id || '');
        setIsGenerating(false);
        setStage('canvas');
        addToast({
          title: `Generated ${screens.length} screens via ${aiRes.provider || 'AI Router'}`,
          type: 'success',
        });
        return;
      }

      // Honest fallback to local demo synthesizer so Canvas/Preview NEVER breaks or goes blank
      setAiErrorBanner(
        `${aiRes.error || 'Live AI provider unavailable.'} Rendered complete screens using Local Multi-Screen Demo Mode.`
      );
    }

    const demoProj = generateMultiScreenProjectDemo(targetConfig, targetDs, varId);
    demoProj.variations = varsList;
    commitProject(demoProj);
    setSelectedScreenId(demoProj.screens[0]?.id || '');
    setIsGenerating(false);
    setStage('canvas');
    addToast({
      title: `Generated ${demoProj.screens.length} screens (Demo Mode)`,
      message: demoProj.name,
      type: 'success',
    });
  };

  const handleGenerateDirectly = async () => {
    const ds = buildDesignSystemFromConfig(config);
    const vars = generateDesignVariations(config, 3, 0);
    setVariations(vars);
    await buildMultiScreenProject(config, ds, vars[0]?.id || null, vars);
  };

  const handleApplyVariation = async (variation: DesignVariation) => {
    setSelectedVariationId(variation.id);
    await buildMultiScreenProject(
      config,
      variation.designSystem,
      variation.id,
      variations
    );
  };

  const selectedScreen =
    project.screens.find((s) => s.id === selectedScreenId) || project.screens[0];

  // Canvas manipulations
  const handleMoveScreenPosition = (id: string, pos: { x: number; y: number }) => {
    setProject((prev) => ({
      ...prev,
      screens: prev.screens.map((s) => (s.id === id ? { ...s, position: pos } : s)),
    }));
  };

  const handleReorderScreen = (id: string, direction: 'prev' | 'next') => {
    const idx = project.screens.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const swapIdx = direction === 'prev' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= project.screens.length) return;
    const copy = [...project.screens];
    const [moved] = copy.splice(idx, 1);
    copy.splice(swapIdx, 0, moved);
    const repositioned = copy.map((s, i) => ({
      ...s,
      order: i,
      position: computeCanvasPosition(i),
    }));
    commitProject({ ...project, screens: repositioned });
  };

  const handleRenameScreen = (id: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    commitProject({
      ...project,
      screens: project.screens.map((s) =>
        s.id === id ? { ...s, name: trimmed } : s
      ),
    });
  };

  const handleDuplicateScreen = (id: string) => {
    const src = project.screens.find((s) => s.id === id);
    if (!src) return;
    const copy: MultiScreenItem = {
      ...JSON.parse(JSON.stringify(src)),
      id: `scr-copy-${Date.now()}`,
      name: `${src.name} (Copy)`,
      order: project.screens.length,
      position: computeCanvasPosition(project.screens.length),
    };
    commitProject({ ...project, screens: [...project.screens, copy] });
    setSelectedScreenId(copy.id);
    addToast({ title: 'Screen duplicated', message: copy.name, type: 'success' });
  };

  const handleDeleteScreen = (id: string) => {
    if (project.screens.length <= 1) {
      addToast({ title: 'At least one screen is required', type: 'warning' });
      return;
    }
    const remaining = project.screens
      .filter((s) => s.id !== id)
      .map((s, i) => ({ ...s, order: i }));
    const remainingConns = project.connections.filter(
      (c) => c.fromScreenId !== id && c.toScreenId !== id
    );
    commitProject({
      ...project,
      screens: remaining,
      connections: remainingConns,
      entryScreenId: project.entryScreenId === id ? remaining[0].id : project.entryScreenId,
    });
    if (selectedScreenId === id) {
      setSelectedScreenId(remaining[0].id);
    }
  };

  const handleAddScreen = (name: string, group: string) => {
    const created = createNewBlankScreen(project, name, group);
    commitProject({ ...project, screens: [...project.screens, created] });
    setSelectedScreenId(created.id);
    addToast({ title: 'Screen added to canvas', message: name, type: 'success' });
  };

  const handleRunAiEdit = async (instruction: string, targetSectionId?: string) => {
    if (!selectedScreen) return;
    setIsEditingAi(true);
    setHeroAlternatives([]);

    // Try live AI router first when user chose AI Router and instruction isn't a batch/hero variant shortcut
    const isSpecialBatch =
      instruction.toLowerCase().includes('three') ||
      instruction.toLowerCase().includes('all screens') ||
      instruction.toLowerCase().includes('mobile version');

    if (generationMode === 'auto' && !isSpecialBatch && aiConfiguredOnServer) {
      const res = await aiService.generateWebsite({
        prompt: instruction,
        taskCategory: targetSectionId ? 'section-edit' : 'theme-refinement',
        currentWebsite: selectedScreen.website,
        targetSectionId,
      });
      if (res.ok && res.website) {
        const nextScreens = project.screens.map((s) =>
          s.id === selectedScreen.id ? { ...s, website: res.website! } : s
        );
        commitProject({ ...project, screens: nextScreens });
        setIsEditingAi(false);
        addToast({
          title: `Screen updated via ${res.provider || 'AI'}`,
          message: selectedScreen.name,
          type: 'success',
        });
        return;
      }
    }

    const outcome = applyAiScreenEditDemo({
      targetScreen: selectedScreen,
      allScreens: project.screens,
      designSystem: project.designSystem,
      instruction,
    });
    commitProject({ ...project, screens: outcome.updatedScreens });
    if (outcome.heroAlternatives) {
      setHeroAlternatives(outcome.heroAlternatives);
    }
    setIsEditingAi(false);
    addToast({ title: 'Screen edit applied', message: outcome.summary, type: 'success' });
  };

  const handleApplyHeroAlternative = (hero: SiteSection) => {
    if (!selectedScreen) return;
    const otherSections = selectedScreen.website.sections.filter((s) => s.type !== 'hero');
    const nextScreens = project.screens.map((s) =>
      s.id === selectedScreen.id
        ? {
            ...s,
            website: {
              ...s.website,
              sections: [hero, ...otherSections],
            },
          }
        : s
    );
    commitProject({ ...project, screens: nextScreens });
    addToast({ title: 'Hero variant applied', message: hero.badgeText, type: 'success' });
  };

  const handleAddConnection = (conn: Omit<ScreenConnection, 'id'>) => {
    const newConn: ScreenConnection = {
      ...conn,
      id: `conn-${Date.now()}`,
    };
    commitProject({
      ...project,
      connections: [...project.connections, newConn],
    });
    addToast({ title: 'Screen interaction connected', type: 'success' });
  };

  const handleRemoveConnection = (connId: string) => {
    commitProject({
      ...project,
      connections: project.connections.filter((c) => c.id !== connId),
    });
  };

  const handleApplyDesignSystemToAll = () => {
    const synced = project.screens.map((s) => ({
      ...s,
      layout: project.designSystem.layout,
      website: applyDesignSystemToWebsite(s.website, project.designSystem),
    }));
    commitProject({ ...project, screens: synced });
    addToast({
      title: 'Design System synchronized',
      message: `Updated all ${synced.length} screens consistently.`,
      type: 'success',
    });
  };

  const handleExportAllImages = async () => {
    const res = await exportAllScreenImagesZip(project);
    if (res.ok) {
      addToast({ title: 'Screen images exported', message: res.filename, type: 'success' });
    } else {
      addToast({ title: 'Export failed', message: res.error, type: 'error' });
    }
  };

  const handleExportCompleteZip = async () => {
    const res = await exportMultiScreenProjectZip(project);
    if (res.ok) {
      addToast({ title: 'Complete multi-screen ZIP ready', message: res.filename, type: 'success' });
    } else {
      addToast({ title: 'ZIP export failed', message: res.error, type: 'error' });
    }
  };

  return (
    <AppShell pageTitle="AI Multi-Screen Designer">
      <div className="space-y-5">
        {/* Top Workflow Stage Bar */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
            {(
              [
                ['configure', '1. Design Options', Sliders],
                ['variations', '2. Variations', Sparkles],
                ['canvas', `3. Canvas (${project.screens.length})`, Layers],
                ['design-system', '4. Design System', Palette],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStage(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  stage === id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Undo
            </button>

            <button
              type="button"
              onClick={handleExportAllImages}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Export Images
            </button>

            <button
              type="button"
              onClick={handleExportCompleteZip}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Archive className="w-3.5 h-3.5" />
              Export ZIP
            </button>

            <button
              type="button"
              onClick={() => setPrototypeOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#15803D] text-white text-xs font-semibold hover:opacity-95"
            >
              <Play className="w-3.5 h-3.5" />
              Play Prototype
            </button>
          </div>
        </div>

        {aiErrorBanner && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
            {aiErrorBanner}
          </div>
        )}

        {/* Active Stage */}
        {stage === 'configure' && (
          <DesignConfigPanel
            config={config}
            onChange={setConfig}
            onAutoRecommend={handleAutoRecommend}
            onExploreVariations={handleExploreVariations}
            onGenerateDirectly={handleGenerateDirectly}
            isGenerating={isGenerating}
            generationMode={generationMode}
            onChangeGenerationMode={setGenerationMode}
          />
        )}

        {stage === 'variations' && (
          <DesignVariationsView
            variations={variations}
            selectedId={selectedVariationId}
            onSelect={setSelectedVariationId}
            onGenerateMore={handleGenerateMoreVariations}
            onApplyToAllScreens={handleApplyVariation}
            onBackToConfig={() => setStage('configure')}
            isApplying={isGenerating}
          />
        )}

        {stage === 'canvas' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <div className="xl:col-span-8 min-h-[620px]">
              <MultiScreenCanvas
                screens={project.screens}
                connections={project.connections}
                selectedScreenId={selectedScreen?.id || ''}
                entryScreenId={project.entryScreenId}
                onSelectScreen={(id) => {
                  setSelectedScreenId(id);
                  setHeroAlternatives([]);
                }}
                onMoveScreenPosition={handleMoveScreenPosition}
                onReorderScreen={handleReorderScreen}
                onRenameScreen={handleRenameScreen}
                onDuplicateScreen={handleDuplicateScreen}
                onDeleteScreen={handleDeleteScreen}
                onAddScreen={handleAddScreen}
                onExportScreenHtml={(scr) => {
                  exportIndividualScreenHtml(scr);
                  addToast({ title: `Exported ${scr.name}.html`, type: 'success' });
                }}
                onExportScreenImage={async (scr) => {
                  await exportIndividualScreenImage(scr);
                  addToast({ title: `Exported ${scr.name} image`, type: 'success' });
                }}
              />
            </div>

            <div className="xl:col-span-4 min-h-[620px]">
              {selectedScreen && (
                <ScreenInspectorPanel
                  selectedScreen={selectedScreen}
                  allScreens={project.screens}
                  connections={project.connections}
                  entryScreenId={project.entryScreenId}
                  canUndo={undoStack.length > 0}
                  isEditingAi={isEditingAi}
                  heroAlternatives={heroAlternatives}
                  onUndo={handleUndo}
                  onUpdateScreenMeta={(id, patch) =>
                    commitProject({
                      ...project,
                      screens: project.screens.map((s) =>
                        s.id === id ? { ...s, ...patch } : s
                      ),
                    })
                  }
                  onSetEntryScreen={(id) =>
                    commitProject({ ...project, entryScreenId: id })
                  }
                  onRunAiEdit={handleRunAiEdit}
                  onApplyHeroAlternative={handleApplyHeroAlternative}
                  onAddConnection={handleAddConnection}
                  onRemoveConnection={handleRemoveConnection}
                />
              )}
            </div>
          </div>
        )}

        {stage === 'design-system' && (
          <DesignSystemPanel
            designSystem={project.designSystem}
            onChange={(ds) => commitProject({ ...project, designSystem: ds })}
            onApplyToAllScreens={handleApplyDesignSystemToAll}
            onExportDesignSystem={() => {
              exportDesignSystemBundle(project);
              addToast({ title: 'Design system JSON & CSS exported', type: 'success' });
            }}
          />
        )}
      </div>

      {/* Interactive Prototype Player */}
      <PrototypePlayerModal
        open={prototypeOpen}
        onClose={() => setPrototypeOpen(false)}
        projectName={project.name}
        screens={project.screens}
        connections={project.connections}
        entryScreenId={project.entryScreenId}
      />
    </AppShell>
  );
};
