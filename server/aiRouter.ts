import { GoogleGenAI, Type } from '@google/genai';

export type AIProviderId =
  | 'gemini'
  | 'openai'
  | 'deepseek'
  | 'anthropic'
  | 'groq'
  | 'openrouter'
  | 'mistral'
  | 'qwen';

export type AITaskCategory =
  | 'full-site'
  | 'dashboard-data'
  | 'copywriting'
  | 'theme-refinement'
  | 'section-edit';

export interface AIProviderStatus {
  id: AIProviderId;
  name: string;
  configured: boolean;
  defaultModel: string;
  models: string[];
  strengths: string;
  tierNote: string;
  statusLabel: string;
}

export interface AIRouterConfig {
  routingMode: 'auto' | 'manual';
  preferredProvider: AIProviderId;
  selectedModels: Record<AIProviderId, string>;
  maxRetries: number;
  fallbackToDemoOnRateLimit: boolean;
}

const DEFAULT_ROUTER_CONFIG: AIRouterConfig = {
  routingMode: 'auto',
  preferredProvider: 'gemini',
  selectedModels: {
    gemini: 'gemini-4-hydrogen',
    openai: 'gpt-4o-mini',
    deepseek: 'deepseek-chat',
    anthropic: 'claude-3-5-haiku-latest',
    groq: 'llama-3.3-70b-versatile',
    openrouter: 'google/gemini-2.5-pro',
    mistral: 'mistral-small-latest',
    qwen: 'qwen-plus',
  },
  maxRetries: 1,
  fallbackToDemoOnRateLimit: false,
};

// Non-secret runtime configuration kept in server memory (never stores API keys)
let routerConfig: AIRouterConfig = structuredClone(DEFAULT_ROUTER_CONFIG);

const ALLOWED_PROVIDERS: AIProviderId[] = [
  'gemini',
  'openai',
  'deepseek',
  'anthropic',
  'groq',
  'openrouter',
  'mistral',
  'qwen',
];

function hasEnvSecret(name: string, placeholder?: string): boolean {
  const val = process.env[name]?.trim();
  if (!val) return false;
  if (placeholder && val === placeholder) return false;
  return true;
}

