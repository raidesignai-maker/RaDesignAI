import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { PRICING_PLANS } from '../data/pricingCatalog';
import {
  loadRazorpayCheckoutScript,
  paymentService,
  RazorpayConfigResponse,
} from '../services/paymentService';

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: string, handler: (res: { error?: { description?: string } }) => void) => void;
}

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayCheckoutInstance;

export const CheckoutPage: React.FC = () => {
  const {
    user,
    selectedCheckoutItem,
    recordSuccessfulPayment,
    recordFailedPayment,
    navigate,
    addToast,
  } = useApp();

  const item = selectedCheckoutItem || PRICING_PLANS[1];

  const [gatewayConfig, setGatewayConfig] = useState<RazorpayConfigResponse | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    paymentService.getConfig().then((cfg) => {
      if (active) {
        setGatewayConfig(cfg);
        setLoadingConfig(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRazorpayTestCheckout = async () => {
    setProcessing(true);
    setErrorMsg(null);

    const orderRes = await paymentService.createOrder(item.id);
    if (!orderRes.ok || !orderRes.order) {
      setProcessing(false);
      setErrorMsg(orderRes.error || 'Could not create order on server.');
      return;
    }

    const order = orderRes.order;

    if (order.mode === 'demo' || !order.keyId) {
      setProcessing(false);
      setErrorMsg('Razorpay Test credentials are not configured; use Demo Payment below.');
      return;
    }

    const loaded = await loadRazorpayCheckoutScript();
    const RazorpayCtor = (window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay;
    if (!loaded || !RazorpayCtor) {
      setProcessing(false);
      setErrorMsg('Could not load Razorpay Checkout script. Check network access or use Demo Payment.');
      return;
    }

    const rzp = new RazorpayCtor({
      key: order.keyId,
      amount: order.amountPaise,
      currency: order.currency,
      name: 'RaiDesign-AI',
      description: item.name,
      order_id: order.orderId,
      prefill: {
        name: user.name,
        email: user.email,
      },
      theme: {
        color: '#0F3D6E',
      },
      modal: {
        ondismiss: () => {
          setProcessing(false);
          addToast({ title: 'Checkout dismissed', type: 'info' });
        },
      },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const verifyRes = await paymentService.verifyPayment({
          orderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        });
        setProcessing(false);
        if (verifyRes.verified) {
          recordSuccessfulPayment({
            item,
            orderId: verifyRes.orderId,
            paymentId: verifyRes.paymentId,
            invoiceNumber: verifyRes.invoiceNumber || `INV-${Date.now()}`,
            gateway: 'razorpay_test',
            signatureVerified: Boolean(verifyRes.signatureVerified),
          });
        } else {
          recordFailedPayment({
            item,
            orderId: verifyRes.orderId,
            paymentId: verifyRes.paymentId,
            gateway: 'razorpay_test',
            reason: verifyRes.message || 'Server signature verification failed.',
          });
        }
      },
    });

    rzp.on('payment.failed', (resp) => {
      setProcessing(false);
      recordFailedPayment({
        item,
        orderId: order.orderId,
        paymentId: 'rzp_failed',
        gateway: 'razorpay_test',
        reason: resp?.error?.description || 'Razorpay Test payment declined.',
      });
    });

    rzp.open();
  };

  const handleDemoPayment = async (simulateOutcome: 'success' | 'fail') => {
    setProcessing(true);
    setErrorMsg(null);

    const orderRes = await paymentService.createOrder(item.id);
    if (!orderRes.ok || !orderRes.order) {
      setProcessing(false);
      setErrorMsg(orderRes.error || 'Could not initiate demo order.');
      return;
    }

    const verifyRes = await paymentService.verifyPayment({
      orderId: orderRes.order.orderId,
      simulateOutcome,
    });

    setProcessing(false);

    if (verifyRes.verified) {
      recordSuccessfulPayment({
        item,
        orderId: verifyRes.orderId,
        paymentId: verifyRes.paymentId,
        invoiceNumber: verifyRes.invoiceNumber || `INV-DEMO-${Date.now()}`,
        gateway: 'demo',
        signatureVerified: false,
      });
    } else {
      recordFailedPayment({
        item,
        orderId: verifyRes.orderId,
        paymentId: verifyRes.paymentId || 'pay_demo_failed',
        gateway: 'demo',
        reason: verifyRes.message || 'Simulated payment failure.',
      });
    }
  };

  return (
    <AppShell pageTitle="Checkout">
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate('pricing')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Pricing &amp; Plans
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Order Summary */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <p className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">Order Summary</p>
            <h2 className="mt-1 font-display font-bold text-xl text-slate-900 dark:text-white">
              {item.name}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>

            <dl className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Type</dt>
                <dd className="font-medium text-slate-900 dark:text-white capitalize">
                  {item.kind === 'subscription' ? 'Monthly Subscription' : 'One-Time Credit Pack'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Credits Included</dt>
                <dd className="font-semibold text-[#15803D] dark:text-green-400 tabular-nums">
                  +{item.creditsIncluded.toLocaleString()} credits
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Billed Account</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[180px]">
                  {user.email}
                </dd>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <dt className="font-semibold text-slate-900 dark:text-white text-sm">Total Due</dt>
                <dd className="font-display font-bold text-xl text-slate-900 dark:text-white tabular-nums">
                  {item.priceDisplay}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: Gateway Checkout */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  Complete Payment
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Gateway: Razorpay Test Integration
                </p>
              </div>
              <Lock className="w-4 h-4 text-slate-400" />
            </div>

            {loadingConfig ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Checking payment gateway configuration...
              </div>
            ) : (
              <>
                <div
                  className={`rounded-xl border p-4 text-xs leading-relaxed ${
                    gatewayConfig?.configured
                      ? 'border-green-200 dark:border-green-900/50 bg-green-50/70 dark:bg-green-950/20 text-green-900 dark:text-green-200'
                      : 'border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <p className="font-semibold">
                    {gatewayConfig?.configured
                      ? 'Razorpay Test Mode Ready'
                      : 'Demo Payment Mode (No Real Charge)'}
                  </p>
                  <p className="mt-1 opacity-90">{gatewayConfig?.message}</p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3.5 flex items-start gap-2.5 text-xs text-red-800 dark:text-red-200"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>{errorMsg}</p>
                  </div>
                )}

                {gatewayConfig?.configured ? (
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleRazorpayTestCheckout}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0F3D6E] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Opening Razorpay Test Checkout...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Pay {item.priceDisplay} with Razorpay (Test Mode)
                      </>
                    )}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => handleDemoPayment('success')}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0F3D6E] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
                    >
                      {processing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Verifying Demo Order...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Complete Demo Test Payment ({item.priceDisplay})
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => handleDemoPayment('fail')}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-red-200 dark:border-red-900/60 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-60"
                    >
                      <XCircle className="w-4 h-4" />
                      Simulate Payment Failure Flow
                    </button>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
                  <span>
                    Orders are created and verified on `/api/payments/*` using authoritative server
                    catalog pricing.
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
