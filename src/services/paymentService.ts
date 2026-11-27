import { CatalogItem } from '../types';

export interface RazorpayConfigResponse {
  gateway: 'razorpay';
  testMode: boolean;
  configured: boolean;
  keyId: string | null;
  message: string;
}

export interface CreateOrderResponse {
  mode: 'razorpay_test' | 'demo';
  keyId?: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  item: CatalogItem;
  message?: string;
}

export interface VerifyPaymentResponse {
  verified: boolean;
  signatureVerified?: boolean;
  mode: 'razorpay_test' | 'demo';
  orderId: string;
  paymentId: string;
  invoiceNumber?: string;
  item?: CatalogItem;
  message: string;
}

export function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const paymentService = {
  async getConfig(): Promise<RazorpayConfigResponse> {
    try {
      const res = await fetch('/api/payments/config');
      if (!res.ok) {
        return {
          gateway: 'razorpay',
          testMode: true,
          configured: false,
          keyId: null,
          message: 'Payment service unavailable; Demo Payment Mode active.',
        };
      }
      return await res.json();
    } catch {
      return {
        gateway: 'razorpay',
        testMode: true,
        configured: false,
        keyId: null,
        message: 'Offline mode; Demo Payment Mode active.',
      };
    }
  },

  async createOrder(itemId: string): Promise<{ ok: boolean; order?: CreateOrderResponse; error?: string }> {
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.message || 'Could not initiate order.' };
      }
      return { ok: true, order: data as CreateOrderResponse };
    } catch (err: unknown) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Network error creating order.',
      };
    }
  },

  async verifyPayment(payload: {
    orderId: string;
    paymentId?: string;
    signature?: string;
    simulateOutcome?: 'success' | 'fail';
  }): Promise<VerifyPaymentResponse> {
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          verified: false,
          mode: data.mode || 'demo',
          orderId: payload.orderId,
          paymentId: data.paymentId || payload.paymentId || '',
          message: data.message || 'Payment verification failed.',
        };
      }
      return data as VerifyPaymentResponse;
    } catch (err: unknown) {
      return {
        verified: false,
        mode: 'demo',
        orderId: payload.orderId,
        paymentId: payload.paymentId || '',
        message: err instanceof Error ? err.message : 'Network error verifying payment.',
      };
    }
  },
};
