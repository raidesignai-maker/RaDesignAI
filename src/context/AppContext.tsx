import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AccentColorKey,
  AIProviderInfo,
  AIRouterConfig,
  AppSettings,
  CatalogItem,
  ChatMessage,
  GeneratedWebsite,
  HistoryEvent,
  PageId,
  PaymentRecord,
  ProjectRecord,
  SubscriptionState,
  TemplateItem,
  ToastItem,
  UploadedFile,
  UserProfile,
} from '../types';
import { CreditState, DEFAULT_SUBSCRIPTION, DEFAULT_USER, storageService } from '../services/storageService';
import { aiService } from '../services/aiService';
import { AI_MODULES } from '../data/modules';
import { TEMPLATES_GALLERY } from '../data/templates';
import { PRICING_PLANS } from '../data/pricingCatalog';
import { downloadTextFile } from '../utils/codeExporter';

export const ACCENT_COLORS: Record<
  AccentColorKey,
  { name: string; hex: string; hoverHex: string; lightBg: string; ring: string }
> = {
  blue: {
    name: 'Deep Blue',
    hex: '#0F3D6E',
    hoverHex: '#0B2F56',
    lightBg: 'rgba(15, 61, 110, 0.1)',
    ring: '#0F3D6E',
  },
  red: {
    name: 'Signal Red',
    hex: '#C82333',
    hoverHex: '#A71D2A',
    lightBg: 'rgba(200, 35, 51, 0.1)',
    ring: '#C82333',
  },
  yellow: {
    name: 'Golden Yellow',
    hex: '#D99B06',
    hoverHex: '#B68104',
    lightBg: 'rgba(217, 155, 6, 0.12)',
    ring: '#D99B06',
  },
  green: {
    name: 'Signal Green',
    hex: '#15803D',
    hoverHex: '#116631',
    lightBg: 'rgba(21, 128, 61, 0.1)',
    ring: '#15803D',
  },
};

const VALID_PAGES: PageId[] = [
  'landing',
  'login',
  'signup',
  'dashboard',
  'workspace',
  'preview',
  'projects',
  'templates',
  'components',
  'modules',
  'history',
  'credits',
  'settings',
  'profile',
  'docs',
  'pricing',
  'checkout',
  'payment-success',
  'payment-failure',
  'billing',
];

interface PendingGeneration {
  prompt: string;
  attachments?: UploadedFile[];
  targetSectionId?: string;
  isNewProject?: boolean;
}

