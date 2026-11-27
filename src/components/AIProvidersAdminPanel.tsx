import React, { useState } from 'react';
import { CheckCircle2, RefreshCw, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIProviderId } from '../types';

export const AIProvidersAdminPanel: React.FC = () => {
  const { providersStatus, routerConfig, refreshProviders, updateRouterConfig } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshProviders();
    setRefreshing(false);
  };

  const configuredCount = providersStatus.filter((p) => p.configured).length;

  return (
    <div className="space-y-6">
      {/* Security & Architecture Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#0F3D6E]/10 text-[#0F3D6E] dark:text-blue-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Multi-Provider AI Routing Architecture
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              {configuredCount} of {providersStatus.length || 8} AI providers have live server
              credentials configured. API keys are read strictly from server environment variables
              and are never stored in browser localStorage or exposed to frontend code.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-center"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Verify Server Status
        </button>
      </div>

      {/* Routing Strategy Controls */}
      {routerConfig && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
            Task Routing &amp; Resilience Rules
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Routing Strategy
              </label>
              <select
                value={routerConfig.routingMode}
                onChange={(e) =>
                  updateRouterConfig({ routingMode: e.target.value as 'auto' | 'manual' })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option value="auto">Automatic Task-Based Routing</option>
                <option value="manual">Manual Preferred Provider</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Preferred Provider (Manual Mode)
              </label>
              <select
                value={routerConfig.preferredProvider}
                disabled={routerConfig.routingMode !== 'manual'}
                onChange={(e) =>
                  updateRouterConfig({ preferredProvider: e.target.value as AIProviderId })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm disabled:opacity-50"
              >
                {providersStatus.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.configured ? '(Configured)' : '(Unconfigured)'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Rate-Limit Retries
              </label>
              <select
                value={routerConfig.maxRetries}
                onChange={(e) => updateRouterConfig({ maxRetries: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option value={0}>0 retries (fail fast)</option>
                <option value={1}>1 automatic retry</option>
                <option value={2}>2 automatic retries</option>
                <option value={3}>3 automatic retries</option>
              </select>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            In Automatic mode, full-site and multi-screen generation prioritizes Google Gemini,
            OpenAI, or DeepSeek; copywriting prioritizes Anthropic Claude or Mistral; and rapid
            section/theme edits prioritize Groq or Gemini—routing only across providers with
            verified server credentials. Free API tiers are used where offered by providers, subject
            to provider quotas.
          </p>
        </div>
      )}

      {/* 8 Provider Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {providersStatus.map((provider) => {
          const activeModel =
            routerConfig?.selectedModels[provider.id] || provider.defaultModel;
          return (
            <div
              key={provider.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-display font-bold text-base text-slate-900 dark:text-white">
                      {provider.name}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {provider.strengths}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      provider.configured
                        ? 'text-green-700 dark:text-green-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {provider.configured ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Configured
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Mock / Unconfigured
                      </>
                    )}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Active Model
                  </label>
                  <select
                    value={activeModel}
                    onChange={(e) => {
                      if (!routerConfig) return;
                      updateRouterConfig({
                        selectedModels: {
                          ...routerConfig.selectedModels,
                          [provider.id]: e.target.value,
                        },
                      });
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-800 dark:text-slate-200 max-w-[210px]"
                  >
                    {provider.models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                {provider.tierNote && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {provider.tierNote}
                  </p>
                )}
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {provider.statusLabel}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
