import type { MetadataRoute } from 'next';

import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

function normalizeIconUrl(value: string | undefined, fallback: string) {
  const trimmed = value?.trim();
  return trimmed || fallback;
}

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const appIconUrl = normalizeIconUrl(siteInfo.appIconUrl, '/icon-512.png');

  return {
    name: siteInfo.siteName,
    short_name: siteInfo.siteName,
    description: siteInfo.tagline || 'Project Command Center',
    start_url: '/home',
    display: 'standalone',
    background_color: '#05060a',
    theme_color: '#05060a',
    icons: [
      {
        src: appIconUrl,
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: appIconUrl,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
