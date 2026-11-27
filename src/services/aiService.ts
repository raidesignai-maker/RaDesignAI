import {
  AIProviderInfo,
  AIRouterConfig,
  AITaskCategory,
  GeneratedWebsite,
  UploadedFile,
} from '../types';
import { generateDemoWebsite } from './demoGenerator';

export interface AIGenerationRequest {
  prompt: string;
  moduleId?: string;
  moduleFocus?: string;
  taskCategory?: AITaskCategory;
  currentWebsite?: GeneratedWebsite;
  targetSectionId?: string;
  attachments?: UploadedFile[];
  forceDemo?: boolean;
}

export interface AIGenerationResult {
  ok: boolean;
  website?: GeneratedWebsite;
  summary?: string;
  provider?: string;
  model?: string;
  routingReason?: string;
  modeUsed: 'ai' | 'demo';
  error?: string;
  code?: string;
  canUseDemo?: boolean;
}

function normalizeWebsite(raw: Partial<GeneratedWebsite>, fallbackPrompt: string): GeneratedWebsite {
  const fallback = generateDemoWebsite({ prompt: fallbackPrompt }).website;
  return {
    id: raw.id || `site-${Date.now()}`,
    brandName: raw.brandName || fallback.brandName,
    tagline: raw.tagline || fallback.tagline,
    category: raw.category || fallback.category,
    theme: {
      ...fallback.theme,
      ...(raw.theme || {}),
    },
    navigation:
      Array.isArray(raw.navigation) && raw.navigation.length > 0
        ? raw.navigation
        : fallback.navigation,
    headerCta: raw.headerCta?.label ? raw.headerCta : fallback.headerCta,
    sections:
      Array.isArray(raw.sections) && raw.sections.length > 0
        ? raw.sections.map((sec, idx) => ({
            id: sec.id || `sec-${Date.now()}-${idx}`,
            type: sec.type || 'features',
            layout: sec.layout || 'grid',
            title: sec.title || 'Section Title',
            subtitle: sec.subtitle || '',
            body: sec.body,
            badgeText: sec.badgeText,
            imageUrl: sec.imageUrl,
            buttons: Array.isArray(sec.buttons) ? sec.buttons : [],
            items: Array.isArray(sec.items) ? sec.items : [],
            formFields: Array.isArray(sec.formFields) ? sec.formFields : undefined,
          }))
        : fallback.sections,
    footer: raw.footer?.copyright ? raw.footer : fallback.footer,
  };
}

export const aiService = {
  async checkHealth(): Promise<{
    aiConfigured: boolean;
    configuredProviders: string[];
    googleAuthConfigured: boolean;
    razorpayConfigured: boolean;
  }> {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) {
        return {
          aiConfigured: false,
          configuredProviders: [],
          googleAuthConfigured: false,
          razorpayConfigured: false,
        };
      }
      const data = await res.json();
      return {
        aiConfigured: Boolean(data.aiConfigured),
        configuredProviders: Array.isArray(data.configuredProviders)
          ? data.configuredProviders
          : [],
        googleAuthConfigured: Boolean(data.googleAuthConfigured),
        razorpayConfigured: Boolean(data.razorpayConfigured),
      };
    } catch {
      return {
        aiConfigured: false,
        configuredProviders: [],
        googleAuthConfigured: false,
        razorpayConfigured: false,
      };
    }
  },

  async fetchProvidersStatus(): Promise<{
    providers: AIProviderInfo[];
    config: AIRouterConfig;
  } | null> {
    try {
      const res = await fetch('/api/ai/providers');
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  async updateRouterConfig(patch: Partial<AIRouterConfig>): Promise<{
    providers: AIProviderInfo[];
    config: AIRouterConfig;
  } | null> {
    try {
      const res = await fetch('/api/ai/providers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  async generateWebsite(req: AIGenerationRequest): Promise<AIGenerationResult> {
    const trimmed = req.prompt.trim();
    if (!trimmed) {
      return {
        ok: false,
        modeUsed: 'demo',
        error: 'Please enter a prompt describing the website or portal you want to create.',
        canUseDemo: false,
      };
    }

    if (req.forceDemo) {
      await new Promise((r) => setTimeout(r, 450));
      const demo = generateDemoWebsite({
        prompt: trimmed,
        moduleId: req.moduleId,
        currentWebsite: req.currentWebsite,
        targetSectionId: req.targetSectionId,
        attachments: req.attachments,
      });
      return {
        ok: true,
        website: demo.website,
        summary: demo.summary,
        provider: 'Demo Engine',
        model: 'demo-synthesizer',
        modeUsed: 'demo',
      };
    }

    const attachmentNotes = req.attachments
      ?.map((f) => `${f.name} (${f.extension})${f.textPreview ? `: ${f.textPreview.slice(0, 400)}` : ''}`)
      .join(' | ');

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          taskCategory: req.taskCategory,
          moduleFocus: req.moduleFocus,
          currentWebsite: req.currentWebsite,
          targetSectionId: req.targetSectionId,
          attachmentNotes,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        return {
          ok: false,
          modeUsed: 'ai',
          code: data.error,
          provider: data.provider,
          error:
            data.message ||
            `Server returned ${res.status}. You can retry or switch to Demo Mode.`,
          canUseDemo: data.canUseDemo !== false,
        };
      }

      if (!data.website) {
        return {
          ok: false,
          modeUsed: 'ai',
          error: 'No website payload was returned. Please retry or use Demo Mode.',
          canUseDemo: true,
        };
      }

      const normalized = normalizeWebsite(data.website, trimmed);
      const attachedImg = req.attachments?.find((f) => f.mimeType.startsWith('image/') && f.dataUrl);
      if (attachedImg?.dataUrl && normalized.sections[0] && !normalized.sections[0].imageUrl) {
        normalized.sections[0].imageUrl = attachedImg.dataUrl;
      }

      return {
        ok: true,
        website: normalized,
        summary: data.summary || `Generated ${normalized.brandName}.`,
        provider: data.provider,
        model: data.model,
        routingReason: data.routingReason,
        modeUsed: 'ai',
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return {
        ok: false,
        modeUsed: 'ai',
        error: `Could not reach the AI service (${msg}). Your prompt is preserved—retry or continue with Demo Mode.`,
        canUseDemo: true,
      };
    }
  },

  async generateMultiScreenSuite(req: {
    prompt: string;
    screenCount: number;
    designStyle: string;
    layout: string;
    screenType: string;
    colorTheme: string;
  }): Promise<{
    ok: boolean;
    projectName?: string;
    screens?: Array<{
      name: string;
      role: string;
      group: string;
      website: GeneratedWebsite;
    }>;
    provider?: string;
    model?: string;
    error?: string;
  }> {
    try {
      const res = await fetch('/api/ai/multi-screen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.screens) || data.screens.length === 0) {
        return {
          ok: false,
          error: data.message || `Multi-screen AI returned HTTP ${res.status}`,
        };
      }
      return {
        ok: true,
        projectName: data.projectName,
        screens: data.screens.map((s: { name?: string; role?: string; group?: string; website?: Partial<GeneratedWebsite> }, i: number) => ({
          name: s.name || `Screen ${i + 1}`,
          role: s.role || 'page',
          group: s.group || 'General',
          website: normalizeWebsite(s.website || {}, `${req.prompt} - ${s.name || ''}`),
        })),
        provider: data.provider,
        model: data.model,
      };
    } catch (err: unknown) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Network error calling multi-screen AI',
      };
    }
  },
};