export function getProvidersStatus(): AIProviderStatus[] {
  return [
    {
      id: 'gemini',
      name: 'Google Gemini',
      configured: hasEnvSecret('GEMINI_API_KEY', 'MY_GEMINI_API_KEY'),
      defaultModel: routerConfig.selectedModels.gemini,
      models: ['gemini-4-hydrogen', 'gemini-4-neon', 'gemini-3.1-flash-lite'],
      strengths: 'Structured website schemas, multi-screen synthesis, and multimodal briefs',
      tierNote: 'Free tier available subject to provider quota limits',
      statusLabel: hasEnvSecret('GEMINI_API_KEY', 'MY_GEMINI_API_KEY')
        ? 'Configured on server'
        : 'Not configured (GEMINI_API_KEY unset)',
    },
    {
      id: 'openai',
      name: 'OpenAI / ChatGPT',
      configured: hasEnvSecret('OPENAI_API_KEY'),
      defaultModel: routerConfig.selectedModels.openai,
      models: ['gpt-4o-mini', 'gpt-4o', 'o3-mini'],
      strengths: 'JSON layout generation, SaaS landing copy, and UI component systems',
      tierNote: 'Usage-billed API (trial credits when offered by provider)',
      statusLabel: hasEnvSecret('OPENAI_API_KEY')
        ? 'Configured on server'
        : 'Not configured (OPENAI_API_KEY unset)',
    },
    {
      id: 'deepseek',
      name: 'DeepSeek',
      configured: hasEnvSecret('DEEPSEEK_API_KEY'),
      defaultModel: routerConfig.selectedModels.deepseek,
      models: ['deepseek-chat', 'deepseek-reasoner'],
      strengths: 'High-efficiency portal architecture, multi-screen flows, and code logic',
      tierNote: 'Low-cost API tiers; introductory credits subject to provider policy',
      statusLabel: hasEnvSecret('DEEPSEEK_API_KEY')
        ? 'Configured on server'
        : 'Not configured (DEEPSEEK_API_KEY unset)',
    },
    {
      id: 'anthropic',
      name: 'Anthropic Claude',
      configured: hasEnvSecret('ANTHROPIC_API_KEY'),
      defaultModel: routerConfig.selectedModels.anthropic,
      models: ['claude-3-5-haiku-latest', 'claude-3-7-sonnet-latest'],
      strengths: 'Editorial copywriting, complex business portals, and architectural clarity',
      tierNote: 'Usage-billed API',
      statusLabel: hasEnvSecret('ANTHROPIC_API_KEY')
        ? 'Configured on server'
        : 'Not configured (ANTHROPIC_API_KEY unset)',
    },
    {
      id: 'groq',
      name: 'Groq',
      configured: hasEnvSecret('GROQ_API_KEY'),
      defaultModel: routerConfig.selectedModels.groq,
      models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'],
      strengths: 'Ultra-low-latency section edits, quick iterations, and theme swaps',
      tierNote: 'Rate-limited free tier available; subject to provider quotas',
      statusLabel: hasEnvSecret('GROQ_API_KEY')
        ? 'Configured on server'
        : 'Not configured (GROQ_API_KEY unset)',
    },
    {
      id: 'openrouter',
      name: 'OpenRouter',
      configured: hasEnvSecret('OPENROUTER_API_KEY'),
      defaultModel: routerConfig.selectedModels.openrouter,
      models: [
        'google/gemini-2.5-pro',
        'anthropic/claude-3.5-sonnet',
        'meta-llama/llama-3.3-70b-instruct',
        'deepseek/deepseek-chat:free',
      ],
      strengths: 'Unified multi-model failover and cross-provider routing',
      tierNote: 'Includes rate-limited free community models alongside paid models',
      statusLabel: hasEnvSecret('OPENROUTER_API_KEY')
        ? 'Configured on server'
        : 'Not configured (OPENROUTER_API_KEY unset)',
    },
    {
      id: 'mistral',
      name: 'Mistral AI',
      configured: hasEnvSecret('MISTRAL_API_KEY'),
      defaultModel: routerConfig.selectedModels.mistral,
      models: ['mistral-small-latest', 'mistral-large-latest', 'codestral-latest'],
      strengths: 'Structured UI layouts, multilingual copy, and responsive page generation',
      tierNote: 'Free experiment tier available with rate limits',
      statusLabel: hasEnvSecret('MISTRAL_API_KEY')
        ? 'Configured on server'
        : 'Not configured (MISTRAL_API_KEY unset)',
    },
    {
      id: 'qwen',
      name: 'Qwen AI',
      configured: hasEnvSecret('QWEN_API_KEY'),
      defaultModel: routerConfig.selectedModels.qwen,
      models: ['qwen-plus', 'qwen-turbo', 'qwen-max'],
      strengths: 'Structured component schemas, enterprise dashboards, and bilingual flows',
      tierNote: 'Free quota may apply via DashScope; subject to provider limits',
      statusLabel: hasEnvSecret('QWEN_API_KEY')
        ? 'Configured on server'
        : 'Not configured (QWEN_API_KEY unset)',
    },
  ];
}

export function getRouterConfig(): AIRouterConfig {
  return structuredClone(routerConfig);
}

export function updateRouterConfig(patch: Partial<AIRouterConfig>): AIRouterConfig {
  if (patch.routingMode === 'auto' || patch.routingMode === 'manual') {
    routerConfig.routingMode = patch.routingMode;
  }
  if (patch.preferredProvider && ALLOWED_PROVIDERS.includes(patch.preferredProvider)) {
    routerConfig.preferredProvider = patch.preferredProvider;
  }
  if (patch.selectedModels && typeof patch.selectedModels === 'object') {
    for (const p of ALLOWED_PROVIDERS) {
      const m = patch.selectedModels[p];
      if (typeof m === 'string' && m.trim()) {
        routerConfig.selectedModels[p] = m.trim();
      }
    }
  }
  if (typeof patch.maxRetries === 'number' && patch.maxRetries >= 0 && patch.maxRetries <= 3) {
    routerConfig.maxRetries = Math.floor(patch.maxRetries);
  }
  if (typeof patch.fallbackToDemoOnRateLimit === 'boolean') {
    routerConfig.fallbackToDemoOnRateLimit = patch.fallbackToDemoOnRateLimit;
  }
  return getRouterConfig();
}

