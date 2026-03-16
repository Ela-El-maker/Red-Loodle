'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import type { SiteLabelSettings } from '@/lib/settings/types';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: '*' },
  { label: 'Home', href: '/admin/home', icon: 'H' },
  { label: 'About', href: '/admin/about', icon: 'O' },
  { label: 'Projects', href: '/admin/projects', icon: '+' },
  { label: 'Reflections', href: '/admin/reflections', icon: '~' },
  { label: 'Messages', href: '/admin/messages', icon: 'M' },
  { label: 'Notifications', href: '/admin/notifications', icon: 'N' },
  { label: 'Media', href: '/admin/media', icon: 'I' },
  { label: 'Settings', href: '/admin/settings', icon: 'S' },
  { label: 'Activity Log', href: '/admin/activity', icon: 'A' },
];

const DEFAULT_LABELS = DEFAULT_SITE_SETTINGS.siteInfo.labels;
const AUTH_PUBLIC_ROUTES = new Set([
  '/admin/login',
  '/admin/forgot-password',
  '/admin/reset-password',
]);
const COUNT_POLL_INTERVAL_MS = 60000;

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

function getPageTitle(pathname: string): string {
  if (pathname === '/admin') return 'Dashboard';
  if (pathname === '/admin/home') return 'Home';
  if (pathname === '/admin/about') return 'About';
  if (pathname === '/admin/projects') return 'Projects';
  if (pathname === '/admin/projects/new') return 'New Project';
  if (pathname.includes('/admin/projects/') && pathname.includes('/edit')) return 'Edit Project';
  if (pathname === '/admin/reflections') return 'Reflections';
  if (pathname === '/admin/reflections/new') return 'New Reflection';
  if (pathname.includes('/admin/reflections/') && pathname.includes('/edit'))
    return 'Edit Reflection';
  if (pathname === '/admin/messages') return 'Messages';
  if (pathname === '/admin/notifications') return 'Notifications';
  if (pathname === '/admin/media') return 'Media';
  if (pathname === '/admin/settings') return 'Settings';
  if (pathname === '/admin/activity') return 'Activity Log';
  return 'Admin';
}

