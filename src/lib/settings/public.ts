import { cache } from 'react';

import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import { getSiteSettings } from '@/lib/settings/repository';
import type {
  DisplayPreferencesSettings,
  SiteIdentity,
  SiteInfoSettings,
  SocialLink,
} from '@/lib/settings/types';

export interface PublicSiteSettingsSnapshot {
  siteInfo: SiteInfoSettings;
  displayPreferences: DisplayPreferencesSettings;
  identity: SiteIdentity;
  socialLinks: SocialLink[];
}

export const getPublicSiteSettingsSnapshot = cache(
  async (): Promise<PublicSiteSettingsSnapshot> => {
    const fallback: PublicSiteSettingsSnapshot = {
      siteInfo: DEFAULT_SITE_SETTINGS.siteInfo,
      displayPreferences: DEFAULT_SITE_SETTINGS.displayPreferences,
      identity: DEFAULT_SITE_SETTINGS.identity,
      socialLinks: DEFAULT_SITE_SETTINGS.socialLinks,
    };

    if (!process.env.DATABASE_URL) {
      return fallback;
    }

    try {
      const settings = await getSiteSettings();
      return {
        siteInfo: settings.siteInfo,
        displayPreferences: settings.displayPreferences,
        identity: settings.identity,
        socialLinks: settings.socialLinks,
      };
    } catch {
      return fallback;
    }
  }
);