export function selectProviderForTask(task: AITaskCategory): {
  provider: AIProviderId;
  model: string;
  configured: boolean;
  routingReason: string;
} {
  const statuses = getProvidersStatus();
  const statusMap = new Map(statuses.map((s) => [s.id, s]));

  if (routerConfig.routingMode === 'manual') {
    const preferred = statusMap.get(routerConfig.preferredProvider)!;
    return {
      provider: preferred.id,
      model: routerConfig.selectedModels[preferred.id],
      configured: preferred.configured,
      routingReason: `Manual admin override selected ${preferred.name}.`,
    };
  }

  // Task-based priority order across all 8 providers
  const priorityByTask: Record<AITaskCategory, AIProviderId[]> = {
    'full-site': ['gemini', 'openai', 'deepseek', 'anthropic', 'openrouter', 'mistral', 'qwen', 'groq'],
    'dashboard-data': ['gemini', 'deepseek', 'openai', 'qwen', 'groq', 'openrouter', 'mistral', 'anthropic'],
    copywriting: ['anthropic', 'openai', 'gemini', 'mistral', 'openrouter', 'deepseek', 'qwen', 'groq'],
    'theme-refinement': ['groq', 'gemini', 'mistral', 'openai', 'qwen', 'deepseek', 'openrouter', 'anthropic'],
    'section-edit': ['groq', 'gemini', 'mistral', 'deepseek', 'openai', 'qwen', 'anthropic', 'openrouter'],
  };

  const candidates = priorityByTask[task] || priorityByTask['full-site'];
  for (const id of candidates) {
    const st = statusMap.get(id)!;
    if (st.configured) {
      return {
        provider: id,
        model: routerConfig.selectedModels[id],
        configured: true,
        routingReason: `Auto-routed "${task}" task to configured provider ${st.name}.`,
      };
    }
  }

  const primaryChoice = statusMap.get(candidates[0])!;
  return {
    provider: primaryChoice.id,
    model: routerConfig.selectedModels[primaryChoice.id],
    configured: false,
    routingReason: `No live provider keys configured on server for "${task}" task.`,
  };
}