function getBreadcrumb(pathname: string): { label: string; href?: string }[] {
  if (pathname === '/admin') return [{ label: 'Dashboard' }];
  if (pathname === '/admin/projects')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'Projects' }];
  if (pathname === '/admin/projects/new') {
    return [
      { label: 'Dashboard', href: '/admin' },
      { label: 'Projects', href: '/admin/projects' },
      { label: 'New' },
    ];
  }
  if (pathname === '/admin/home')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'Home' }];
  if (pathname === '/admin/about')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'About' }];
  if (pathname.includes('/admin/projects/') && pathname.includes('/edit')) {
    const slug = pathname.split('/')[3];
    return [
      { label: 'Dashboard', href: '/admin' },
      { label: 'Projects', href: '/admin/projects' },
      { label: slug?.toUpperCase() ?? 'Edit' },
    ];
  }
  if (pathname === '/admin/reflections')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'Reflections' }];
  if (pathname === '/admin/reflections/new') {
    return [
      { label: 'Dashboard', href: '/admin' },
      { label: 'Reflections', href: '/admin/reflections' },
      { label: 'New' },
    ];
  }
  if (pathname.includes('/admin/reflections/') && pathname.includes('/edit')) {
    return [
      { label: 'Dashboard', href: '/admin' },
      { label: 'Reflections', href: '/admin/reflections' },
      { label: 'Edit' },
    ];
  }
  if (pathname === '/admin/messages')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'Messages' }];
  if (pathname === '/admin/notifications')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'Notifications' }];
  if (pathname === '/admin/media')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'Media' }];
  if (pathname === '/admin/settings')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'Settings' }];
  if (pathname === '/admin/activity')
    return [{ label: 'Dashboard', href: '/admin' }, { label: 'Activity Log' }];
  return [{ label: 'Admin' }];
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPublicRoute = AUTH_PUBLIC_ROUTES.has(pathname);
  const shouldPollCounts =
    !isAuthPublicRoute &&
    !pathname.startsWith('/admin/messages') &&
    !pathname.startsWith('/admin/notifications');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [adminDisplayName, setAdminDisplayName] = useState('You');
  const [adminHandle, setAdminHandle] = useState('Admin');
  const [adminAvatarUrl, setAdminAvatarUrl] = useState('');
  const [siteLabels, setSiteLabels] = useState<SiteLabelSettings>(DEFAULT_LABELS);

  useEffect(() => {
    if (isAuthPublicRoute) return;
    const mediaQuery = window.matchMedia('(min-width: 1024px)');

    const syncViewport = () => {
      const desktop = mediaQuery.matches;
      setIsDesktop(desktop);
      if (desktop) {
        setSidebarOpen(true);
      }
    };

    syncViewport();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', syncViewport);
      return () => mediaQuery.removeEventListener('change', syncViewport);
    }

    mediaQuery.addListener(syncViewport);
    return () => mediaQuery.removeListener(syncViewport);
  }, [isAuthPublicRoute]);

  useEffect(() => {
    if (!shouldPollCounts) return;
    let active = true;
    let interval: ReturnType<typeof setInterval> | null = null;

    async function readCounts() {
      if (!active || document.visibilityState !== 'visible') return;
      try {
        const [messageResponse, notificationResponse] = await Promise.all([
          fetch('/api/messages/admin?summary=1', {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
          }),
          fetch('/api/notifications/admin?summary=1', {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
          }),
        ]);

        if (messageResponse.ok) {
          const json = (await messageResponse.json()) as {
            unreadCount?: number;
          };
          if (active) {
            setUnreadMessages(json.unreadCount ?? 0);
          }
        }

        if (notificationResponse.ok) {
          const json = (await notificationResponse.json()) as {
            unreadCount?: number;
          };
          if (active) {
            setUnreadNotifications(json.unreadCount ?? 0);
          }
        }
      } catch {
        // Leave existing values when network/request fails.
      }
    }

    const startPolling = () => {
      if (interval) return;
      interval = setInterval(() => {
        void readCounts();
      }, COUNT_POLL_INTERVAL_MS);
    };

    const stopPolling = () => {
      if (!interval) return;
      clearInterval(interval);
      interval = null;
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void readCounts();
        startPolling();
      } else {
        stopPolling();
      }
    };

    void readCounts();
    if (document.visibilityState === 'visible') {
      startPolling();
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [shouldPollCounts]);

  useEffect(() => {
    if (isAuthPublicRoute) return;
    let active = true;
    async function loadAdminProfile() {
      try {
        const response = await fetch('/api/settings/admin', {
          method: 'GET',
          credentials: 'include',
        });
        if (!response.ok) return;
        const json = (await response.json()) as {
          settings?: {
            adminProfile?: {
              displayName?: string;
              handle?: string;
              avatarUrl?: string;
            };
            siteInfo?: {
              labels?: unknown;
            };
          };
        };
        if (!active || !json.settings) return;
        if (json.settings.adminProfile) {
          setAdminDisplayName(json.settings.adminProfile.displayName || 'You');
          setAdminHandle(json.settings.adminProfile.handle || 'Admin');
          setAdminAvatarUrl(json.settings.adminProfile.avatarUrl || '');
        }
        if (json.settings.siteInfo) {
          setSiteLabels(normalizeLabels(json.settings.siteInfo.labels));
        }
      } catch {
        // Keep defaults when settings are unavailable.
      }
    }
    void loadAdminProfile();
    return () => {
      active = false;
    };
  }, [isAuthPublicRoute]);

  if (isAuthPublicRoute) {
    return <>{children}</>;
  }

  const pageTitle = getPageTitle(pathname);
  const breadcrumb = getBreadcrumb(pathname);

  const getBadge = (href: string) => {
    if (href === '/admin/messages') return unreadMessages;
    if (href === '/admin/notifications') return unreadNotifications;
    return 0;
  };

  return (
    <div className="min-h-screen bg-void flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-56 bg-[#0A0A0A] border-r border-indigo/10 z-40 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-indigo/10">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
            SYSTEM
          </div>
          <div className="font-mono text-lg font-bold tracking-[0.15em] text-raw-white">
            {siteLabels.adminBrandText}
          </div>
          <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mt-0.5">
            {siteLabels.adminConsoleLabel}
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            const badge = getBadge(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (!isDesktop) setSidebarOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-brutal font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo/15 text-indigo-bright border border-indigo/25'
                    : 'text-muted hover:text-raw-white hover:bg-zinc/60 border border-transparent'
                }`}
              >
                <span className="text-[10px]">{item.icon}</span>
                {item.label}
                <span className="ml-auto flex items-center gap-1">
                  {badge > 0 && (
                    <span className="bg-indigo text-raw-white font-mono text-[9px] px-1.5 py-0.5 rounded-full leading-none">
                      {badge}
                    </span>
                  )}
                  {isActive && <span className="w-1 h-1 rounded-full bg-indigo-bright" />}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-indigo/10 space-y-2">
          <Link
            href="/home"
            className="flex items-center gap-2 px-3 py-2 font-mono text-[10px] tracking-[0.15em] uppercase text-zinc-lighter hover:text-raw-white transition-colors rounded-brutal hover:bg-zinc/40"
          >
            <span>{'->'}</span> {siteLabels.adminViewSiteLabel}
          </Link>
          <div className="px-3 py-2 border border-zinc-light/30 rounded-brutal">
            <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mb-0.5">
              Logged in as
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 border border-indigo/30 rounded-brutal overflow-hidden bg-[#0A0A0A] shrink-0 flex items-center justify-center">
                {adminAvatarUrl ? (
                  <img
                    src={adminAvatarUrl}
                    alt={adminDisplayName || 'Admin avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-lighter">
                    {(adminDisplayName || 'A').slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="font-mono text-[11px] text-raw-white">
                {adminDisplayName} - {adminHandle}
              </div>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="w-full text-left flex items-center gap-2 px-3 py-2 font-mono text-[10px] tracking-[0.15em] uppercase text-zinc-lighter hover:text-red-400 transition-colors rounded-brutal hover:bg-red-500/5"
          >
            <span>[x]</span> {siteLabels.adminSignOutLabel}
          </button>
        </div>
      </aside>

      <div
        className={`flex-1 flex flex-col min-h-screen transition-[margin] duration-300 ${
          sidebarOpen ? 'lg:ml-56' : 'lg:ml-0'
        }`}
      >
        <header className="sticky top-0 z-20 bg-[#0A0A0A]/95 backdrop-blur-sm border-b border-indigo/10 px-5 py-3 flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 text-muted hover:text-raw-white transition-colors"
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect y="2" width="18" height="1.5" rx="0.75" fill="currentColor" />
              <rect y="8.25" width="18" height="1.5" rx="0.75" fill="currentColor" />
              <rect y="14.5" width="18" height="1.5" rx="0.75" fill="currentColor" />
            </svg>
          </button>

          <div className="flex items-center gap-2 flex-1">
            {breadcrumb.map((crumb, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="font-mono text-[10px] text-zinc-lighter">/</span>}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted hover:text-raw-white transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-raw-white">
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] tracking-[0.1em] text-zinc-lighter hidden sm:block">
              {pageTitle} <span className="text-muted">module</span>
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[10px] tracking-[0.1em] text-emerald-400">LIVE</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
