import React from 'react';
import { ArrowRight, Check, CreditCard, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { CREDIT_PACKS, PRICING_PLANS } from '../data/pricingCatalog';

export const PricingPage: React.FC = () => {
  const { subscription, razorpayConfigured, startCheckout, navigate } = useApp();

  return (
    <AppShell pageTitle="Pricing & Plans">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header & Gateway Status */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-semibold text-[#0F3D6E] dark:text-blue-400">
              Subscription Plans &amp; Credit Top-Ups
            </p>
            <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Scale Your Website &amp; Portal Studio
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {razorpayConfigured
                ? 'Razorpay Test Mode is active on the server. Orders and HMAC-SHA256 payment signatures are verified securely on the backend.'
                : 'Razorpay credentials are not configured on the server yet. Checkout runs in Demo Payment Mode with simulated test outcomes and zero real charges.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('billing')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <CreditCard className="w-4 h-4" />
              Billing &amp; Invoices
            </button>
          </div>
        </section>

        {/* Subscription Plans */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Monthly Subscription Plans
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current plan: <span className="font-semibold text-slate-800 dark:text-slate-200">{subscription.planName}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING_PLANS.map((plan) => {
              const isCurrent = subscription.planId === plan.planTier;
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl border bg-white dark:bg-slate-900 p-6 flex flex-col justify-between transition-shadow ${
                    plan.highlighted
                      ? 'border-[#0F3D6E] ring-1 ring-[#0F3D6E]/20 shadow-md'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                        {plan.name}
                      </h4>
                      {plan.highlighted && (
                        <span className="text-[11px] font-semibold text-[#0F3D6E] dark:text-blue-400">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {plan.subtitle}
                    </p>

                    <div className="mt-5 pb-5 border-b border-slate-100 dark:border-slate-800">
                      <p className="font-display font-bold text-3xl text-slate-900 dark:text-white tabular-nums">
                        {plan.priceDisplay}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#15803D] dark:text-green-400 tabular-nums">
                        Includes {plan.creditsIncluded.toLocaleString()} credits / month
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2.5">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                        >
                          <Check className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4">
                    {isCurrent ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-default"
                      >
                        Current Plan
                      </button>
                    ) : plan.priceInr === 0 ? (
                      <button
                        type="button"
                        onClick={() => navigate('billing')}
                        className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Manage in Billing
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startCheckout(plan)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-semibold transition-opacity hover:opacity-95 ${
                          plan.highlighted
                            ? 'bg-[#0F3D6E] text-white'
                            : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        Upgrade to {plan.name}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* One-Time Credit Top-Up Packs */}
        <section>
          <div className="mb-4">
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              One-Time AI Credit Packs
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add extra generation credits anytime without changing your monthly tier. Failed AI
              requests never consume credits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CREDIT_PACKS.map((pack) => (
              <div
                key={pack.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display font-bold text-base text-slate-900 dark:text-white">
                      {pack.name}
                    </h4>
                    <Sparkles className="w-4 h-4 text-[#D99B06]" />
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{pack.subtitle}</p>
                  <p className="mt-4 font-display font-bold text-2xl text-slate-900 dark:text-white tabular-nums">
                    {pack.priceDisplay}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {pack.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300"
                      >
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => startCheckout(pack)}
                  className="mt-6 w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-[#0F3D6E] text-[#0F3D6E] dark:border-blue-500 dark:text-blue-400 text-xs font-semibold hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-colors"
                >
                  Buy {pack.creditsIncluded.toLocaleString()} Credits
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Security Assurance */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              Server-Side Payment Security:
            </span>{' '}
            Catalog pricing, Razorpay order creation, and HMAC-SHA256 payment verification are
            enforced on the backend. Razorpay secret keys are never exposed in browser code.
          </div>
        </section>
      </div>
    </AppShell>
  );
};