const websiteResponseSchema = {
  type: Type.OBJECT,
  properties: {
    brandName: { type: Type.STRING },
    tagline: { type: Type.STRING },
    category: { type: Type.STRING },
    theme: {
      type: Type.OBJECT,
      properties: {
        primaryColor: { type: Type.STRING },
        secondaryColor: { type: Type.STRING },
        accentColor: { type: Type.STRING },
        backgroundColor: { type: Type.STRING },
        surfaceColor: { type: Type.STRING },
        textColor: { type: Type.STRING },
        headingFont: { type: Type.STRING },
        bodyFont: { type: Type.STRING },
        spacing: { type: Type.STRING },
        borderRadius: { type: Type.STRING },
      },
    },
    navigation: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          href: { type: Type.STRING },
        },
      },
    },
    headerCta: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        label: { type: Type.STRING },
        href: { type: Type.STRING },
        variant: { type: Type.STRING },
      },
    },
    sections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING },
          layout: { type: Type.STRING },
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          body: { type: Type.STRING },
          badgeText: { type: Type.STRING },
          buttons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                label: { type: Type.STRING },
                href: { type: Type.STRING },
                variant: { type: Type.STRING },
              },
            },
          },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                description: { type: Type.STRING },
                metric: { type: Type.STRING },
                price: { type: Type.STRING },
                tag: { type: Type.STRING },
                ctaLabel: { type: Type.STRING },
              },
            },
          },
          formFields: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                label: { type: Type.STRING },
                type: { type: Type.STRING },
                placeholder: { type: Type.STRING },
                required: { type: Type.BOOLEAN },
              },
            },
          },
        },
      },
    },
    footer: {
      type: Type.OBJECT,
      properties: {
        copyright: { type: Type.STRING },
        description: { type: Type.STRING },
        columns: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              links: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    href: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

export class ProviderRouteError extends Error {
  status: number;
  code: string;
  provider: AIProviderId;

  constructor(message: string, status: number, code: string, provider: AIProviderId) {
    super(message);
    this.status = status;
    this.code = code;
    this.provider = provider;
  }
}

async function callOpenAICompatible(params: {
  url: string;
  apiKey: string;
  model: string;
  provider: AIProviderId;
  systemInstruction: string;
  userPrompt: string;
  extraHeaders?: Record<string, string>;
}): Promise<string> {
  const res = await fetch(params.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.apiKey}`,
      ...(params.extraHeaders || {}),
    },
    body: JSON.stringify({
      model: params.model,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: params.systemInstruction },
        { role: 'user', content: params.userPrompt },
      ],
    }),
  });

  if (res.status === 429) {
    throw new ProviderRouteError(
      `${params.provider.toUpperCase()} rate limit exceeded (429). Please retry shortly or use Demo Mode.`,
      429,
      'RATE_LIMITED',
      params.provider
    );
  }
  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new ProviderRouteError(
      `${params.provider.toUpperCase()} returned HTTP ${res.status}: ${errBody.slice(0, 180)}`,
      502,
      'UPSTREAM_ERROR',
      params.provider
    );
  }

  const json = await res.json();
  const content = (json.choices?.[0]?.message?.content ?? '').trim();
  return content.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
}

async function callAnthropic(params: {
  apiKey: string;
  model: string;
  systemInstruction: string;
  userPrompt: string;
}): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': params.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: params.model,
      max_tokens: 4096,
      system: `${params.systemInstruction}\nReturn ONLY valid JSON matching the requested schema without markdown fences.`,
      messages: [{ role: 'user', content: params.userPrompt }],
    }),
  });

  if (res.status === 429) {
    throw new ProviderRouteError(
      'Anthropic rate limit exceeded (429). Retry shortly or use Demo Mode.',
      429,
      'RATE_LIMITED',
      'anthropic'
    );
  }
  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new ProviderRouteError(
      `Anthropic returned HTTP ${res.status}: ${errBody.slice(0, 180)}`,
      502,
      'UPSTREAM_ERROR',
      'anthropic'
    );
  }

  const json = await res.json();
  const text = json.content?.[0]?.text ?? '';
  return text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
}

async function dispatchToProvider(params: {
  provider: AIProviderId;
  model: string;
  systemInstruction: string;
  userPrompt: string;
  useWebsiteSchema?: boolean;
}): Promise<string> {
  if (params.provider === 'gemini') {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    const response = await ai.models.generateContent({
      model: params.model,
      contents: params.userPrompt,
      config: {
        systemInstruction: params.systemInstruction,
        responseMimeType: 'application/json',
        ...(params.useWebsiteSchema ? { responseSchema: websiteResponseSchema } : {}),
      },
    });
    return (response.text ?? '').trim();
  }

  if (params.provider === 'openai') {
    return callOpenAICompatible({
      url: 'https://api.openai.com/v1/chat/completions',
      apiKey: process.env.OPENAI_API_KEY!,
      model: params.model,
      provider: 'openai',
      systemInstruction: params.systemInstruction,
      userPrompt: params.userPrompt,
    });
  }

  if (params.provider === 'deepseek') {
    return callOpenAICompatible({
      url: 'https://api.deepseek.com/chat/completions',
      apiKey: process.env.DEEPSEEK_API_KEY!,
      model: params.model,
      provider: 'deepseek',
      systemInstruction: params.systemInstruction,
      userPrompt: params.userPrompt,
    });
  }

  if (params.provider === 'groq') {
    return callOpenAICompatible({
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: process.env.GROQ_API_KEY!,
      model: params.model,
      provider: 'groq',
      systemInstruction: params.systemInstruction,
      userPrompt: params.userPrompt,
    });
  }

  if (params.provider === 'openrouter') {
    return callOpenAICompatible({
      url: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey: process.env.OPENROUTER_API_KEY!,
      model: params.model,
      provider: 'openrouter',
      systemInstruction: params.systemInstruction,
      userPrompt: params.userPrompt,
      extraHeaders: {
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': 'RaiDesign-AI',
      },
    });
  }

  if (params.provider === 'mistral') {
    return callOpenAICompatible({
      url: 'https://api.mistral.ai/v1/chat/completions',
      apiKey: process.env.MISTRAL_API_KEY!,
      model: params.model,
      provider: 'mistral',
      systemInstruction: params.systemInstruction,
      userPrompt: params.userPrompt,
    });
  }

  if (params.provider === 'qwen') {
    return callOpenAICompatible({
      url: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
      apiKey: process.env.QWEN_API_KEY!,
      model: params.model,
      provider: 'qwen',
      systemInstruction: params.systemInstruction,
      userPrompt: params.userPrompt,
    });
  }

  return callAnthropic({
    apiKey: process.env.ANTHROPIC_API_KEY!,
    model: params.model,
    systemInstruction: params.systemInstruction,
    userPrompt: params.userPrompt,
  });
}

export async function generateWebsiteViaRouter(params: {
  prompt: string;
  taskCategory?: AITaskCategory;
  moduleFocus?: string;
  currentWebsite?: unknown;
  targetSectionId?: string;
  attachmentNotes?: string;
}): Promise<{
  website: unknown;
  provider: AIProviderId;
  model: string;
  routingReason: string;
  summary: string;
}> {
  const task: AITaskCategory =
    params.taskCategory || (params.targetSectionId ? 'section-edit' : 'full-site');
  const route = selectProviderForTask(task);

  if (!route.configured) {
    throw new ProviderRouteError(
      'No live AI provider key is configured on this server. Configure a provider key in server secrets or continue with Demo Mode.',
      503,
      'AI_NOT_CONFIGURED',
      route.provider
    );
  }

  const isSectionRefine = Boolean(params.targetSectionId && params.currentWebsite);
  const systemInstruction = `You are RaiDesign-AI, a senior web architect and UI designer.
Generate structured, realistic, production-quality website or portal specifications in JSON.
Rules:
- Focus strictly on websites, business portals, dashboards, stores, blogs, and SaaS interfaces (never games).
- Provide rich, realistic, domain-accurate copy (no "Lorem ipsum").
- Section "type" MUST be one of: hero, features, metrics, cards, pricing, form, testimonials, cta.
- Section "layout" MUST be one of: grid, split, centered, list.
- Theme "headingFont" and "bodyFont" MUST be one of: Plus Jakarta Sans, DM Sans, Manrope, Fraunces, JetBrains Mono.
- Theme "spacing" MUST be one of: compact, comfortable, relaxed.
- Theme "borderRadius" MUST be one of: sharp, rounded, soft.
- Ensure strong contrast between backgroundColor (#ffffff, #f8fafc, or #0f172a) and textColor (#0f172a or #f8fafc).
- Generate 4 to 6 cohesive sections when creating a full site.
${params.moduleFocus ? `- Active AI Module Focus: ${params.moduleFocus}` : ''}`;

  const userPrompt = isSectionRefine
    ? `Update the existing website JSON below based on this user request for section "${params.targetSectionId}":
User request: ${params.prompt}
${params.attachmentNotes ? `Uploaded file context: ${params.attachmentNotes}` : ''}
Existing website JSON:
${JSON.stringify(params.currentWebsite)}
Return ONLY the complete updated website JSON.`
    : params.currentWebsite
    ? `Refine or transform the existing website based on this user request:
User request: ${params.prompt}
${params.attachmentNotes ? `Uploaded file context: ${params.attachmentNotes}` : ''}
Existing website JSON:
${JSON.stringify(params.currentWebsite)}
Return ONLY the complete updated website JSON.`
    : `Create a complete website or portal JSON for this request:
"${params.prompt}"
${params.attachmentNotes ? `Uploaded file context: ${params.attachmentNotes}` : ''}`;

  let attempts = 0;
  const maxAttempts = 1 + routerConfig.maxRetries;

  while (attempts < maxAttempts) {
    attempts += 1;
    try {
      const rawText = await dispatchToProvider({
        provider: route.provider,
        model: route.model,
        systemInstruction,
        userPrompt,
        useWebsiteSchema: true,
      });

      if (!rawText) {
        throw new ProviderRouteError(
          'The selected AI provider returned an empty response.',
          502,
          'EMPTY_AI_RESPONSE',
          route.provider
        );
      }

      const parsed = JSON.parse(rawText);
      return {
        website: parsed,
        provider: route.provider,
        model: route.model,
        routingReason: route.routingReason,
        summary: isSectionRefine
          ? `Updated section via ${route.provider} (${route.model}).`
          : `Generated "${parsed.brandName || 'Custom Website'}" via ${route.provider} (${route.model}).`,
      };
    } catch (err: unknown) {
      if (
        err instanceof ProviderRouteError &&
        err.code === 'RATE_LIMITED' &&
        attempts < maxAttempts
      ) {
        await new Promise((r) => setTimeout(r, 700 * attempts));
        continue;
      }
      if (err instanceof ProviderRouteError) throw err;
      const msg = err instanceof Error ? err.message : 'Unexpected provider error';
      if (msg.includes('429') || msg.toLowerCase().includes('resource_exhausted')) {
        throw new ProviderRouteError(
          `Rate limit hit on ${route.provider}. Retry shortly or use Demo Mode.`,
          429,
          'RATE_LIMITED',
          route.provider
        );
      }
      throw new ProviderRouteError(msg, 502, 'AI_GENERATION_FAILED', route.provider);
    }
  }

  throw new ProviderRouteError(
    'Provider exhausted retries.',
    502,
    'AI_GENERATION_FAILED',
    route.provider
  );
}

export async function generateMultiScreenSuiteViaRouter(params: {
  prompt: string;
  screenCount: number;
  designStyle: string;
  layout: string;
  screenType: string;
  colorTheme: string;
}): Promise<{
  projectName: string;
  screens: Array<{
    name: string;
    role: string;
    group: string;
    website: unknown;
  }>;
  provider: AIProviderId;
  model: string;
  routingReason: string;
}> {
  const route = selectProviderForTask('full-site');
  if (!route.configured) {
    throw new ProviderRouteError(
      'No live AI provider key is configured on this server. Using Multi-Screen Demo Synthesizer.',
      503,
      'AI_NOT_CONFIGURED',
      route.provider
    );
  }

  const clampedCount = Math.max(1, Math.min(12, Math.floor(params.screenCount || 6)));
  const systemInstruction = `You are RaiDesign-AI Multi-Screen Architect.
Return a JSON object with:
{
  "projectName": "string",
  "screens": [
    {
      "name": "Screen Name (e.g. Landing Page, Login, Dashboard, Student Management, Settings)",
      "role": "short role identifier",
      "group": "Public | Auth | Operations | Administration",
      "website": {
        "brandName": "string",
        "tagline": "string",
        "category": "string",
        "theme": {
          "primaryColor": "#0F3D6E",
          "secondaryColor": "#1E293B",
          "accentColor": "#D99B06",
          "backgroundColor": "#ffffff",
          "surfaceColor": "#f8fafc",
          "textColor": "#0f172a",
          "headingFont": "Plus Jakarta Sans",
          "bodyFont": "DM Sans",
          "spacing": "comfortable",
          "borderRadius": "rounded"
        },
        "navigation": [{"id":"n1","label":"string","href":"#"}],
        "headerCta": {"id":"cta","label":"string","href":"#","variant":"primary"},
        "sections": [
          {
            "id":"s1","type":"hero|features|metrics|cards|pricing|form|testimonials|cta",
            "layout":"grid|split|centered|list","title":"string","subtitle":"string",
            "buttons":[{"id":"b1","label":"string","href":"#","variant":"primary"}],
            "items":[{"id":"i1","title":"string","description":"string","metric":"optional","tag":"optional"}]
          }
        ],
        "footer":{"copyright":"string","description":"string","columns":[]}
      }
    }
  ]
}
Generate exactly ${clampedCount} distinct, cohesive screens matching the style "${params.designStyle}", layout "${params.layout}", screenType "${params.screenType}", colorTheme "${params.colorTheme}".`;

  const rawText = await dispatchToProvider({
    provider: route.provider,
    model: route.model,
    systemInstruction,
    userPrompt: `Create a cohesive ${clampedCount}-screen ${params.screenType} project for: "${params.prompt}". Return ONLY valid JSON.`,
    useWebsiteSchema: false,
  });

  if (!rawText) {
    throw new ProviderRouteError(
      'AI provider returned empty multi-screen output.',
      502,
      'EMPTY_AI_RESPONSE',
      route.provider
    );
  }

  const parsed = JSON.parse(rawText);
  return {
    projectName: parsed.projectName || 'Multi-Screen Project',
    screens: Array.isArray(parsed.screens) ? parsed.screens : [],
    provider: route.provider,
    model: route.model,
    routingReason: route.routingReason,
  };
}
