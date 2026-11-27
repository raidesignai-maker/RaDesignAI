import React from 'react';
import { CreditCard, Download, FileText, Sparkles, Zap } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const BillingPage: React.FC = () => {
  const {
    subscription,
    credits,
    payments,
    razorpayConfigured,
    cancelSubscription,
    downloadInvoiceReceipt,
    navigate,
  } = useApp();

  const remainingCredits = Math.max(0, credits.totalAllowance - credits.used);
  const paidInvoices = payments.filter((p) => p.status === 'paid');

  return (
    <AppShell pageTitle="Billing & Subscriptions">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Subscription Management */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">
                Subscription Management
              </p>
              <h2 className="mt-1 font-display font-bold text-2xl text-slate-900 dark:text-white">
                {subscription.planName}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Status: <span className="font-semibold capitalize">{subscription.status}</span> ·{' '}
                Monthly allowance: {subscription.monthlyAllowance.toLocaleString()} credits · Gateway:{' '}
                {razorpayConfigured ? 'Razorpay Test Mode' : 'Demo Payment Mode'}
              </p>
              {subscription.renewsAt && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Next cycle date: {new Date(subscription.renewsAt).toLocaleDateString()}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate('pricing')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
              >
                <Zap className="w-3.5 h-3.5" />
                {subscription.planId === 'starter' ? 'Upgrade Plan' : 'Change Plan / Buy Credits'}
              </button>
              {subscription.planId !== 'starter' && (
                <button
                  type="button"
                  onClick={cancelSubscription}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Downgrade to Free
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5">
              <p className="text-slate-500">Available Credits</p>
              <p className="mt-1 font-display font-bold text-xl text-slate-900 dark:text-white tabular-nums">
                {remainingCredits.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5">
              <p className="text-slate-500">Total Transactions</p>
              <p className="mt-1 font-display font-bold text-xl text-slate-900 dark:text-white tabular-nums">
                {payments.length}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5">
              <p className="text-slate-500">Paid Invoices</p>
              <p className="mt-1 font-display font-bold text-xl text-slate-900 dark:text-white tabular-nums">
                {paidInvoices.length}
              </p>
            </div>
          </div>
        </section>

        {/* Payment History */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#0F3D6E] dark:text-blue-400" />
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Payment History
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Top Up Credits
            </button>
          </div>

          {payments.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No transactions recorded yet. Upgrade a plan or purchase a credit pack to generate a
              payment record.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-5 font-semibold">Item</th>
                    <th className="py-3 px-5 font-semibold">Gateway</th>
                    <th className="py-3 px-5 font-semibold">Order ID</th>
                    <th className="py-3 px-5 font-semibold">Status</th>
                    <th className="py-3 px-5 font-semibold text-right">Amount</th>
                    <th className="py-3 px-5 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100">
                        {pay.description}
                      </td>
                      <td className="py-3 px-5 text-slate-600 dark:text-slate-400">
                        {pay.gateway === 'razorpay_test' ? 'Razorpay Test' : 'Demo Simulation'}
                      </td>
                      <td className="py-3 px-5 font-mono text-xs text-slate-500">{pay.orderId}</td>
                      <td className="py-3 px-5">
                        <span
                          className={`font-semibold text-xs ${
                            pay.status === 'paid'
                              ? 'text-[#15803D] dark:text-green-400'
                              : 'text-[#C82333] dark:text-red-400'
                          }`}
                        >
                          {pay.status === 'paid' ? 'Paid' : 'Failed'}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right font-semibold tabular-nums">
                        {pay.amountDisplay}
                      </td>
                      <td className="py-3 px-5 text-right text-xs text-slate-500 tabular-nums">
                        {new Date(pay.timestamp).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Invoice History */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#15803D] dark:text-green-400" />
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Invoice History
            </h3>
          </div>

          {paidInvoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Completed test payments generate downloadable invoices here.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {paidInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {inv.invoiceNumber}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {inv.description} · {inv.amountDisplay} ·{' '}
                      {new Date(inv.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadInvoiceReceipt(inv)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 self-start sm:self-center"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Invoice
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
};
