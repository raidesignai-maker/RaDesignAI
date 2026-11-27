import crypto from 'crypto';
import type { Express, Request, Response } from 'express';

export interface ServerCatalogItem {
  id: string;
  kind: 'subscription' | 'credits';
  name: string;
  subtitle: string;
  priceInr: number;
  priceDisplay: string;
  billingCycle: 'monthly' | 'one-time';
  creditsIncluded: number;
  planTier?: 'starter' | 'pro' | 'agency';
  features: string[];
  highlighted?: boolean;
}

export const SERVER_CATALOG: ServerCatalogItem[] = [
  {
    id: 'plan-starter',
    kind: 'subscription',
    name: 'Starter Free',
    subtitle: 'For solo creators exploring AI site design',
    priceInr: 0,
    priceDisplay: '₹0 / mo',
    billingCycle: 'monthly',
    creditsIncluded: 500,
    planTier: 'starter',
    features: [
      '500 monthly demo credits',
      'All 15 starter templates',
      'HTML, CSS, JS & ZIP export',
      'Local browser storage',
    ],
  },
  {
    id: 'plan-pro',
    kind: 'subscription',
    name: 'Pro Studio',
    subtitle: 'For product designers and freelance web studios',
    priceInr: 1499,
    priceDisplay: '₹1,499 / mo',
    billingCycle: 'monthly',
    creditsIncluded: 2500,
    planTier: 'pro',
    highlighted: true,
    features: [
      '2,500 monthly generation credits',
      'Automatic 5-provider AI routing',
      'Unlimited saved website projects',
      'Priority responsive & code exports',
    ],
  },
  {
    id: 'plan-agency',
    kind: 'subscription',
    name: 'Agency Scale',
    subtitle: 'For multi-client agencies and engineering teams',
    priceInr: 3999,
    priceDisplay: '₹3,999 / mo',
    billingCycle: 'monthly',
    creditsIncluded: 8000,
    planTier: 'agency',
    features: [
      '8,000 monthly generation credits',
      'All 5 AI providers + custom model rules',
      'Team invoice & billing history',
      'Custom domain & portal readiness',
    ],
  },
  {
    id: 'pack-250',
    kind: 'credits',
    name: '250 Credit Pack',
    subtitle: 'Quick top-up for extra site iterations',
    priceInr: 399,
    priceDisplay: '₹399',
    billingCycle: 'one-time',
    creditsIncluded: 250,
    features: ['Never expires', 'Instant balance top-up'],
  },
  {
    id: 'pack-1000',
    kind: 'credits',
    name: '1,000 Credit Pack',
    subtitle: 'Best value for active multi-page launches',
    priceInr: 1199,
    priceDisplay: '₹1,199',
    billingCycle: 'one-time',
    creditsIncluded: 1000,
    highlighted: true,
    features: ['Never expires', 'Priority queue access'],
  },
  {
    id: 'pack-3000',
    kind: 'credits',
    name: '3,000 Credit Pack',
    subtitle: 'Studio reserve for high-volume portal generation',
    priceInr: 2999,
    priceDisplay: '₹2,999',
    billingCycle: 'one-time',
    creditsIncluded: 3000,
    features: ['Never expires', 'Full commercial export'],
  },
];

// Authoritative server-side record of orders created so amounts/items cannot be tampered with
const serverOrders = new Map<
  string,
  { itemId: string; amountPaise: number; mode: 'razorpay_test' | 'demo'; createdAt: number }
>();

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  return {
    keyId,
    keySecret,
    configured: Boolean(keyId && keySecret),
  };
}

