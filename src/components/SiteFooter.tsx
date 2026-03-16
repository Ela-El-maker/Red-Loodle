import Link from 'next/link';

import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import { getSiteSettings } from '@/lib/settings/repository';
import type { FooterLink, SocialLink } from '@/lib/settings/types';

interface FooterData {
  siteName: string;
  tagline: string;
  footerLinks: FooterLink[];
  socialLinks: SocialLink[];
}

async function loadFooterData(): Promise<FooterData> {
  const fallback: FooterData = {
    siteName: DEFAULT_SITE_SETTINGS.siteInfo.siteName,
    tagline: DEFAULT_SITE_SETTINGS.siteInfo.tagline,
    footerLinks: DEFAULT_SITE_SETTINGS.footerLinks,
    socialLinks: DEFAULT_SITE_SETTINGS.socialLinks,
  };

  if (!process.env.DATABASE_URL) {
    return fallback;
  }

  try {
    const settings = await getSiteSettings();
    return {
      siteName: settings.siteInfo.siteName,
      tagline: settings.siteInfo.tagline,
      footerLinks: settings.footerLinks,
      socialLinks: settings.socialLinks,
    };
  } catch {
    return fallback;
  }
}

export default async function SiteFooter() {
  const { siteName, tagline, footerLinks, socialLinks } = await loadFooterData();
  const currentYear = new Date().getFullYear();

  const exploreLinks = footerLinks.filter((link) => link.section === 'Explore');
  const systemLinks = footerLinks.filter((link) => link.section === 'System');

  return (
    <footer className="border-t border-white/10 bg-[#111111]">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
          <div>
            <span className="font-mono font-bold text-raw-white tracking-[0.25em] text-lg block mb-3 uppercase">
              {siteName}
            </span>
            <p className="font-mono text-[11px] tracking-[0.15em] text-muted">
              {tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter block mb-4">
                Explore
              </span>
              <ul className="space-y-3">
                {exploreLinks.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.url}
                      className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted hover:text-raw-white transition-colors duration-150"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter block mb-4">
                System
              </span>
              <ul className="space-y-3">
                {systemLinks.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.url}
                      className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted hover:text-indigo-bright transition-colors duration-150"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-lighter">
            {`(C) ${currentYear} ${siteName} - Built to document.`}
          </span>
          <div className="flex items-center gap-4">
            {socialLinks
              .filter((link) => link.url.trim())
              .map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[10px] tracking-[0.15em] uppercase text-zinc-lighter hover:text-raw-white transition-colors duration-150"
                >
                  {link.label || link.platform}
                </a>
              ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
