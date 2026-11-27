import React from 'react';
import { ArrowRight, CheckCircle2, Download, FileText, LayoutDashboard } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const PaymentSuccessPage: React.FC = () => {
  const { lastPaymentOutcome, payments, subscription, downloadInvoiceReceipt, navigate } = useApp();
  const payment = lastPaymentOutcome || payments.find((p) => p.status === 'paid') || null;

  return (
    <AppShell pageTitle="Payment Confirmed">
      <div className="max-w-2xl mx-auto">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="h-1.5 w-full bg-[#15803D]" />
          <div className="p-6 sm:p-8">
            <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-950/40 text-[#15803D] dark:text-green-400 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <h2 className="mt-4 font-display font-bold text-2xl text-slate-900 dark:text-white">
              {payment?.gateway === 'razorpay_test'
                ? 'Razorpay Test Payment Verified'
                : 'Demo Test Payment Completed'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {payment
                ? `Your account now reflects ${subscription.planName} and the newly added credits.`
                : 'Your payment receipt has been recorded.'}
            </p>

            {payment && (
              <dl className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Invoice Number</dt>
                  <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                    {payment.invoiceNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Item</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {payment.description}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Amount</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white tabular-nums">
                    {payment.amountDisplay}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Order ID</dt>
                  <dd className="font-mono text-slate-700 dark:text-slate-300">{payment.orderId}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Payment ID</dt>
                  <dd className="font-mono text-slate-700 dark:text-slate-300">
                    {payment.paymentId}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Verification</dt>
                  <dd className="font-semibold text-[#15803D] dark:text-green-400">
                    {payment.signatureVerified ? 'HMAC-SHA256 Verified' : 'Demo Simulation (No Real Charge)'}
                  </dd>
                </div>
              </dl>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {payment && (
                <button
                  type="button"
                  onClick={() => downloadInvoiceReceipt(payment)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
                >
                  <Download className="w-4 h-4" />
                  Download Invoice
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('billing')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <FileText className="w-4 h-4" />
                View Billing &amp; Invoices
              </button>
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
              >
                <LayoutDashboard className="w-4 h-4" />
                Return to Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
