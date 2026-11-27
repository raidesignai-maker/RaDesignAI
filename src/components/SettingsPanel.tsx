import React, { useState } from 'react';
import { ACCENT_COLORS, useApp } from '../context/AppContext';
import { AccentColorKey, AppSettings } from '../types';
import { AIProvidersAdminPanel } from './AIProvidersAdminPanel';

export const SettingsPanel: React.FC = () => {
  const {
    settings,
    updateSettings,
    user,
    updateProfile,
    credits,
    subscription,
    resetDemoCredits,
    navigate,
    addToast,
  } = useApp();

  const [tab, setTab] = useState<'general' | 'providers'>('general');
  const accentKeys: AccentColorKey[] = ['blue', 'red', 'yellow', 'green'];
  const remaining = Math.max(0, credits.totalAllowance - credits.used);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Settings Section Switcher */}
      <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setTab('general')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            tab === 'general'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Studio &amp; Account
        </button>
        <button
          type="button"
          onClick={() => setTab('providers')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            tab === 'providers'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Admin: AI Providers (8)
        </button>
      </div>

      {tab === 'providers' ? (
        <AIProvidersAdminPanel />
      ) : (
        <div className="space-y-6">
          {/* Appearance & Accent */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
                Appearance &amp; Brand Theme
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Customize light or dark canvas and select your railway-inspired studio accent color.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Theme Mode
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {(['light', 'dark'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        updateSettings({ themeMode: mode });
                        addToast({
                          title: `${mode === 'dark' ? 'Dark' : 'Light'} mode enabled`,
                          type: 'info',
                        });
                      }}
                      className={`py-2 rounded-md text-xs font-semibold capitalize transition-colors ${
                        settings.themeMode === mode
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {mode} Mode
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Accent Color
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {accentKeys.map((key) => {
                    const c = ACCENT_COLORS[key];
                    const active = settings.accentColor === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => updateSettings({ accentColor: key })}
                        className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-[11px] font-medium transition-all ${
                          active
                            ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full" style={{ backgroundColor: c.hex }} />
                        <span className="truncate w-full text-center">
                          {c.name.split(' ')[1] || c.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label
                  htmlFor="settings-lang"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Interface Language
                </label>
                <select
                  id="settings-lang"
                  value={settings.language}
                  onChange={(e) =>
                    updateSettings({ language: e.target.value as AppSettings['language'] })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Japanese">Japanese</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-gen-mode"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Default Generation Engine
                </label>
                <select
                  id="settings-gen-mode"
                  value={settings.defaultGenerationMode}
                  onChange={(e) =>
                    updateSettings({
                      defaultGenerationMode: e.target.value as AppSettings['defaultGenerationMode'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="auto">Server AI Router (with Demo fallback)</option>
                  <option value="demo">Offline Demo Mode</option>
                </select>
              </div>
            </div>
          </section>

          {/* Account Settings */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
                Account Settings ({user.authMode === 'google' ? 'Google OAuth' : 'Demo Mode'})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Update your workspace display name and contact email.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={user.name}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={user.email}
                  onChange={(e) => updateProfile({ email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
          </section>

          {/* Project & Notification Preferences */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
              Project &amp; Notification Preferences
            </h2>

            <div className="space-y-3">
              {(
                [
                  [
                    'autoSaveWorkspace',
                    'Auto-save workspace edits',
                    'Persist section edits and theme updates automatically to local storage.',
                  ],
                  [
                    'showCodeLineNumbers',
                    'Show line numbers in Code View',
                    'Display line indices alongside HTML, CSS, and JavaScript output.',
                  ],
                  [
                    'notifyOnGeneration',
                    'Toast notification on generation',
                    'Show confirmation whenever AI or Demo Mode builds a website.',
                  ],
                  [
                    'notifyOnExport',
                    'Toast notification on export',
                    'Confirm file downloads and ZIP bundle creation.',
                  ],
                ] as const
              ).map(([key, label, desc]) => (
                <label
                  key={key}
                  className="flex items-start justify-between gap-4 p-3 rounded-lg border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings[key]}
                    onChange={(e) => updateSettings({ [key]: e.target.checked })}
                    className="mt-1 w-4 h-4 accent-[#0F3D6E]"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Plan & Credits Status */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
                Plan &amp; Credits ({subscription.planName})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {remaining} of {credits.totalAllowance} credits remaining ({credits.used} used).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={resetDemoCredits}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                Reset Credits
              </button>
              <button
                type="button"
                onClick={() => navigate('pricing')}
                className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold whitespace-nowrap"
              >
                Upgrade Plan
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
