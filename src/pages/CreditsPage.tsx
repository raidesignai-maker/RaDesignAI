import React from 'react';
import { CreditCard, RotateCcw, ShieldCheck, Zap } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ACCENT_COLORS, useApp } from '../context/AppContext';

export const CreditsPage: React.FC = () => {
  const { credits, subscription, resetDemoCredits, settings, navigate } = useApp();
  const accent = ACCENT_COLORS[settings.accentColor];
  const remaining = Math.max(0, credits.totalAllowance - credits.used);
  const usedPct =
    credits.totalAllowance > 0
      ? Math.min(100, Math.round((credits.used / credits.totalAllowance) * 100))
      : 0;

  return (
    <AppShell pageTitle="Usage & Credits">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Active Plan & Credits Banner */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">
              Active Plan: {subscription.planName}
            </p>
            <h2 className="mt-1 font-display font-bold text-xl text-slate-900 dark:text-white">
              AI Credits &amp; Usage Overview
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              AI generation deducts 15–20 credits per live request and 5 credits in Demo Mode.
              Failed AI requests never deduct credits.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F3D6E] text-white text-xs font-semibold hover:opacity-95"
            >
              <Zap className="w-3.5 h-3.5" />
              Upgrade / Buy Credits
            </button>
            <button
              type="button"
              onClick={() => navigate('billing')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Billing
            </button>
            <button
              type="button"
              onClick={resetDemoCredits}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Credits
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Available Credits
            </p>
            <p className="mt-2 font-display font-bold text-3xl text-slate-900 dark:text-white tabular-nums">
              {remaining.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              Of {credits.totalAllowance.toLocaleString()} total
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Credits Used</p>
            <p className="mt-2 font-display font-bold text-3xl text-slate-900 dark:text-white tabular-nums">
              {credits.used.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">{usedPct}% utilized</p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Plan Tier
            </p>
            <p className="mt-2 font-display font-bold text-xl text-slate-900 dark:text-white">
              {subscription.planName}
            </p>
            <p className="mt-1 text-xs text-slate-500 capitalize">
              Status: {subscription.status}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Generation Events
            </p>
            <p className="mt-2 font-display font-bold text-3xl text-slate-900 dark:text-white tabular-nums">
              {credits.logs.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">Successful generations</p>
          </div>
        </div>

        {/* Usage Progress Bar */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span>Quota Utilization</span>
            <span className="tabular-nums">
              {credits.used.toLocaleString()} / {credits.totalAllowance.toLocaleString()} credits
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${usedPct}%`, backgroundColor: accent.hex }}
            />
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
            Protected billing: failed, rate-limited, or errored AI requests do not subtract from
            your credit balance.
          </p>
        </div>

        {/* Generation History Table */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Generation &amp; Credit History
            </h3>
          </div>
          {credits.logs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No credit events logged yet. Generate a website or refine a section to see usage.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-5 font-semibold">Action</th>
                    <th className="py-3 px-5 font-semibold">Project</th>
                    <th className="py-3 px-5 font-semibold">Provider / Engine</th>
                    <th className="py-3 px-5 font-semibold text-right">Credits</th>
                    <th className="py-3 px-5 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {credits.logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100">
                        {log.action}
                      </td>
                      <td className="py-3 px-5 text-slate-600 dark:text-slate-400">
                        {log.projectName}
                      </td>
                      <td className="py-3 px-5 text-slate-600 dark:text-slate-400">
                        {log.mode === 'ai' ? log.provider || 'AI Router' : 'Demo Mode'}
                      </td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold">
                        -{log.creditsUsed}
                      </td>
                      <td className="py-3 px-5 text-right text-xs text-slate-500 tabular-nums">
                        {new Date(log.timestamp).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
