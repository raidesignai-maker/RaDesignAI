import React, { useState } from 'react';
import {
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { ACCENT_COLORS, useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { PageId } from '../types';

interface HeaderProps {
  variant: 'landing' | 'app';
  pageTitle?: string;
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ variant, pageTitle, onOpenMobileMenu }) => {
  const { navigate, user, logoutDemo, settings, updateSettings, createBlankProject } = useApp();
  const [profileOpen, setProfileOpen] = useState(false);
  const accent = ACCENT_COLORS[settings.accentColor];

  if (variant === 'landing') {
    return (
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single Brand Wordmark */}
          <button
            onClick={() => navigate('landing')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D6E] rounded-lg"
          >
            <BrandLogo size="md" />
          </button>

          {/* Zone 2: 4–5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              onClick={() => navigate('templates')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Templates
            </button>
            <button
              onClick={() => navigate('modules')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              AI Modules
            </button>
            <button
              onClick={() => navigate('components')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Components
            </button>
            <button
              onClick={() => navigate('docs')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Docs
            </button>
            <button
              onClick={() => navigate('login')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigate(user.isAuthenticated ? 'dashboard' : 'signup')}
              style={{ backgroundColor: accent.hex }}
              className="px-4 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
            {onOpenMobileMenu && (
              <button
                onClick={onOpenMobileMenu}
                aria-label="Open menu"
                className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>
    );
  }

  const go = (page: PageId) => {
    setProfileOpen(false);
    navigate(page);
  };

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            aria-label="Toggle navigation"
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-400 dark:text-slate-500 hidden sm:inline whitespace-nowrap">
            Studio
          </span>
          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
          <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 truncate">
            {pageTitle || 'Home Dashboard'}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={() =>
            updateSettings({ themeMode: settings.themeMode === 'light' ? 'dark' : 'light' })
          }
          aria-label="Toggle color theme"
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
        >
          {settings.themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        <button
          onClick={createBlankProject}
          style={{ backgroundColor: accent.hex }}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          New Project
        </button>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
          >
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-md object-cover bg-slate-200 dark:bg-slate-800"
            />
            <span className="hidden md:inline text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
              {user.isAuthenticated ? user.name : 'Guest (Demo)'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {profileOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1.5 z-20">
                <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {user.isAuthenticated ? user.name : 'Demo Guest'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {user.email} · Demo Mode
                  </p>
                </div>
                <button
                  onClick={() => go('profile')}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  User Profile
                </button>
                <button
                  onClick={() => go('settings')}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Settings
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                {user.isAuthenticated ? (
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      logoutDemo();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => go('login')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#0F3D6E] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    Sign In (Demo)
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
