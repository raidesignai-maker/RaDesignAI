import React from 'react';
import {
  Blocks,
  BookOpen,
  Coins,
  Cpu,
  CreditCard,
  Eye,
  FolderKanban,
  History,
  Home,
  Layers,
  LayoutGrid,
  MonitorPlay,
  Receipt,
  Settings,
  User,
} from 'lucide-react';
import { ACCENT_COLORS, useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { PageId } from '../types';

export interface NavItemConfig {
  id: PageId;
  label: string;
  icon: React.FC<{ className?: string }>;
  group: 'Build' | 'Library' | 'Billing & AI' | 'Workspace';
}

export const APP_NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Home Dashboard', icon: Home, group: 'Build' },
  { id: 'multi-screen', label: 'Multi-Screen Designer', icon: Layers, group: 'Build' },
  { id: 'workspace', label: 'Website Builder', icon: MonitorPlay, group: 'Build' },
  { id: 'preview', label: 'Website Preview', icon: Eye, group: 'Build' },
  { id: 'projects', label: 'My Projects', icon: FolderKanban, group: 'Build' },
  { id: 'templates', label: 'Templates Gallery', icon: LayoutGrid, group: 'Library' },
  { id: 'components', label: 'Components Library', icon: Blocks, group: 'Library' },
  { id: 'modules', label: 'AI Tools / Modules', icon: Cpu, group: 'Library' },
  { id: 'pricing', label: 'Plans & Pricing', icon: CreditCard, group: 'Billing & AI' },
  { id: 'billing', label: 'Billing & Invoices', icon: Receipt, group: 'Billing & AI' },
  { id: 'credits', label: 'Usage & Credits', icon: Coins, group: 'Billing & AI' },
  { id: 'history', label: 'Project History', icon: History, group: 'Workspace' },
  { id: 'settings', label: 'Settings & Providers', icon: Settings, group: 'Workspace' },
  { id: 'profile', label: 'User Profile', icon: User, group: 'Workspace' },
  { id: 'docs', label: 'Help & Docs', icon: BookOpen, group: 'Workspace' },
];

export const Sidebar: React.FC = () => {
  const { currentPage, navigate, credits, subscription, settings } = useApp();
  const accent = ACCENT_COLORS[settings.accentColor];
  const remaining = Math.max(0, credits.totalAllowance - credits.used);
  const pct = Math.min(100, Math.round((remaining / Math.max(1, credits.totalAllowance)) * 100));

  const groups: ('Build' | 'Library' | 'Billing & AI' | 'Workspace')[] = [
    'Build',
    'Library',
    'Billing & AI',
    'Workspace',
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 h-screen sticky top-0">
      {/* Subtle 4-color railway brand stripe */}
      <div className="grid grid-cols-4 h-1 w-full shrink-0">
        <div className="bg-[#0F3D6E]" />
        <div className="bg-[#C82333]" />
        <div className="bg-[#D99B06]" />
        <div className="bg-[#15803D]" />
      </div>

      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          onClick={() => navigate('landing')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D6E] rounded-lg"
          title="Return to Landing Page"
        >
          <BrandLogo size="md" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Studio Navigation">
        {groups.map((group) => (
          <div key={group}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 tracking-wide">
              {group}
            </p>
            <div className="space-y-0.5">
              {APP_NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.id)}
                    style={
                      active
                        ? { backgroundColor: accent.lightBg, color: accent.hex }
                        : undefined
                    }
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'font-semibold dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Plan & Credits Footer */}
      <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100">
            <span className="truncate">{subscription.planName}</span>
            <span className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
              {remaining} left
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, backgroundColor: accent.hex }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate('credits')}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Usage log
            </button>
            <button
              type="button"
              onClick={() => navigate('pricing')}
              style={{ color: accent.hex }}
              className="text-[11px] font-semibold hover:underline dark:text-blue-400"
            >
              Upgrade Plan →
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
