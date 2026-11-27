import crypto from 'crypto';
import type { Express, Request, Response } from 'express';

const pendingStates = new Map<string, { createdAt: number }>();

function getGoogleOAuthConfig(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || '';
  const configured = Boolean(clientId && clientSecret);
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000';
  const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL.replace(/\/$/, '')
    : `${proto}://${host}`;
  const redirectUri = `${baseUrl}/api/auth/google/callback`;
  return { clientId, clientSecret, configured, redirectUri, baseUrl };
}

export function registerGoogleAuthRoutes(app: Express): void {
  app.get('/api/auth/google/status', (req: Request, res: Response) => {
    const { configured } = getGoogleOAuthConfig(req);
    res.json({
      configured,
      provider: 'google_oauth',
      message: configured
        ? 'Google OAuth is configured on this server.'
        : 'Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server to enable Continue with Google.',
    });
  });

  app.get('/api/auth/google/url', (req: Request, res: Response) => {
    const { clientId, configured, redirectUri } = getGoogleOAuthConfig(req);
    if (!configured) {
      res.status(503).json({
        error: 'GOOGLE_AUTH_NOT_CONFIGURED',
        message:
          'Google authentication is not configured on this server yet. Please use email & password or Continue with Demo Login.',
      });
      return;
    }

    const state = crypto.randomBytes(24).toString('hex');
    pendingStates.set(state, { createdAt: Date.now() });

    // Clean up stale states > 10 minutes
    for (const [k, v] of pendingStates.entries()) {
      if (Date.now() - v.createdAt > 600_000) pendingStates.delete(k);
    }

    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    url.searchParams.set('prompt', 'select_account');

    res.json({ url: url.toString() });
  });

  app.get('/api/auth/google/callback', async (req: Request, res: Response) => {
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const { clientId, clientSecret, configured, redirectUri } = getGoogleOAuthConfig(req);

    const renderPopupResult = (payload: Record<string, unknown>) => {
      const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(`<!doctype html>
<html><head><title>RaiDesign-AI Google Sign-In</title></head>
<body style="font-family:system-ui,sans-serif;padding:24px;text-align:center;">
  <p>Completing sign-in...</p>
  <script>
    (function () {
      var data = ${safeJson};
      if (window.opener && window.opener !== window) {
        window.opener.postMessage(data, window.location.origin);
      }
      window.close();
    })();
  </script>
</body></html>`);
    };

    if (!configured) {
      renderPopupResult({ type: 'RAIDESIGN_GOOGLE_AUTH_ERROR', message: 'Google OAuth not configured on server.' });
      return;
    }

    if (!state || !pendingStates.has(state)) {
      renderPopupResult({ type: 'RAIDESIGN_GOOGLE_AUTH_ERROR', message: 'Invalid or expired OAuth state.' });
      return;
    }
    pendingStates.delete(state);

    if (!code) {
      renderPopupResult({ type: 'RAIDESIGN_GOOGLE_AUTH_ERROR', message: 'Authorization was cancelled or missing code.' });
      return;
    }

    try {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        renderPopupResult({ type: 'RAIDESIGN_GOOGLE_AUTH_ERROR', message: 'Failed to exchange Google auth code.' });
        return;
      }

      const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const profile = await profileRes.json();
      if (!profileRes.ok || !profile.email) {
        renderPopupResult({ type: 'RAIDESIGN_GOOGLE_AUTH_ERROR', message: 'Could not retrieve Google profile.' });
        return;
      }

      renderPopupResult({
        type: 'RAIDESIGN_GOOGLE_AUTH_SUCCESS',
        user: {
          id: `google-${profile.id || crypto.randomBytes(6).toString('hex')}`,
          name: profile.name || profile.email.split('@')[0],
          email: profile.email,
          avatarUrl: profile.picture || '',
        },
      });
    } catch {
      renderPopupResult({ type: 'RAIDESIGN_GOOGLE_AUTH_ERROR', message: 'Network error verifying Google sign-in.' });
    }
  });
}
