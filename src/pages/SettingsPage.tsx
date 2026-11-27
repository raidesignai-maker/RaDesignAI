import React from 'react';
import { AppShell } from '../components/AppShell';
import { SettingsPanel } from '../components/SettingsPanel';

export const SettingsPage: React.FC = () => {
  return (
    <AppShell pageTitle="Settings">
      <div className="max-w-5xl mx-auto">
        <SettingsPanel />
      </div>
    </AppShell>
  );
};
