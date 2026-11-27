import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface GoogleAuthButtonProps {
  label?: string;
  onFallbackDemo?: () => void;
}

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({
  label = 'Continue with Google',
  onFallbackDemo,
}) => {
  const { googleAuthConfigured, loginGoogleSuccess } = useApp();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'RAIDESIGN_GOOGLE_AUTH_SUCCESS' && data.user) {
        setLoading(false);
        setErrorMsg(null);
        loginGoogleSuccess(data.user);
      } else if (data.type === 'RAIDESIGN_GOOGLE_AUTH_ERROR') {
        setLoading(false);
        setErrorMsg(data.message || 'Google sign-in could not be completed.');
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [loginGoogleSuccess]);

  const handleGoogleClick = async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/google/url');
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.url) {
        setLoading(false);
        setErrorMsg(
          data.message ||
            'Google authentication is not configured on this server yet. Use email & password or Continue with Demo Login below.'
        );
        return;
      }

      const popup = window.open(
        data.url,
        'raidesign_google_auth',
        'width=500,height=620,menubar=no,toolbar=no'
      );

      if (!popup) {
        setLoading(false);
        setErrorMsg('Popup was blocked by your browser. Please allow popups or use Demo Login.');
        return;
      }

      const timer = setInterval(() => {
        if (popup.closed) {
          clearInterval(timer);
          setLoading(false);
        }
      }, 500);
    } catch {
      setLoading(false);
      setErrorMsg('Unable to reach authentication service. Please use Demo Login below.');
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-slate-600 dark:text-slate-300" />
        ) : (
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
        )}
        <span>{loading ? 'Connecting to Google...' : label}</span>
      </button>

      {!googleAuthConfigured && !errorMsg && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
          Google OAuth requires server credentials (<span className="font-mono">GOOGLE_CLIENT_ID</span>).
        </p>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3 space-y-2 text-xs text-amber-900 dark:text-amber-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <p>{errorMsg}</p>
          </div>
          {onFallbackDemo && (
            <button
              type="button"
              onClick={onFallbackDemo}
              className="px-3 py-1.5 rounded-lg bg-[#0F3D6E] text-white font-semibold hover:opacity-95"
            >
              Continue with Demo Login
            </button>
          )}
        </div>
      )}
    </div>
  );
};
