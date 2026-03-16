'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import type { SiteLabelSettings } from '@/lib/settings/types';

const DEFAULT_LABELS = DEFAULT_SITE_SETTINGS.siteInfo.labels;

function readLabel(value: unknown, fallback: string) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed || fallback;
}

function normalizeLabels(raw: unknown): SiteLabelSettings {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_LABELS;
  }
  const value = raw as Partial<Record<keyof SiteLabelSettings, unknown>>;
  return {
    publicBrandText: readLabel(value.publicBrandText, DEFAULT_LABELS.publicBrandText),
    publicContactButtonLabel: readLabel(
      value.publicContactButtonLabel,
      DEFAULT_LABELS.publicContactButtonLabel
    ),
    publicNavHomeLabel: readLabel(value.publicNavHomeLabel, DEFAULT_LABELS.publicNavHomeLabel),
    publicNavArchiveLabel: readLabel(
      value.publicNavArchiveLabel,
      DEFAULT_LABELS.publicNavArchiveLabel
    ),
    publicNavTagsLabel: readLabel(value.publicNavTagsLabel, DEFAULT_LABELS.publicNavTagsLabel),
    publicNavReflectionsLabel: readLabel(
      value.publicNavReflectionsLabel,
      DEFAULT_LABELS.publicNavReflectionsLabel
    ),
    publicNavAboutLabel: readLabel(value.publicNavAboutLabel, DEFAULT_LABELS.publicNavAboutLabel),
    publicNavContactLabel: readLabel(
      value.publicNavContactLabel,
      DEFAULT_LABELS.publicNavContactLabel
    ),
    publicReflectionsNote: readLabel(
      value.publicReflectionsNote,
      DEFAULT_LABELS.publicReflectionsNote
    ),
    adminBrandText: readLabel(value.adminBrandText, DEFAULT_LABELS.adminBrandText),
    adminConsoleLabel: readLabel(value.adminConsoleLabel, DEFAULT_LABELS.adminConsoleLabel),
    adminViewSiteLabel: readLabel(value.adminViewSiteLabel, DEFAULT_LABELS.adminViewSiteLabel),
    adminSignOutLabel: readLabel(value.adminSignOutLabel, DEFAULT_LABELS.adminSignOutLabel),
    adminLoginTitle: readLabel(value.adminLoginTitle, DEFAULT_LABELS.adminLoginTitle),
    adminLoginSubtitle: readLabel(value.adminLoginSubtitle, DEFAULT_LABELS.adminLoginSubtitle),
  };
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [callbackUrl, setCallbackUrl] = useState('/admin');
  const [isClientReady, setIsClientReady] = useState(false);
  const [siteLabels, setSiteLabels] = useState<SiteLabelSettings>(DEFAULT_LABELS);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCallbackUrl(params.get('callbackUrl') || '/admin');
    setIsClientReady(true);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadSettings() {
      try {
        const response = await fetch('/api/settings/public', {
          method: 'GET',
          cache: 'no-store',
        });
        if (!response.ok) return;
        const json = (await response.json()) as {
          settings?: {
            siteInfo?: {
              labels?: unknown;
            };
          };
        };
        if (!active) return;
        setSiteLabels(normalizeLabels(json.settings?.siteInfo?.labels));
      } catch {
        // Keep defaults.
      }
    }

    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
      callbackUrl,
    });

    if (!result || result.error) {
      setError('Invalid credentials.');
      setLoading(false);
      return;
    }

    router.push(result.url || callbackUrl);
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4 relative">
      <div className="w-full max-w-sm relative z-20">
        <div className="mb-10 text-center">
          <div className="font-mono text-[11px] tracking-[0.4em] uppercase text-indigo-bright mb-4">
            SYSTEM ACCESS
          </div>
          <h1 className="font-mono text-5xl font-bold tracking-[-0.03em] text-raw-white mb-2">
            {siteLabels.adminLoginTitle}
          </h1>
          <p className="font-mono text-[11px] tracking-[0.3em] uppercase text-muted">
            {siteLabels.adminLoginSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-login-email"
              className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-2"
            >
              Email
            </label>
            <input
              id="admin-login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@redloodle.dev"
              className="w-full bg-zinc border border-zinc-light text-raw-white font-mono text-sm px-4 py-3 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
              required
            />
          </div>

          <div>
            <label
              htmlFor="admin-login-password"
              className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-2"
            >
              Password
            </label>
            <input
              id="admin-login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full bg-zinc border border-zinc-light text-raw-white font-mono text-sm px-4 py-3 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
              required
            />
            <div className="mt-2 text-right">
              <Link
                href="/admin/forgot-password"
                className="font-mono text-[10px] tracking-[0.14em] uppercase text-indigo-bright hover:text-raw-white transition-colors"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          {error ? <p className="font-mono text-[10px] text-red-400">{error}</p> : null}

          <button
            type="submit"
            disabled={loading || !isClientReady}
            className="w-full mt-2 bg-indigo hover:bg-indigo-bright text-white font-mono text-[12px] font-bold tracking-[0.15em] uppercase px-6 py-4 rounded-brutal transition-all duration-200 disabled:opacity-60"
          >
            {loading ? 'Authenticating...' : 'Enter Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
