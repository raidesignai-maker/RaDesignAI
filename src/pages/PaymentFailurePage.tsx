import React from 'react';
import { ArrowLeft, RotateCcw, XCircle } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const PaymentFailurePage: React.FC = () => {
  const { lastPaymentOutcome, navigate } = useApp();

  return (
    <AppShell pageTitle="Payment Failed">
      <div className="max-w-2xl mx-auto">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="h-1.5 w-full bg-[#C82333]" />
          <div className="p-6 sm:p-8">
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 text-[#C82333] dark:text-red-400 flex items-center justify-center">
              <XCircle className="w-7 h-7" />
            </div>

            <h2 className="mt-4 font-display font-bold text-2xl text-slate-900 dark:text-white">
              Payment Could Not Be Completed
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              No charges were made and your active subscription or credit balance was not modified.
            </p>

            {lastPaymentOutcome && (
              <div className="mt-6 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/20 p-4 space-y-2 text-xs">
                <p className="font-semibold text-red-900 dark:text-red-200">
                  Reason: {lastPaymentOutcome.failureReason || 'Verification did not succeed.'}
                </p>
                <p className="text-red-800/80 dark:text-red-300/80 font-mono">
                  Order Reference: {lastPaymentOutcome.orderId}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
              >
                <RotateCcw className="w-4 h-4" />
                Retry Checkout
              </button>
              <button
                type="button"
                onClick={() => navigate('pricing')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Pricing
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
