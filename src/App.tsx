import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { PreviewPage } from './pages/PreviewPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { ComponentsPage } from './pages/ComponentsPage';
import { ModulesPage } from './pages/ModulesPage';
import { HistoryPage } from './pages/HistoryPage';
import { CreditsPage } from './pages/CreditsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { DocsPage } from './pages/DocsPage';
import { PricingPage } from './pages/PricingPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { PaymentFailurePage } from './pages/PaymentFailurePage';
import { BillingPage } from './pages/BillingPage';
import { MultiScreenDesignerPage } from './pages/MultiScreenDesignerPage';

const PageRouter: React.FC = () => {
  const { currentPage } = useApp();

  switch (currentPage) {
    case 'landing':
      return <LandingPage />;
    case 'login':
      return <LoginPage />;
    case 'signup':
      return <SignupPage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'multi-screen':
      return <MultiScreenDesignerPage />;
    case 'workspace':
      return <WorkspacePage />;
    case 'preview':
      return <PreviewPage />;
    case 'projects':
      return <ProjectsPage />;
    case 'templates':
      return <TemplatesPage />;
    case 'components':
      return <ComponentsPage />;
    case 'modules':
      return <ModulesPage />;
    case 'history':
      return <HistoryPage />;
    case 'credits':
      return <CreditsPage />;
    case 'settings':
      return <SettingsPage />;
    case 'profile':
      return <ProfilePage />;
    case 'docs':
      return <DocsPage />;
    case 'pricing':
      return <PricingPage />;
    case 'checkout':
      return <CheckoutPage />;
    case 'payment-success':
      return <PaymentSuccessPage />;
    case 'payment-failure':
      return <PaymentFailurePage />;
    case 'billing':
      return <BillingPage />;
    default:
      return <LandingPage />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <PageRouter />
      <ToastContainer />
    </AppProvider>
  );
}
