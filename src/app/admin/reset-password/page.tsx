'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function ResetPasswordFormFallback() {
  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4 relative">
      <div className="w-full max-w-sm relative z-20">
        <div className="mb-8 text-center">
          <div className="font-mono text-[11px] tracking-[0.4em] uppercase text-indigo-bright mb-4">
            ACCOUNT RECOVERY
          </div>
          <h1 className="font-mono text-4xl font-bold tracking-[-0.03em] text-raw-white mb-2">
            Reset Password
          </h1>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
            Loading...
          </p>
        </div>
      </div>
    </div>
  );
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const queryEmail = searchParams.get('email');
    if (queryEmail) {
      setEmail(queryEmail);
    }
  }, [searchParams]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/auth/password-reset/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          code,
          newPassword,
          confirmPassword,
        }),
      });

      const json = (await response.json()) as {
        ok: boolean;
        error?: string;
        message?: string;
      };

      if (!response.ok || !json.ok) {
        setError(json.error || 'Unable to reset password.');
        setIsSubmitting(false);
        return;
      }

      setMessage(json.message || 'Password updated. You can now log in.');
      setCode('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setError('Unable to reset password right now.');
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
            Reset Password
          </h1>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
            Verify code and continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-reset-email"
              className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-2"
            >
              Admin Email
            </label>
            <input
              id="admin-reset-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full bg-zinc border border-zinc-light text-raw-white font-mono text-sm px-4 py-3 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
              required
            />
          </div>

          <div>
            <label
              htmlFor="admin-reset-code"
              className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-2"
            >
              Verification Code
            </label>
            <input
              id="admin-reset-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/[^\d]/g, ''))}
              placeholder="123456"
              className="w-full bg-zinc border border-zinc-light text-raw-white font-mono text-sm px-4 py-3 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter tracking-[0.4em]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="admin-reset-new-password"
              className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-2"
            >
              New Password
            </label>
            <input
              id="admin-reset-new-password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              minLength={8}
              className="w-full bg-zinc border border-zinc-light text-raw-white font-mono text-sm px-4 py-3 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
              required
            />
          </div>

          <div>
            <label
              htmlFor="admin-reset-confirm-password"
              className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-2"
            >
              Confirm New Password
            </label>
            <input
              id="admin-reset-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength={8}
              className="w-full bg-zinc border border-zinc-light text-raw-white font-mono text-sm px-4 py-3 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
              required
            />
          </div>

          {error ? <p className="font-mono text-[10px] text-red-400">{error}</p> : null}
          {message ? <p className="font-mono text-[10px] text-emerald-400">{message}</p> : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 bg-indigo hover:bg-indigo-bright text-white font-mono text-[12px] font-bold tracking-[0.15em] uppercase px-6 py-4 rounded-brutal transition-all duration-200 disabled:opacity-60"
          >
            {isSubmitting ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between">
          <Link
            href="/admin/forgot-password"
            className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white transition-colors"
          >
            Request New Code
          </Link>
          <Link
            href="/admin/login"
            className="font-mono text-[10px] tracking-[0.16em] uppercase text-indigo-bright hover:text-raw-white transition-colors"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFormFallback />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
