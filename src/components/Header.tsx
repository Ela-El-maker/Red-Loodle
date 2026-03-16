'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import AppLogo from '@/components/ui/AppLogo';
import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import type { SiteLabelSettings } from '@/lib/settings/types';

type NavLabelKey =
  | 'publicNavHomeLabel'
  | 'publicNavArchiveLabel'
  | 'publicNavTagsLabel'
  | 'publicNavReflectionsLabel'
  | 'publicNavAboutLabel'
  | 'publicNavContactLabel';

const NAV_LINKS: Array<{ labelKey: NavLabelKey; href: string }> = [
  { labelKey: 'publicNavHomeLabel', href: '/home' },
  { labelKey: 'publicNavArchiveLabel', href: '/archive' },
  { labelKey: 'publicNavTagsLabel', href: '/tags' },
  { labelKey: 'publicNavReflectionsLabel', href: '/reflections' },
  { labelKey: 'publicNavAboutLabel', href: '/about' },
  { labelKey: 'publicNavContactLabel', href: '/contact' },
];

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

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [siteName, setSiteName] = useState(DEFAULT_SITE_SETTINGS.siteInfo.siteName);
  const [labels, setLabels] = useState<SiteLabelSettings>(DEFAULT_LABELS);
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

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
              siteName?: string;
              labels?: unknown;
            };
          };
        };

        if (!active || !json.settings?.siteInfo) return;
        const nextSiteName = readLabel(
          json.settings.siteInfo.siteName,
          DEFAULT_SITE_SETTINGS.siteInfo.siteName
        );
        setSiteName(nextSiteName);
        setLabels(normalizeLabels(json.settings.siteInfo.labels));
      } catch {
        // Keep defaults when unavailable.
      }
    }

    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  function isActive(href: string) {
    if (href.includes('#')) {
      const path = href.split('#')[0];
      return pathname === path;
    }
    return pathname === href || pathname?.startsWith(`${href}/`);
  }

  const brandText = readLabel(labels.publicBrandText, siteName);

  return (
    <header
      ref={menuRef}
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? 'bg-void/95 backdrop-blur-md border-b border-indigo/10 py-4'
          : 'py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link href="/home">
            <AppLogo
              text={brandText}
              size={28}
              className="font-mono text-raw-white tracking-[0.2em] text-sm font-bold"
            />
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((item) => {
            const label = readLabel(labels[item.labelKey], item.href.replace('/', ''));
            return (
              <Link
                key={item.labelKey}
                href={item.href}
                className={`font-mono text-[11px] tracking-[0.25em] uppercase transition-colors ${
                  isActive(item.href)
                    ? 'text-indigo-bright'
                    : 'text-muted hover:text-raw-white'
                }`}
              >
                ./{label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/contact"
            className="hidden md:inline-flex font-mono text-[11px] tracking-[0.15em] uppercase px-5 py-2.5 border border-indigo/40 text-indigo-bright hover:bg-indigo/10 transition-all duration-200 rounded-brutal"
          >
            {labels.publicContactButtonLabel}
          </Link>

          <button
            onClick={() => setMenuOpen((current) => !current)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="md:hidden flex flex-col justify-center items-center w-9 h-9 gap-1.5 focus:outline-none"
          >
            <span
              className={`block w-5 h-px bg-raw-white transition-all duration-300 origin-center ${
                menuOpen ? 'rotate-45 translate-y-[7px]' : ''
              }`}
            />
            <span
              className={`block w-5 h-px bg-raw-white transition-all duration-300 ${
                menuOpen ? 'opacity-0 scale-x-0' : ''
              }`}
            />
            <span
              className={`block w-5 h-px bg-raw-white transition-all duration-300 origin-center ${
                menuOpen ? '-rotate-45 -translate-y-[7px]' : ''
              }`}
            />
          </button>
        </div>
      </div>

      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          menuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav className="px-6 pt-4 pb-6 border-t border-indigo/10 bg-void/95 backdrop-blur-md">
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => {
              const label = readLabel(labels[item.labelKey], item.href.replace('/', ''));
              return (
                <li key={`${item.labelKey}-mobile`}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`font-mono text-[12px] tracking-[0.25em] uppercase transition-colors block py-3 border-b border-indigo/5 ${
                      isActive(item.href)
                        ? 'text-indigo-bright'
                        : 'text-muted hover:text-raw-white'
                    }`}
                  >
                    ./{label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="font-mono text-[11px] tracking-[0.25em] uppercase text-zinc-lighter hover:text-indigo-bright transition-colors block py-3"
              >
                ./admin
              </Link>
            </li>
          </ul>
          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            className="mt-5 font-mono text-[11px] tracking-[0.15em] uppercase px-5 py-2.5 border border-indigo/40 text-indigo-bright hover:bg-indigo/10 transition-all duration-200 rounded-brutal inline-block"
          >
            {labels.publicContactButtonLabel}
          </Link>
        </nav>
      </div>
    </header>
  );
}
