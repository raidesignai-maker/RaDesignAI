import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Navigation } from './Navigation';

interface AppShellProps {
  pageTitle: string;
  fullBleed?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  pageTitle,
  fullBleed = false,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar />
      <Navigation open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <Header
          variant="app"
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className={fullBleed ? 'flex-1 min-h-0 flex flex-col' : 'flex-1 p-4 sm:p-6 lg:p-8'}>
          {children}
        </main>
      </div>
    </div>
  );
};