export function registerRazorpayRoutes(app: Express): void {
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const { keyId, configured } = getRazorpayCredentials();
    res.json({
      gateway: 'razorpay',
      testMode: true,
      configured,
      // Only expose public keyId when configured; NEVER expose keySecret
      keyId: configured ? keyId : null,
      catalog: SERVER_CATALOG,
      message: configured
        ? 'Razorpay Test Mode credentials configured on server.'
        : 'Razorpay credentials are not set on server. Checkout runs in Demo Payment Mode (no real charge).',
    });
  });

  app.post('/api/payments/create-order', async (req: Request, res: Response) => {
    const { itemId } = req.body ?? {};
    const item = SERVER_CATALOG.find((c) => c.id === itemId);

    if (!item || item.priceInr <= 0) {
      res.status(400).json({
        error: 'INVALID_CATALOG_ITEM',
        message: 'Selected plan or credit pack is invalid or does not require checkout.',
      });
      return;
    }

    const amountPaise = item.priceInr * 100;
    const { keyId, keySecret, configured } = getRazorpayCredentials();

    if (!configured) {
      const demoOrderId = `order_demo_${crypto.randomBytes(8).toString('hex')}`;
      serverOrders.set(demoOrderId, {
        itemId: item.id,
        amountPaise,
        mode: 'demo',
        createdAt: Date.now(),
      });
      res.json({
        mode: 'demo',
        orderId: demoOrderId,
        amountPaise,
        currency: 'INR',
        item,
        message: 'Created Demo Payment order (Razorpay keys not configured on server).',
      });
      return;
    }

    try {
      const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${basicAuth}`,
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `rcpt_${Date.now()}`,
          notes: { itemId: item.id, itemName: item.name },
        }),
      });

      const rzpJson = await rzpRes.json();
      if (!rzpRes.ok || !rzpJson.id) {
        res.status(502).json({
          error: 'RAZORPAY_ORDER_FAILED',
          message: rzpJson?.error?.description || 'Failed to create Razorpay Test order.',
        });
        return;
      }

      serverOrders.set(rzpJson.id, {
        itemId: item.id,
        amountPaise,
        mode: 'razorpay_test',
        createdAt: Date.now(),
      });

      res.json({
        mode: 'razorpay_test',
        keyId,
        orderId: rzpJson.id,
        amountPaise: rzpJson.amount,
        currency: rzpJson.currency,
        item,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      res.status(502).json({
        error: 'RAZORPAY_UNREACHABLE',
        message: `Could not reach Razorpay API (${msg}).`,
      });
    }
  });

  app.post('/api/payments/verify', (req: Request, res: Response) => {
    const { orderId, paymentId, signature, simulateOutcome } = req.body ?? {};
    if (!orderId || typeof orderId !== 'string') {
      res.status(400).json({ error: 'MISSING_ORDER_ID', message: 'Order ID is required.' });
      return;
    }

    const orderRecord = serverOrders.get(orderId);
    if (!orderRecord) {
      res.status(404).json({
        error: 'ORDER_NOT_FOUND',
        message: 'Order could not be found or expired on the server.',
      });
      return;
    }

    const item = SERVER_CATALOG.find((c) => c.id === orderRecord.itemId);
    if (!item) {
      res.status(400).json({ error: 'ITEM_NOT_FOUND', message: 'Catalog item missing.' });
      return;
    }

    if (orderRecord.mode === 'demo') {
      if (simulateOutcome === 'fail') {
        res.status(402).json({
          verified: false,
          mode: 'demo',
          orderId,
          paymentId: `pay_demo_fail_${crypto.randomBytes(5).toString('hex')}`,
          message: 'Simulated payment failure in Demo Payment Mode (no charge occurred).',
        });
        return;
      }

      serverOrders.delete(orderId);
      res.json({
        verified: true,
        signatureVerified: false,
        mode: 'demo',
        orderId,
        paymentId: `pay_demo_${crypto.randomBytes(6).toString('hex')}`,
        invoiceNumber: `INV-DEMO-${Date.now().toString().slice(-6)}`,
        item,
        message: 'Demo test payment completed (no real charge).',
      });
      return;
    }

    // Real Razorpay HMAC-SHA256 signature verification
    const { keySecret, configured } = getRazorpayCredentials();
    if (!configured || !paymentId || !signature) {
      res.status(400).json({
        verified: false,
        error: 'VERIFICATION_PARAMS_MISSING',
        message: 'Missing Razorpay payment ID or signature for verification.',
      });
      return;
    }

    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(signature), 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');

    const isMatch =
      sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!isMatch) {
      res.status(400).json({
        verified: false,
        signatureVerified: false,
        error: 'INVALID_SIGNATURE',
        message: 'Payment signature verification failed. No plan or credits were applied.',
      });
      return;
    }

    serverOrders.delete(orderId);
    res.json({
      verified: true,
      signatureVerified: true,
      mode: 'razorpay_test',
      orderId,
      paymentId,
      invoiceNumber: `INV-RZP-${Date.now().toString().slice(-6)}`,
      item,
      message: 'Razorpay payment signature verified securely.',
    });
  });
}
