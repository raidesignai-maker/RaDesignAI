import {
  AppSettings,
  CreditLogItem,
  HistoryEvent,
  PaymentRecord,
  ProjectRecord,
  SubscriptionState,
  UserProfile,
} from '../types';
import { TEMPLATES_GALLERY } from '../data/templates';
import { MultiScreenProject } from '../types/multiScreen';

const KEYS = {
  PROJECTS: 'raidesign_projects_v1',
  SETTINGS: 'raidesign_settings_v1',
  USER: 'raidesign_user_v1',
  CREDITS: 'raidesign_credits_v1',
  HISTORY: 'raidesign_history_v1',
  SUBSCRIPTION: 'raidesign_subscription_v1',
  PAYMENTS: 'raidesign_payments_v1',
  MULTISCREEN: 'raidesign_multiscreen_v1',
};

export interface CreditState {
  totalAllowance: number;
  used: number;
  logs: CreditLogItem[];
}

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'light',
  accentColor: 'blue',
  language: 'English',
  defaultGenerationMode: 'auto',
  autoSaveWorkspace: true,
  showCodeLineNumbers: true,
  notifyOnGeneration: true,
  notifyOnExport: true,
};

export const DEFAULT_USER: UserProfile = {
  id: 'demo-user-01',
  name: 'Elena Rostova',
  email: 'raidesignai@gmail.com',
  role: 'Lead Web Architect',
  company: 'RaiDesign Studio (Demo)',
  bio: 'Designing business portals, SaaS dashboards, and responsive web platforms with RaiDesign-AI.',
  avatarUrl: '/src/assets/images/avatar_user_profile_1795770790849.jpg',
  isAuthenticated: true,
  authMode: 'demo',
  joinedAt: '2026-09-14T10:00:00.000Z',
};

export const DEFAULT_SUBSCRIPTION: SubscriptionState = {
  planId: 'starter',
  planName: 'Starter Free',
  status: 'demo',
  monthlyAllowance: 500,
  renewsAt: new Date(Date.now() + 86400000 * 30).toISOString(),
};

function createStarterProjects(): ProjectRecord[] {
  const now = Date.now();
  const businessTpl = TEMPLATES_GALLERY[0];
  const transitTpl = TEMPLATES_GALLERY[5];
  const ecomTpl = TEMPLATES_GALLERY[2];

  return [
    {
      id: 'proj-starter-1',
      name: 'Meridian Corporate Portal',
      description: businessTpl.description,
      category: businessTpl.category,
      prompt: 'Create a modern business consulting website with metrics and inquiry form',
      website: JSON.parse(JSON.stringify(businessTpl.website)),
      messages: [
        {
          id: 'msg-1',
          role: 'user',
          content: 'Create a modern business consulting website with metrics and inquiry form',
          timestamp: new Date(now - 86400000 * 2).toISOString(),
          modeUsed: 'demo',
        },
        {
          id: 'msg-2',
          role: 'assistant',
          content:
            'Generated Meridian Advisory with 4 structured sections: Hero, Client Outcomes KPIs, Advisory Practices, and Partner Inquiry Form.',
          timestamp: new Date(now - 86400000 * 2 + 1200).toISOString(),
          moduleUsed: 'AI Website Generator',
          providerUsed: 'Demo Engine',
          modeUsed: 'demo',
        },
      ],
      files: [],
      createdAt: new Date(now - 86400000 * 2).toISOString(),
      updatedAt: new Date(now - 3600000 * 4).toISOString(),
      isStarred: true,
    },
    {
      id: 'proj-starter-2',
      name: 'MetroLink Information Portal',
      description: transitTpl.description,
      category: transitTpl.category,
      prompt: 'Create a railway information portal with corridor status and timetable metrics',
      website: JSON.parse(JSON.stringify(transitTpl.website)),
      messages: [
        {
          id: 'msg-3',
          role: 'user',
          content: 'Create a railway information portal with corridor status and timetable metrics',
          timestamp: new Date(now - 86400000).toISOString(),
          modeUsed: 'demo',
        },
        {
          id: 'msg-4',
          role: 'assistant',
          content:
            'Built MetroLink Portal featuring live corridor cards, network punctuality KPIs, and operator navigation.',
          timestamp: new Date(now - 86400000 + 1500).toISOString(),
          moduleUsed: 'Dashboard Designer',
          providerUsed: 'Demo Engine',
          modeUsed: 'demo',
        },
      ],
      files: [],
      createdAt: new Date(now - 86400000).toISOString(),
      updatedAt: new Date(now - 3600000 * 12).toISOString(),
      isStarred: false,
    },
    {
      id: 'proj-starter-3',
      name: 'Vesper Objects Storefront',
      description: ecomTpl.description,
      category: ecomTpl.category,
      prompt: 'Create a minimalist e-commerce website for ceramic and brass home goods',
      website: JSON.parse(JSON.stringify(ecomTpl.website)),
      messages: [
        {
          id: 'msg-5',
          role: 'user',
          content: 'Create a minimalist e-commerce website for ceramic and brass home goods',
          timestamp: new Date(now - 86400000 * 3).toISOString(),
          modeUsed: 'demo',
        },
        {
          id: 'msg-6',
          role: 'assistant',
          content:
            'Generated Vesper Objects storefront with product catalog cards, pricing tags, and material guarantee section.',
          timestamp: new Date(now - 86400000 * 3 + 1100).toISOString(),
          moduleUsed: 'E-commerce Website Designer',
          providerUsed: 'Demo Engine',
          modeUsed: 'demo',
        },
      ],
      files: [],
      createdAt: new Date(now - 86400000 * 3).toISOString(),
      updatedAt: new Date(now - 86400000).toISOString(),
      isStarred: false,
    },
  ];
}

