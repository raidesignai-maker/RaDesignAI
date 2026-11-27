import React from 'react';
import { X, LogIn, UserPlus } from 'lucide-react';
import { ACCENT_COLORS, useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { APP_NAV_ITEMS } from './Sidebar';

interface NavigationProps {
  open: boolean;
  onClose: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ open, onClose }) => {
  const { currentPage, navigate, settings, user } = useApp();
  const accent = ACCENT_COLORS[settings.accentColor];

  if (!open) return null;

  const handleGo = (id: Parameters<typeof navigate>[0]) => {
    navigate(id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <div className="fixed inset-0 bg-slate-950/60" onClick={onClose} />
      <div className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-slate-950 h-full flex flex-col border-r border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <button onClick={() => handleGo('landing')}>
            <BrandLogo size="sm" />
          </button>
          <button
            onClick={onClose}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {APP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleGo(item.id)}
                style={active ? { backgroundColor: accent.lightBg, color: accent.hex } : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'font-semibold dark:text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2">
          <button
            onClick={() => handleGo('login')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <LogIn className="w-3.5 h-3.5" />
            {user.isAuthenticated ? 'Switch' : 'Login'}
          </button>
          <button
            onClick={() => handleGo('signup')}
            style={{ backgroundColor: accent.hex }}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};
