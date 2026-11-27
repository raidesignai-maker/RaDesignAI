import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';

export const LoginPage: React.FC = () => {
  const { loginDemo, navigate, addToast } = useApp();
  const [email, setEmail] = useState('raidesignai@gmail.com');
  const [password, setPassword] = useState('demo-studio-2026');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      addToast({ title: 'Enter email and password', type: 'warning' });
      return;
    }
    loginDemo(email);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <button onClick={() => navigate('landing')} className="inline-flex justify-center">
          <BrandLogo size="lg" />
        </button>
        <h1 className="mt-6 font-display font-bold text-2xl text-slate-900 dark:text-white">
          Sign in to RaiDesign-AI
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Access your websites, templates, and AI builder workspace.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-5">
          {/* Google Login */}
          <GoogleAuthButton
            label="Continue with Google"
            onFallbackDemo={() => loginDemo('raidesignai@gmail.com', 'Elena Rostova')}
          />

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
            <span className="px-3 text-xs text-slate-400 bg-white dark:bg-slate-900 whitespace-nowrap">
              or sign in with email
            </span>
            <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
          </div>

          <div className="rounded-xl border border-[#0F3D6E]/20 bg-[#0F3D6E]/5 dark:bg-blue-950/30 p-3 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
            <Info className="w-4 h-4 text-[#0F3D6E] dark:text-blue-400 shrink-0 mt-0.5" />
            <p>
              <strong>Demo Mode Option:</strong> Email &amp; password sign-in runs locally in Demo
              Mode until an authentication backend is configured.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetSent(false);
                    setForgotOpen(true);
                  }}
                  className="text-xs font-medium text-[#0F3D6E] dark:text-blue-400 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0F3D6E] text-white text-sm font-semibold hover:opacity-95 transition-opacity"
            >
              Sign In (Demo Mode)
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>New to RaiDesign-AI?</span>
            <button
              onClick={() => navigate('signup')}
              className="font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password (Demo Mode)"
        subtitle="Simulate password recovery in local demo mode."
      >
        {resetSent ? (
          <div className="space-y-4 text-sm">
            <p className="text-slate-700 dark:text-slate-300">
              In a production deployment, a password reset link would be sent to{' '}
              <strong>{resetEmail}</strong>. You can sign right back in using Demo Mode.
            </p>
            <button
              onClick={() => setForgotOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setResetSent(true);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold mb-1.5">Account Email</label>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0F3D6E] text-white text-xs font-semibold"
              >
                Send Reset Link
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