function createStarterCredits(): CreditState {
  const now = Date.now();
  return {
    totalAllowance: 500,
    used: 45,
    logs: [
      {
        id: 'cl-1',
        action: 'Full Website Generation',
        projectName: 'Meridian Corporate Portal',
        creditsUsed: 20,
        provider: 'Demo Engine',
        mode: 'demo',
        timestamp: new Date(now - 86400000 * 2).toISOString(),
      },
      {
        id: 'cl-2',
        action: 'Dashboard Portal Generation',
        projectName: 'MetroLink Information Portal',
        creditsUsed: 15,
        provider: 'Demo Engine',
        mode: 'demo',
        timestamp: new Date(now - 86400000).toISOString(),
      },
      {
        id: 'cl-3',
        action: 'Storefront Theme Refinement',
        projectName: 'Vesper Objects Storefront',
        creditsUsed: 10,
        provider: 'Demo Engine',
        mode: 'demo',
        timestamp: new Date(now - 3600000 * 6).toISOString(),
      },
    ],
  };
}

function createStarterHistory(projects: ProjectRecord[]): HistoryEvent[] {
  return projects.map((p, idx) => ({
    id: `hist-${idx + 1}`,
    projectId: p.id,
    projectName: p.name,
    actionType: 'generated',
    summary: `Initial website structure created from prompt: "${p.prompt.slice(0, 72)}"`,
    timestamp: p.createdAt,
    snapshotWebsite: JSON.parse(JSON.stringify(p.website)),
  }));
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const storageService = {
  loadProjects(): ProjectRecord[] {
    const raw = localStorage.getItem(KEYS.PROJECTS);
    if (!raw) {
      const starters = createStarterProjects();
      localStorage.setItem(KEYS.PROJECTS, JSON.stringify(starters));
      return starters;
    }
    return safeParse<ProjectRecord[]>(raw, createStarterProjects());
  },

  saveProjects(projects: ProjectRecord[]): void {
    localStorage.setItem(KEYS.PROJECTS, JSON.stringify(projects));
  },

  loadSettings(): AppSettings {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    return { ...DEFAULT_SETTINGS, ...safeParse<Partial<AppSettings>>(raw, {}) };
  },

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  loadUser(): UserProfile {
    const raw = localStorage.getItem(KEYS.USER);
    if (!raw) {
      localStorage.setItem(KEYS.USER, JSON.stringify(DEFAULT_USER));
      return DEFAULT_USER;
    }
    return { ...DEFAULT_USER, ...safeParse<Partial<UserProfile>>(raw, {}) };
  },

  saveUser(user: UserProfile): void {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },

  loadCredits(): CreditState {
    const raw = localStorage.getItem(KEYS.CREDITS);
    if (!raw) {
      const starter = createStarterCredits();
      localStorage.setItem(KEYS.CREDITS, JSON.stringify(starter));
      return starter;
    }
    return safeParse<CreditState>(raw, createStarterCredits());
  },

  saveCredits(credits: CreditState): void {
    localStorage.setItem(KEYS.CREDITS, JSON.stringify(credits));
  },

  loadHistory(projects: ProjectRecord[]): HistoryEvent[] {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) {
      const starter = createStarterHistory(projects);
      localStorage.setItem(KEYS.HISTORY, JSON.stringify(starter));
      return starter;
    }
    return safeParse<HistoryEvent[]>(raw, []);
  },

  saveHistory(history: HistoryEvent[]): void {
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(history.slice(0, 60)));
  },

  loadSubscription(): SubscriptionState {
    const raw = localStorage.getItem(KEYS.SUBSCRIPTION);
    return { ...DEFAULT_SUBSCRIPTION, ...safeParse<Partial<SubscriptionState>>(raw, {}) };
  },

  saveSubscription(sub: SubscriptionState): void {
    localStorage.setItem(KEYS.SUBSCRIPTION, JSON.stringify(sub));
  },

  loadPayments(): PaymentRecord[] {
    const raw = localStorage.getItem(KEYS.PAYMENTS);
    return safeParse<PaymentRecord[]>(raw, []);
  },

  savePayments(payments: PaymentRecord[]): void {
    localStorage.setItem(KEYS.PAYMENTS, JSON.stringify(payments.slice(0, 50)));
  },

  loadMultiScreenProject(): MultiScreenProject | null {
    const raw = localStorage.getItem(KEYS.MULTISCREEN);
    if (!raw) return null;
    return safeParse<MultiScreenProject | null>(raw, null);
  },

  saveMultiScreenProject(project: MultiScreenProject): void {
    localStorage.setItem(KEYS.MULTISCREEN, JSON.stringify(project));
  },
};
