import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { useApp } from '../context/AppContext';

export const SignupPage: React.FC = () => {
  const { signupDemo, loginDemo, navigate, addToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      addToast({
        title: 'Complete all fields',
        message: 'Enter your name, email, and a password of at least 6 characters.',
        type: 'warning',
      });
      return;
    }
    signupDemo(name, email);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <button onClick={() => navigate('landing')} className="inline-flex justify-center">
          <BrandLogo size="lg" />
        </button>
        <h1 className="mt-6 font-display font-bold text-2xl text-slate-900 dark:text-white">
          Create your RaiDesign-AI workspace
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Start designing websites, dashboards, and portals with 500 starter credits.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-5">
          {/* Google Signup */}
          <GoogleAuthButton
            label="Continue with Google"
            onFallbackDemo={() => loginDemo('raidesignai@gmail.com', 'Elena Rostova')}
          />

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
            <span className="px-3 text-xs text-slate-400 bg-white dark:bg-slate-900 whitespace-nowrap">
              or create account with email
            </span>
            <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
          </div>

          <div className="rounded-xl border border-[#0F3D6E]/20 bg-[#0F3D6E]/5 dark:bg-blue-950/30 p-3 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
            <Info className="w-4 h-4 text-[#0F3D6E] dark:text-blue-400 shrink-0 mt-0.5" />
            <p>
              <strong>Demo Registration:</strong> Creates a local browser profile when an external
              authentication backend is not connected.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="signup-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                placeholder="Jordan Taylor"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Work or Personal Email
              </label>
              <input
                id="signup-email"
                type="email"
                required
                placeholder="jordan@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password (min. 6 characters)
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0F3D6E] text-white text-sm font-semibold hover:opacity-95 transition-opacity"
            >
              Create Demo Account
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Already have an account?</span>
            <button
              onClick={() => navigate('login')}
              className="font-semibold text-[#0F3D6E] dark:text-blue-400 hover:underline"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