interface AppContextValue {
  currentPage: PageId;
  navigate: (page: PageId) => void;
  user: UserProfile;
  loginDemo: (email: string, name?: string) => void;
  loginGoogleSuccess: (profile: { id: string; name: string; email: string; avatarUrl?: string }) => void;
  signupDemo: (name: string, email: string) => void;
  logoutDemo: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  projects: ProjectRecord[];
  activeProject: ProjectRecord;
  openProject: (projectId: string, targetPage?: PageId) => void;
  createBlankProject: () => void;
  createProjectFromTemplate: (template: TemplateItem, suffix?: string) => void;
  renameProject: (projectId: string, newName: string) => void;
  duplicateProject: (projectId: string) => void;
  deleteProject: (projectId: string) => void;
  saveActiveProject: () => void;
  updateActiveWebsite: (website: GeneratedWebsite, summary?: string) => void;
  addFilesToActiveProject: (files: UploadedFile[]) => void;
  removeFileFromActiveProject: (fileId: string) => void;
  activeModuleId: string;
  setActiveModuleId: (id: string) => void;
  openModuleInWorkspace: (moduleId: string) => void;
  isGenerating: boolean;
  generationError: string | null;
  pendingGeneration: PendingGeneration | null;
  submitPrompt: (opts: {
    prompt: string;
    attachments?: UploadedFile[];
    targetSectionId?: string;
    isNewProject?: boolean;
    forceDemo?: boolean;
  }) => Promise<boolean>;
  retryGeneration: () => Promise<boolean>;
  runPendingInDemoMode: () => Promise<boolean>;
  clearGenerationError: () => void;
  aiConfiguredOnServer: boolean;
  googleAuthConfigured: boolean;
  razorpayConfigured: boolean;
  providersStatus: AIProviderInfo[];
  routerConfig: AIRouterConfig | null;
  refreshProviders: () => Promise<void>;
  updateRouterConfig: (patch: Partial<AIRouterConfig>) => Promise<void>;
  credits: CreditState;
  resetDemoCredits: () => void;
  subscription: SubscriptionState;
  payments: PaymentRecord[];
  selectedCheckoutItem: CatalogItem | null;
  lastPaymentOutcome: PaymentRecord | null;
  startCheckout: (item: CatalogItem) => void;
  recordSuccessfulPayment: (params: {
    item: CatalogItem;
    orderId: string;
    paymentId: string;
    invoiceNumber: string;
    gateway: 'razorpay_test' | 'demo';
    signatureVerified: boolean;
  }) => void;
  recordFailedPayment: (params: {
    item: CatalogItem;
    orderId: string;
    paymentId: string;
    gateway: 'razorpay_test' | 'demo';
    reason: string;
  }) => void;
  cancelSubscription: () => void;
  downloadInvoiceReceipt: (payment: PaymentRecord) => void;
  history: HistoryEvent[];
  restoreHistorySnapshot: (event: HistoryEvent) => void;
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialProjects] = useState<ProjectRecord[]>(() => storageService.loadProjects());
  const [projects, setProjects] = useState<ProjectRecord[]>(initialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => initialProjects[0]?.id || 'proj-starter-1'
  );
  const [settings, setSettings] = useState<AppSettings>(() => storageService.loadSettings());
  const [user, setUser] = useState<UserProfile>(() => storageService.loadUser());
  const [credits, setCredits] = useState<CreditState>(() => storageService.loadCredits());
  const [subscription, setSubscription] = useState<SubscriptionState>(() =>
    storageService.loadSubscription()
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(() => storageService.loadPayments());
  const [selectedCheckoutItem, setSelectedCheckoutItem] = useState<CatalogItem | null>(
    () => PRICING_PLANS[1]
  );
  const [lastPaymentOutcome, setLastPaymentOutcome] = useState<PaymentRecord | null>(null);
  const [history, setHistory] = useState<HistoryEvent[]>(() =>
    storageService.loadHistory(initialProjects)
  );
  const [activeModuleId, setActiveModuleId] = useState<string>('website-generator');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [pendingGeneration, setPendingGeneration] = useState<PendingGeneration | null>(null);
  const [aiConfiguredOnServer, setAiConfiguredOnServer] = useState(false);
  const [googleAuthConfigured, setGoogleAuthConfigured] = useState(false);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [providersStatus, setProvidersStatus] = useState<AIProviderInfo[]>([]);
  const [routerConfig, setRouterConfig] = useState<AIRouterConfig | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    const hash = window.location.hash.replace('#', '') as PageId;
    return VALID_PAGES.includes(hash) ? hash : 'landing';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (settings.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storageService.saveSettings(settings);
  }, [settings]);

  const refreshProviders = useCallback(async () => {
    const data = await aiService.fetchProvidersStatus();
    if (data) {
      setProvidersStatus(data.providers);
      setRouterConfig(data.config);
      setAiConfiguredOnServer(data.providers.some((p) => p.configured));
    }
  }, []);

  useEffect(() => {
    aiService.checkHealth().then((res) => {
      setAiConfiguredOnServer(res.aiConfigured);
      setGoogleAuthConfigured(res.googleAuthConfigured);
      setRazorpayConfigured(res.razorpayConfigured);
    });
    refreshProviders();
  }, [refreshProviders]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageId;
      if (VALID_PAGES.includes(hash)) {
        setCurrentPage(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const navigate = useCallback((page: PageId) => {
    setCurrentPage(page);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeProject: ProjectRecord =
    projects.find((p) => p.id === activeProjectId) ||
    projects[0] || {
      id: 'proj-fallback',
      name: 'Meridian Corporate Portal',
      description: TEMPLATES_GALLERY[0].description,
      category: TEMPLATES_GALLERY[0].category,
      prompt: 'Modern consulting website',
      website: JSON.parse(JSON.stringify(TEMPLATES_GALLERY[0].website)),
      messages: [],
      files: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

  const persistProjects = useCallback((next: ProjectRecord[]) => {
    setProjects(next);
    storageService.saveProjects(next);
  }, []);

  const appendHistory = useCallback((event: Omit<HistoryEvent, 'id' | 'timestamp'>) => {
    const item: HistoryEvent = {
      ...event,
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString(),
    };
    setHistory((prev) => {
      const next = [item, ...prev];
      storageService.saveHistory(next);
      return next;
    });
  }, []);

  const recordCredits = useCallback(
    (action: string, projectName: string, amount: number, mode: 'ai' | 'demo', provider?: string) => {
      setCredits((prev) => {
        const next: CreditState = {
          totalAllowance: prev.totalAllowance,
          used: prev.used + amount,
          logs: [
            {
              id: `cl-${Date.now()}`,
              action,
              projectName,
              creditsUsed: amount,
              provider,
              mode,
              timestamp: new Date().toISOString(),
            },
            ...prev.logs,
          ].slice(0, 50),
        };
        storageService.saveCredits(next);
        return next;
      });
    },
    []
  );

  const loginDemo = useCallback(
    (email: string, name?: string) => {
      const next: UserProfile = {
        ...user,
        email: email.trim() || DEFAULT_USER.email,
        name: name?.trim() || email.split('@')[0] || DEFAULT_USER.name,
        isAuthenticated: true,
        authMode: 'demo',
      };
      setUser(next);
      storageService.saveUser(next);
      addToast({ title: 'Signed in (Demo Mode)', message: `Welcome back, ${next.name}.`, type: 'success' });
      navigate('dashboard');
    },
    [user, addToast, navigate]
  );

  const loginGoogleSuccess = useCallback(
    (profile: { id: string; name: string; email: string; avatarUrl?: string }) => {
      const next: UserProfile = {
        ...user,
        id: profile.id,
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.avatarUrl || user.avatarUrl,
        isAuthenticated: true,
        authMode: 'google',
      };
      setUser(next);
      storageService.saveUser(next);
      addToast({ title: 'Signed in with Google', message: next.email, type: 'success' });
      navigate('dashboard');
    },
    [user, addToast, navigate]
  );

  const signupDemo = useCallback(
    (name: string, email: string) => {
      const next: UserProfile = {
        ...DEFAULT_USER,
        id: `demo-${Date.now()}`,
        name: name.trim() || 'New Designer',
        email: email.trim(),
        isAuthenticated: true,
        authMode: 'demo',
        joinedAt: new Date().toISOString(),
      };
      setUser(next);
      storageService.saveUser(next);
      addToast({ title: 'Demo Account Created', message: `Workspace ready for ${next.name}.`, type: 'success' });
      navigate('dashboard');
    },
    [addToast, navigate]
  );

  const logoutDemo = useCallback(() => {
    const next: UserProfile = { ...user, isAuthenticated: false };
    setUser(next);
    storageService.saveUser(next);
    addToast({ title: 'Signed out', message: 'Session ended.', type: 'info' });
    navigate('login');
  }, [user, addToast, navigate]);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      const next = { ...user, ...patch };
      setUser(next);
      storageService.saveUser(next);
      addToast({ title: 'Profile saved', type: 'success' });
    },
    [user, addToast]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateRouterConfig = useCallback(
    async (patch: Partial<AIRouterConfig>) => {
      const data = await aiService.updateRouterConfig(patch);
      if (data) {
        setProvidersStatus(data.providers);
        setRouterConfig(data.config);
        addToast({ title: 'AI routing preferences saved', type: 'success' });
      } else {
        addToast({ title: 'Could not update AI router config', type: 'error' });
      }
    },
    [addToast]
  );

  const openProject = useCallback(
    (projectId: string, targetPage: PageId = 'workspace') => {
      setActiveProjectId(projectId);
      setGenerationError(null);
      navigate(targetPage);
    },
    [navigate]
  );

  const createBlankProject = useCallback(() => {
    const baseTpl = TEMPLATES_GALLERY[13];
    const now = new Date().toISOString();
    const newProj: ProjectRecord = {
      id: `proj-${Date.now()}`,
      name: `Untitled Site ${projects.length + 1}`,
      description: 'New website workspace project',
      category: 'Landing Page',
      prompt: 'Create a clean modern landing page',
      website: JSON.parse(JSON.stringify(baseTpl.website)),
      messages: [
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: 'Started a fresh website project. Enter a prompt below or edit any section directly.',
          timestamp: now,
          modeUsed: 'demo',
        },
      ],
      files: [],
      createdAt: now,
      updatedAt: now,
    };
    persistProjects([newProj, ...projects]);
    setActiveProjectId(newProj.id);
    setGenerationError(null);
    appendHistory({
      projectId: newProj.id,
      projectName: newProj.name,
      actionType: 'saved',
      summary: 'Created a new workspace project.',
      snapshotWebsite: JSON.parse(JSON.stringify(newProj.website)),
    });
    addToast({ title: 'New project created', message: newProj.name, type: 'success' });
    navigate('workspace');
  }, [projects, persistProjects, appendHistory, addToast, navigate]);

  const createProjectFromTemplate = useCallback(
    (template: TemplateItem, suffix = '') => {
      const now = new Date().toISOString();
      const projName = suffix ? `${template.name} ${suffix}` : template.name;
      const newProj: ProjectRecord = {
        id: `proj-${Date.now()}`,
        name: projName,
        description: template.description,
        category: template.category,
        prompt: `Start from ${template.name} (${template.category}) template`,
        website: JSON.parse(JSON.stringify(template.website)),
        messages: [
          {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: `Loaded the "${template.name}" (${template.category}) template. Ask me to adapt colors, copy, or sections.`,
            timestamp: now,
            modeUsed: 'demo',
          },
        ],
        files: [],
        createdAt: now,
        updatedAt: now,
      };
      persistProjects([newProj, ...projects]);
      setActiveProjectId(newProj.id);
      setGenerationError(null);
      appendHistory({
        projectId: newProj.id,
        projectName: newProj.name,
        actionType: 'template',
        summary: `Initialized project from "${template.name}" template.`,
        snapshotWebsite: JSON.parse(JSON.stringify(newProj.website)),
      });
      addToast({ title: 'Template loaded in workspace', message: projName, type: 'success' });
      navigate('workspace');
    },
    [projects, persistProjects, appendHistory, addToast, navigate]
  );

  const renameProject = useCallback(
    (projectId: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      const next = projects.map((p) =>
        p.id === projectId ? { ...p, name: trimmed, updatedAt: new Date().toISOString() } : p
      );
      persistProjects(next);
      addToast({ title: 'Project renamed', message: trimmed, type: 'success' });
    },
    [projects, persistProjects, addToast]
  );

  const duplicateProject = useCallback(
    (projectId: string) => {
      const source = projects.find((p) => p.id === projectId);
      if (!source) return;
      const now = new Date().toISOString();
      const copy: ProjectRecord = {
        ...JSON.parse(JSON.stringify(source)),
        id: `proj-${Date.now()}`,
        name: `${source.name} (Copy)`,
        createdAt: now,
        updatedAt: now,
      };
      persistProjects([copy, ...projects]);
      setActiveProjectId(copy.id);
      addToast({ title: 'Project duplicated', message: copy.name, type: 'success' });
    },
    [projects, persistProjects, addToast]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      const remaining = projects.filter((p) => p.id !== projectId);
      if (remaining.length === 0) {
        const fallback = storageService.loadProjects();
        persistProjects(fallback);
        setActiveProjectId(fallback[0].id);
      } else {
        persistProjects(remaining);
        if (activeProjectId === projectId) {
          setActiveProjectId(remaining[0].id);
        }
      }
      addToast({ title: 'Project deleted', type: 'info' });
    },
    [projects, activeProjectId, persistProjects, addToast]
  );

  const saveActiveProject = useCallback(() => {
    const now = new Date().toISOString();
    const next = projects.map((p) => (p.id === activeProject.id ? { ...p, updatedAt: now } : p));
    persistProjects(next);
    appendHistory({
      projectId: activeProject.id,
      projectName: activeProject.name,
      actionType: 'saved',
      summary: 'Saved project checkpoint.',
      snapshotWebsite: JSON.parse(JSON.stringify(activeProject.website)),
    });
    addToast({ title: 'Project saved', message: activeProject.name, type: 'success' });
  }, [projects, activeProject, persistProjects, appendHistory, addToast]);

  const updateActiveWebsite = useCallback(
    (website: GeneratedWebsite, summary = 'Edited website layout or content.') => {
      const now = new Date().toISOString();
      const next = projects.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              website,
              category: website.category || p.category,
              updatedAt: now,
            }
          : p
      );
      persistProjects(next);
      appendHistory({
        projectId: activeProject.id,
        projectName: activeProject.name,
        actionType: 'edited',
        summary,
        snapshotWebsite: JSON.parse(JSON.stringify(website)),
      });
    },
    [projects, activeProject.id, activeProject.name, persistProjects, appendHistory]
  );

  const addFilesToActiveProject = useCallback(
    (files: UploadedFile[]) => {
      const next = projects.map((p) =>
        p.id === activeProject.id
          ? { ...p, files: [...files, ...p.files], updatedAt: new Date().toISOString() }
          : p
      );
      persistProjects(next);
      addToast({
        title: `${files.length} file${files.length > 1 ? 's' : ''} added`,
        message: 'Available in project files panel.',
        type: 'success',
      });
    },
    [projects, activeProject.id, persistProjects, addToast]
  );

  const removeFileFromActiveProject = useCallback(
    (fileId: string) => {
      const next = projects.map((p) =>
        p.id === activeProject.id
          ? { ...p, files: p.files.filter((f) => f.id !== fileId) }
          : p
      );
      persistProjects(next);
    },
    [projects, activeProject.id, persistProjects]
  );

  const openModuleInWorkspace = useCallback(
    (moduleId: string) => {
      setActiveModuleId(moduleId);
      const mod = AI_MODULES.find((m) => m.id === moduleId);
      addToast({
        title: mod ? `${mod.title} ready` : 'AI Module active',
        message: 'Submit a prompt in the workspace chat panel.',
        type: 'info',
      });
      navigate('workspace');
    },
    [addToast, navigate]
  );

  const submitPrompt = useCallback(
    async (opts: {
      prompt: string;
      attachments?: UploadedFile[];
      targetSectionId?: string;
      isNewProject?: boolean;
      forceDemo?: boolean;
    }): Promise<boolean> => {
      const trimmed = opts.prompt.trim();
      if (!trimmed) {
        setGenerationError('Please describe the website or change you would like to generate.');
        return false;
      }

      const remainingCredits = Math.max(0, credits.totalAllowance - credits.used);
      const requiredCredits = opts.forceDemo || settings.defaultGenerationMode === 'demo' ? 5 : 15;
      if (remainingCredits < requiredCredits) {
        setGenerationError(
          `Insufficient credits (${remainingCredits} remaining, ${requiredCredits} needed). Upgrade your plan or top up credits to continue.`
        );
        return false;
      }

      setIsGenerating(true);
      setGenerationError(null);
      setPendingGeneration({
        prompt: trimmed,
        attachments: opts.attachments,
        targetSectionId: opts.targetSectionId,
        isNewProject: opts.isNewProject,
      });

      const activeModule = AI_MODULES.find((m) => m.id === activeModuleId) || AI_MODULES[0];
      const useDemo = Boolean(opts.forceDemo || settings.defaultGenerationMode === 'demo');

      const result = await aiService.generateWebsite({
        prompt: trimmed,
        moduleId: activeModule.id,
        moduleFocus: activeModule.systemFocus,
        taskCategory: opts.targetSectionId ? 'section-edit' : activeModule.taskCategory,
        currentWebsite: opts.isNewProject ? undefined : activeProject.website,
        targetSectionId: opts.targetSectionId,
        attachments: opts.attachments?.length ? opts.attachments : activeProject.files,
        forceDemo: useDemo,
      });

      setIsGenerating(false);

      // CRITICAL: Never deduct credits when an AI request fails!
      if (!result.ok || !result.website) {
        setGenerationError(
          result.error || 'Generation failed. No credits were deducted. Please retry or use Demo Mode.'
        );
        return false;
      }

      const now = new Date().toISOString();
      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: now,
        moduleUsed: activeModule.shortTitle,
        attachmentNames: opts.attachments?.map((f) => f.name),
      };
      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now() + 1}`,
        role: 'assistant',
        content: result.summary || `Generated ${result.website.brandName}.`,
        timestamp: new Date(Date.now() + 50).toISOString(),
        moduleUsed: activeModule.title,
        providerUsed: result.provider,
        modelUsed: result.model,
        modeUsed: result.modeUsed,
      };

      const creditCost = result.modeUsed === 'ai' ? (opts.targetSectionId ? 15 : 20) : 5;

      if (opts.isNewProject) {
        const newProj: ProjectRecord = {
          id: `proj-${Date.now()}`,
          name: result.website.brandName || 'Generated Website',
          description: result.website.tagline || trimmed.slice(0, 120),
          category: result.website.category || 'Website',
          prompt: trimmed,
          website: result.website,
          messages: [userMsg, assistantMsg],
          files: opts.attachments || [],
          createdAt: now,
          updatedAt: now,
        };
        persistProjects([newProj, ...projects]);
        setActiveProjectId(newProj.id);
        appendHistory({
          projectId: newProj.id,
          projectName: newProj.name,
          actionType: 'generated',
          summary: result.summary || trimmed,
          snapshotWebsite: JSON.parse(JSON.stringify(result.website)),
        });
        recordCredits(activeModule.title, newProj.name, creditCost, result.modeUsed, result.provider);
        navigate('workspace');
      } else {
        const updatedFiles = opts.attachments?.length
          ? [...opts.attachments, ...activeProject.files]
          : activeProject.files;
        const next = projects.map((p) =>
          p.id === activeProject.id
            ? {
                ...p,
                website: result.website!,
                category: result.website!.category || p.category,
                messages: [...p.messages, userMsg, assistantMsg],
                files: updatedFiles,
                updatedAt: now,
              }
            : p
        );
        persistProjects(next);
        appendHistory({
          projectId: activeProject.id,
          projectName: activeProject.name,
          actionType: 'generated',
          summary: result.summary || trimmed,
          snapshotWebsite: JSON.parse(JSON.stringify(result.website)),
        });
        recordCredits(
          opts.targetSectionId ? 'Section Regeneration' : activeModule.title,
          activeProject.name,
          creditCost,
          result.modeUsed,
          result.provider
        );
      }

      setPendingGeneration(null);
      if (settings.notifyOnGeneration) {
        addToast({
          title:
            result.modeUsed === 'ai'
              ? `Generated via ${result.provider || 'AI'}`
              : 'Generated in Demo Mode',
          message: result.website.brandName,
          type: 'success',
        });
      }
      return true;
    },
    [
      credits.totalAllowance,
      credits.used,
      activeModuleId,
      settings.defaultGenerationMode,
      settings.notifyOnGeneration,
      activeProject,
      projects,
      persistProjects,
      appendHistory,
      recordCredits,
      navigate,
      addToast,
    ]
  );

  const retryGeneration = useCallback(async () => {
    if (!pendingGeneration) return false;
    return submitPrompt({ ...pendingGeneration, forceDemo: false });
  }, [pendingGeneration, submitPrompt]);

  const runPendingInDemoMode = useCallback(async () => {
    if (!pendingGeneration) return false;
    return submitPrompt({ ...pendingGeneration, forceDemo: true });
  }, [pendingGeneration, submitPrompt]);

  const clearGenerationError = useCallback(() => {
    setGenerationError(null);
  }, []);

  const resetDemoCredits = useCallback(() => {
    const next: CreditState = { totalAllowance: subscription.monthlyAllowance || 500, used: 0, logs: [] };
    setCredits(next);
    storageService.saveCredits(next);
    addToast({
      title: 'Demo credits reset',
      message: `${next.totalAllowance} credits restored.`,
      type: 'success',
    });
  }, [subscription.monthlyAllowance, addToast]);

  const startCheckout = useCallback(
    (item: CatalogItem) => {
      setSelectedCheckoutItem(item);
      navigate('checkout');
    },
    [navigate]
  );

  const recordSuccessfulPayment = useCallback(
    (params: {
      item: CatalogItem;
      orderId: string;
      paymentId: string;
      invoiceNumber: string;
      gateway: 'razorpay_test' | 'demo';
      signatureVerified: boolean;
    }) => {
      const record: PaymentRecord = {
        id: `pay-${Date.now()}`,
        orderId: params.orderId,
        paymentId: params.paymentId,
        invoiceNumber: params.invoiceNumber,
        itemId: params.item.id,
        description: params.item.name,
        amountInr: params.item.priceInr,
        amountDisplay: params.item.priceDisplay,
        gateway: params.gateway,
        status: 'paid',
        signatureVerified: params.signatureVerified,
        timestamp: new Date().toISOString(),
      };

      setPayments((prev) => {
        const next = [record, ...prev];
        storageService.savePayments(next);
        return next;
      });
      setLastPaymentOutcome(record);

      if (params.item.kind === 'subscription' && params.item.planTier) {
        const nextSub: SubscriptionState = {
          planId: params.item.planTier,
          planName: params.item.name,
          status: params.gateway === 'razorpay_test' ? 'active' : 'demo',
          monthlyAllowance: params.item.creditsIncluded,
          renewsAt: new Date(Date.now() + 86400000 * 30).toISOString(),
        };
        setSubscription(nextSub);
        storageService.saveSubscription(nextSub);
      }

      setCredits((prev) => {
        const next: CreditState = {
          ...prev,
          totalAllowance: prev.totalAllowance + params.item.creditsIncluded,
        };
        storageService.saveCredits(next);
        return next;
      });

      addToast({
        title: params.gateway === 'razorpay_test' ? 'Payment Verified' : 'Demo Payment Completed',
        message: `${params.item.name} (+${params.item.creditsIncluded} credits)`,
        type: 'success',
      });
      navigate('payment-success');
    },
    [addToast, navigate]
  );

  const recordFailedPayment = useCallback(
    (params: {
      item: CatalogItem;
      orderId: string;
      paymentId: string;
      gateway: 'razorpay_test' | 'demo';
      reason: string;
    }) => {
      const record: PaymentRecord = {
        id: `pay-fail-${Date.now()}`,
        orderId: params.orderId,
        paymentId: params.paymentId,
        invoiceNumber: 'N/A',
        itemId: params.item.id,
        description: params.item.name,
        amountInr: params.item.priceInr,
        amountDisplay: params.item.priceDisplay,
        gateway: params.gateway,
        status: 'failed',
        signatureVerified: false,
        failureReason: params.reason,
        timestamp: new Date().toISOString(),
      };

      setPayments((prev) => {
        const next = [record, ...prev];
        storageService.savePayments(next);
        return next;
      });
      setLastPaymentOutcome(record);
      navigate('payment-failure');
    },
    [navigate]
  );

  const cancelSubscription = useCallback(() => {
    const next: SubscriptionState = {
      ...DEFAULT_SUBSCRIPTION,
      status: 'cancelled',
    };
    setSubscription(next);
    storageService.saveSubscription(next);
    addToast({
      title: 'Subscription downgraded to Starter Free',
      message: 'Changes apply in your local workspace.',
      type: 'info',
    });
  }, [addToast]);

  const downloadInvoiceReceipt = useCallback(
    (payment: PaymentRecord) => {
      const content = `RAIDESIGN-AI INVOICE RECEIPT
=========================================
Invoice Number : ${payment.invoiceNumber}
Date           : ${new Date(payment.timestamp).toLocaleString()}
Billed To      : ${user.name} (${user.email})
Description    : ${payment.description}
Amount         : ${payment.amountDisplay}
Gateway        : ${payment.gateway === 'razorpay_test' ? 'Razorpay (Test Mode)' : 'Demo Payment Mode (No Real Charge)'}
Order ID       : ${payment.orderId}
Payment ID     : ${payment.paymentId}
Verification   : ${payment.signatureVerified ? 'HMAC-SHA256 Verified' : 'Demo Simulation'}
Status         : ${payment.status.toUpperCase()}
=========================================
Thank you for using RaiDesign-AI.
`;
      downloadTextFile(`${payment.invoiceNumber || 'invoice'}.txt`, content, 'text/plain');
      addToast({ title: 'Invoice downloaded', message: payment.invoiceNumber, type: 'success' });
    },
    [user.name, user.email, addToast]
  );

  const restoreHistorySnapshot = useCallback(
    (event: HistoryEvent) => {
      if (!event.snapshotWebsite) return;
      const target = projects.find((p) => p.id === event.projectId);
      if (target) {
        const next = projects.map((p) =>
          p.id === target.id
            ? {
                ...p,
                website: JSON.parse(JSON.stringify(event.snapshotWebsite)),
                updatedAt: new Date().toISOString(),
              }
            : p
        );
        persistProjects(next);
        setActiveProjectId(target.id);
        addToast({ title: 'Snapshot restored', message: target.name, type: 'success' });
        navigate('workspace');
      }
    },
    [projects, persistProjects, addToast, navigate]
  );

  return (
    <AppContext.Provider
      value={{
        currentPage,
        navigate,
        user,
        loginDemo,
        loginGoogleSuccess,
        signupDemo,
        logoutDemo,
        updateProfile,
        settings,
        updateSettings,
        projects,
        activeProject,
        openProject,
        createBlankProject,
        createProjectFromTemplate,
        renameProject,
        duplicateProject,
        deleteProject,
        saveActiveProject,
        updateActiveWebsite,
        addFilesToActiveProject,
        removeFileFromActiveProject,
        activeModuleId,
        setActiveModuleId,
        openModuleInWorkspace,
        isGenerating,
        generationError,
        pendingGeneration,
        submitPrompt,
        retryGeneration,
        runPendingInDemoMode,
        clearGenerationError,
        aiConfiguredOnServer,
        googleAuthConfigured,
        razorpayConfigured,
        providersStatus,
        routerConfig,
        refreshProviders,
        updateRouterConfig,
        credits,
        resetDemoCredits,
        subscription,
        payments,
        selectedCheckoutItem,
        lastPaymentOutcome,
        startCheckout,
        recordSuccessfulPayment,
        recordFailedPayment,
        cancelSubscription,
        downloadInvoiceReceipt,
        history,
        restoreHistorySnapshot,
        toasts,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
