import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  generateMultiScreenSuiteViaRouter,
  generateWebsiteViaRouter,
  getProvidersStatus,
  getRouterConfig,
  ProviderRouteError,
  updateRouterConfig,
} from './server/aiRouter';
import { registerGoogleAuthRoutes } from './server/googleAuthRoutes';
import { registerRazorpayRoutes } from './server/razorpayRoutes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  const providers = getProvidersStatus();
  const anyAiConfigured = providers.some((p) => p.configured);
  const googleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
  const razorpayConfigured = Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );

  res.json({
    ok: true,
    service: 'RaiDesign-AI',
    aiConfigured: anyAiConfigured,
    configuredProviders: providers.filter((p) => p.configured).map((p) => p.id),
    googleAuthConfigured: googleConfigured,
    razorpayConfigured,
  });
});

app.get('/api/ai/providers', (_req, res) => {
  res.json({
    providers: getProvidersStatus(),
    config: getRouterConfig(),
  });
});

app.put('/api/ai/providers', (req, res) => {
  const nextConfig = updateRouterConfig(req.body ?? {});
  res.json({
    providers: getProvidersStatus(),
    config: nextConfig,
  });
});

app.post('/api/ai/generate', async (req, res) => {
  const {
    prompt,
    taskCategory,
    moduleFocus,
    currentWebsite,
    targetSectionId,
    attachmentNotes,
  } = req.body ?? {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({
      error: 'MISSING_PROMPT',
      message: 'Please provide a website description prompt before generating.',
    });
    return;
  }

  try {
    const result = await generateWebsiteViaRouter({
      prompt,
      taskCategory,
      moduleFocus,
      currentWebsite,
      targetSectionId,
      attachmentNotes,
    });
    res.json(result);
  } catch (err: unknown) {
    if (err instanceof ProviderRouteError) {
      res.status(err.status).json({
        error: err.code,
        provider: err.provider,
        message: err.message,
        canUseDemo: true,
      });
      return;
    }
    const message = err instanceof Error ? err.message : 'Unexpected AI service error';
    res.status(502).json({
      error: 'AI_GENERATION_FAILED',
      message: `AI generation could not be completed (${message}). Your prompt is preserved—you can retry or use Demo Mode.`,
      canUseDemo: true,
    });
  }
});

app.post('/api/ai/multi-screen', async (req, res) => {
  const { prompt, screenCount, designStyle, layout, screenType, colorTheme } = req.body ?? {};
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({
      error: 'MISSING_PROMPT',
      message: 'Please provide an application or website prompt.',
    });
    return;
  }

  try {
    const result = await generateMultiScreenSuiteViaRouter({
      prompt: prompt.trim(),
      screenCount: Number(screenCount) || 6,
      designStyle: String(designStyle || 'Modern'),
      layout: String(layout || 'Sidebar'),
      screenType: String(screenType || 'Web App'),
      colorTheme: String(colorTheme || 'Brand colors'),
    });
    res.json(result);
  } catch (err: unknown) {
    if (err instanceof ProviderRouteError) {
      res.status(err.status).json({
        error: err.code,
        provider: err.provider,
        message: err.message,
        canUseDemo: true,
      });
      return;
    }
    const message = err instanceof Error ? err.message : 'Unexpected multi-screen AI error';
    res.status(502).json({
      error: 'MULTI_SCREEN_FAILED',
      message,
      canUseDemo: true,
    });
  }
});

registerGoogleAuthRoutes(app);
registerRazorpayRoutes(app);

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RaiDesign-AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
