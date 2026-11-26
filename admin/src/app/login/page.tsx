'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { ru } from '@/i18n';

export default function LoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        login: login.trim(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(ru.auth.invalidCredentials);
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError(ru.common.genericError);
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0A0C0F] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-6 flex items-center gap-3">
          <img src="/logo-mark.webp" alt="" className="h-10 w-[4.5rem] shrink-0 object-contain" />
          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight text-white leading-none">
              Primary Oil L.L.C.
            </h1>
            <p className="mt-1 font-mono text-xs text-slate-400">
              Душанбе · Консоль управления
            </p>
          </div>
        </div>

        <div className="rounded-[4px] border border-white/10 bg-white p-6 sm:p-7">
          <h2 className="font-heading text-xl font-semibold tracking-tight text-[#0F1318]">
            {ru.auth.loginTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{ru.auth.loginSubtitle}</p>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-[3px] border border-red-200 bg-red-50 p-3 text-sm text-red-900"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="login" className="block text-xs font-medium text-slate-700 mb-1.5">
                {ru.auth.loginLabel}
              </label>
              <input
                id="login"
                type="text"
                autoComplete="username"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder={ru.auth.loginPlaceholder}
                className="input-field"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                {ru.auth.passwordLabel}
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={ru.auth.passwordPlaceholder}
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full mt-2"
            >
              {loading ? ru.auth.submitting : ru.auth.submitButton}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
