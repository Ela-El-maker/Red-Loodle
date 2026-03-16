'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [retryAfterSeconds, setRetryAfterSeconds] = useState<number | null>(null);
  const [startedAtMs, setStartedAtMs] = useState<number>(Date.now());
  const [website, setWebsite] = useState('');

  useEffect(() => {
    setStartedAtMs(Date.now());
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setMessage('');
    setRetryAfterSeconds(null);

    try {
      const response = await fetch('/api/auth/password-reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website, startedAtMs }),
      });

      const json = (await response.json()) as {
        ok: boolean;
        error?: string;
        message?: string;
        retryAfterSeconds?: number;
      };

      if (!response.ok || !json.ok) {
        setError(json.error || 'Unable to send verification code.');
        setIsSubmitting(false);
        return;
      }

      setMessage(json.message || 'If an account exists, a verification code has been sent.');
      setRetryAfterSeconds(json.retryAfterSeconds ?? null);
    } catch {
      setError('Unable to send verification code right now.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4 relative">
      <div className="w-full max-w-sm relative z-20">
        <div className="mb-8 text-center">
          <div className="font-mono text-[11px] tracking-[0.4em] uppercase text-indigo-bright mb-4">
            ACCOUNT RECOVERY
          </div>
          <h1 className="font-mono text-4xl font-bold tracking-[-0.03em] text-raw-white mb-2">
            Forgot Password
          </h1>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
            Request verification code
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-forgot-email"
              className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-2"
            >
              Admin Email
            </label>
            <input
              id="admin-forgot-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@redloodle.dev"
              className="w-full bg-zinc border border-zinc-light text-raw-white font-mono text-sm px-4 py-3 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
              required
            />
          </div>
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          {error ? <p className="font-mono text-[10px] text-red-400">{error}</p> : null}
          {message ? (
            <div className="space-y-2">
              <p className="font-mono text-[10px] text-emerald-400">{message}</p>
              {retryAfterSeconds ? (
                <p className="font-mono text-[10px] text-zinc-lighter">
                  Retry after about {retryAfterSeconds}s.
                </p>
              ) : null}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 bg-indigo hover:bg-indigo-bright text-white font-mono text-[12px] font-bold tracking-[0.15em] uppercase px-6 py-4 rounded-brutal transition-all duration-200 disabled:opacity-60"
          >
            {isSubmitting ? 'Sending...' : 'Send Verification Code'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between">
          <Link
            href="/admin/login"
            className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white transition-colors"
          >
            Back to Login
          </Link>
          <Link
            href={email ? `/admin/reset-password?email=${encodeURIComponent(email)}` : '/admin/reset-password'}
            className="font-mono text-[10px] tracking-[0.16em] uppercase text-indigo-bright hover:text-raw-white transition-colors"
          >
            I Have a Code
          </Link>
        </div>
      </div>
    </div>
  );
}
