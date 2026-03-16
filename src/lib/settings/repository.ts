import type { Prisma } from '@prisma/client';

import { prisma } from '@/lib/prisma';
import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import type {
  AdminProfileSettings,
  DisplayPreferencesSettings,
  FooterLink,
  SiteIdentity,
  SiteInfoSettings,
  SiteSettingsDocument,
  SocialLink,
  VisibilityDefaultsSettings,
} from '@/lib/settings/types';

const SETTINGS_ID = 'default';
const FALLBACK_CREATED_AT = new Date(0).toISOString();

function asPrismaJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function ensureString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function normalizeIdentity(raw: unknown): SiteIdentity {
  const value = raw && typeof raw === 'object' ? raw : {};
  return {
    fullName: ensureString((value as { fullName?: unknown }).fullName),
    titleRole: ensureString((value as { titleRole?: unknown }).titleRole),
    shortBio: ensureString(
      (value as { shortBio?: unknown }).shortBio,
      DEFAULT_SITE_SETTINGS.identity.shortBio
    ),
    extendedBio: ensureString(
      (value as { extendedBio?: unknown }).extendedBio,
      DEFAULT_SITE_SETTINGS.identity.extendedBio
    ),
    avatarUrl: ensureString((value as { avatarUrl?: unknown }).avatarUrl),
  };
}

function normalizeSocialLinks(raw: unknown): SocialLink[] {
  if (!Array.isArray(raw)) return DEFAULT_SITE_SETTINGS.socialLinks;
  return raw
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null;
      const value = item as Record<string, unknown>;
      return {
        id: ensureString(value.id, `social-${index + 1}`),
        platform: ensureString(value.platform),
        url: ensureString(value.url),
        label: ensureString(value.label, ensureString(value.platform)),
      };
    })
    .filter((item): item is SocialLink => Boolean(item));
}

function normalizeFooterLinks(raw: unknown): FooterLink[] {
  if (!Array.isArray(raw)) return DEFAULT_SITE_SETTINGS.footerLinks;
  return raw
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null;
      const value = item as Record<string, unknown>;
      const sectionRaw = ensureString(value.section, 'Other');
      const section =
        sectionRaw === 'Explore' || sectionRaw === 'System' || sectionRaw === 'Other'
          ? sectionRaw
          : 'Other';
      return {
        id: ensureString(value.id, `footer-${index + 1}`),
        label: ensureString(value.label),
        url: ensureString(value.url),
        section,
      };
    })
    .filter((item): item is FooterLink => Boolean(item));
}

function normalizeAdminProfile(raw: unknown): AdminProfileSettings {
  const value = raw && typeof raw === 'object' ? raw : {};
  return {
    displayName: ensureString(
      (value as { displayName?: unknown }).displayName,
      DEFAULT_SITE_SETTINGS.adminProfile.displayName
    ),
    handle: ensureString(
      (value as { handle?: unknown }).handle,
      DEFAULT_SITE_SETTINGS.adminProfile.handle
    ),
    avatarUrl: ensureString((value as { avatarUrl?: unknown }).avatarUrl),
  };
}

function normalizeSiteInfo(raw: unknown): SiteInfoSettings {
  const value = raw && typeof raw === 'object' ? raw : {};
  const labelsRaw =
    (value as { labels?: unknown }).labels &&
    typeof (value as { labels?: unknown }).labels === 'object'
      ? ((value as { labels?: unknown }).labels as Record<string, unknown>)
      : {};

  return {
    siteName: ensureString(
      (value as { siteName?: unknown }).siteName,
      DEFAULT_SITE_SETTINGS.siteInfo.siteName
    ),
    tagline: ensureString(
      (value as { tagline?: unknown }).tagline,
      DEFAULT_SITE_SETTINGS.siteInfo.tagline
    ),
    aboutText: ensureString(
      (value as { aboutText?: unknown }).aboutText,
      DEFAULT_SITE_SETTINGS.siteInfo.aboutText
    ),
    faviconUrl: ensureString(
      (value as { faviconUrl?: unknown }).faviconUrl,
      DEFAULT_SITE_SETTINGS.siteInfo.faviconUrl
    ),
    appIconUrl: ensureString(
      (value as { appIconUrl?: unknown }).appIconUrl,
      DEFAULT_SITE_SETTINGS.siteInfo.appIconUrl
    ),
    labels: {
      publicBrandText: ensureString(
        labelsRaw.publicBrandText,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicBrandText
      ),
      publicContactButtonLabel: ensureString(
        labelsRaw.publicContactButtonLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicContactButtonLabel
      ),
      publicNavHomeLabel: ensureString(
        labelsRaw.publicNavHomeLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicNavHomeLabel
      ),
      publicNavArchiveLabel: ensureString(
        labelsRaw.publicNavArchiveLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicNavArchiveLabel
      ),
      publicNavTagsLabel: ensureString(
        labelsRaw.publicNavTagsLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicNavTagsLabel
      ),
      publicNavReflectionsLabel: ensureString(
        labelsRaw.publicNavReflectionsLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicNavReflectionsLabel
      ),
      publicNavAboutLabel: ensureString(
        labelsRaw.publicNavAboutLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicNavAboutLabel
      ),
      publicNavContactLabel: ensureString(
        labelsRaw.publicNavContactLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicNavContactLabel
      ),
      publicReflectionsNote: ensureString(
        labelsRaw.publicReflectionsNote,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.publicReflectionsNote
      ),
      adminBrandText: ensureString(
        labelsRaw.adminBrandText,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.adminBrandText
      ),
      adminConsoleLabel: ensureString(
        labelsRaw.adminConsoleLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.adminConsoleLabel
      ),
      adminViewSiteLabel: ensureString(
        labelsRaw.adminViewSiteLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.adminViewSiteLabel
      ),
      adminSignOutLabel: ensureString(
        labelsRaw.adminSignOutLabel,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.adminSignOutLabel
      ),
      adminLoginTitle: ensureString(
        labelsRaw.adminLoginTitle,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.adminLoginTitle
      ),
      adminLoginSubtitle: ensureString(
        labelsRaw.adminLoginSubtitle,
        DEFAULT_SITE_SETTINGS.siteInfo.labels.adminLoginSubtitle
      ),
    },
  };
}

function normalizeDisplayPreferences(raw: unknown): DisplayPreferencesSettings {
  const value = raw && typeof raw === 'object' ? raw : {};
  const sortOrder = ensureString(
    (value as { sortOrder?: unknown }).sortOrder,
    DEFAULT_SITE_SETTINGS.displayPreferences.sortOrder
  );
  const projectsPerPage = ensureString(
    (value as { projectsPerPage?: unknown }).projectsPerPage,
    DEFAULT_SITE_SETTINGS.displayPreferences.projectsPerPage
  );
  return {
    sortOrder:
      sortOrder === 'Newest First' ||
      sortOrder === 'Oldest First' ||
      sortOrder === 'Alphabetical (A-Z)' ||
      sortOrder === 'Alphabetical (Z-A)' ||
      sortOrder === 'Status'
        ? sortOrder
        : DEFAULT_SITE_SETTINGS.displayPreferences.sortOrder,
    projectsPerPage:
      projectsPerPage === '6' ||
      projectsPerPage === '9' ||
      projectsPerPage === '12' ||
      projectsPerPage === '18' ||
      projectsPerPage === '24' ||
      projectsPerPage === 'All'
        ? projectsPerPage
        : DEFAULT_SITE_SETTINGS.displayPreferences.projectsPerPage,
  };
}

function normalizeVisibilityDefaults(raw: unknown): VisibilityDefaultsSettings {
  const value = raw && typeof raw === 'object' ? raw : {};
  const visibility = ensureString(
    (value as { defaultNewProjectVisibility?: unknown }).defaultNewProjectVisibility,
    DEFAULT_SITE_SETTINGS.visibilityDefaults.defaultNewProjectVisibility
  );
  return {
    defaultNewProjectVisibility:
      visibility === 'Public' || visibility === 'Draft' || visibility === 'Private'
        ? visibility
        : DEFAULT_SITE_SETTINGS.visibilityDefaults.defaultNewProjectVisibility,
  };
}

function normalizeSettings(row: {
  identity: unknown;
  socialLinks: unknown;
  footerLinks: unknown;
  adminProfile: unknown;
  siteInfo: unknown;
  displayPreferences: unknown;
  visibilityDefaults: unknown;
  createdAt?: Date;
  updatedAt?: Date;
}): SiteSettingsDocument {
  return {
    identity: normalizeIdentity(row.identity),
    socialLinks: normalizeSocialLinks(row.socialLinks),
    footerLinks: normalizeFooterLinks(row.footerLinks),
    adminProfile: normalizeAdminProfile(row.adminProfile),
    siteInfo: normalizeSiteInfo(row.siteInfo),
    displayPreferences: normalizeDisplayPreferences(row.displayPreferences),
    visibilityDefaults: normalizeVisibilityDefaults(row.visibilityDefaults),
    createdAt: row.createdAt?.toISOString() ?? FALLBACK_CREATED_AT,
    updatedAt: row.updatedAt?.toISOString() ?? new Date().toISOString(),
  };
}

function defaultSettingsDocument(): SiteSettingsDocument {
  return normalizeSettings({
    ...DEFAULT_SITE_SETTINGS,
  });
}

export async function getSiteSettings(): Promise<SiteSettingsDocument> {
  const row = await prisma.siteSettings.findUnique({
    where: { id: SETTINGS_ID },
  });

  if (!row) {
    return defaultSettingsDocument();
  }

  return normalizeSettings(row);
}

export async function saveSiteSettings(
  settings: Omit<SiteSettingsDocument, 'createdAt' | 'updatedAt'>,
  actorId?: string
): Promise<SiteSettingsDocument> {
  const upserted = await prisma.siteSettings.upsert({
    where: { id: SETTINGS_ID },
    create: {
      id: SETTINGS_ID,
      identity: asPrismaJson(settings.identity),
      socialLinks: asPrismaJson(settings.socialLinks),
      footerLinks: asPrismaJson(settings.footerLinks),
      adminProfile: asPrismaJson(settings.adminProfile),
      siteInfo: asPrismaJson(settings.siteInfo),
      displayPreferences: asPrismaJson(settings.displayPreferences),
      visibilityDefaults: asPrismaJson(settings.visibilityDefaults),
      updatedById: actorId,
    },
    update: {
      identity: asPrismaJson(settings.identity),
      socialLinks: asPrismaJson(settings.socialLinks),
      footerLinks: asPrismaJson(settings.footerLinks),
      adminProfile: asPrismaJson(settings.adminProfile),
      siteInfo: asPrismaJson(settings.siteInfo),
      displayPreferences: asPrismaJson(settings.displayPreferences),
      visibilityDefaults: asPrismaJson(settings.visibilityDefaults),
      updatedById: actorId,
    },
  });

  return normalizeSettings(upserted);
}

export async function updateSiteSettingsSection<
  K extends Exclude<keyof SiteSettingsDocument, 'createdAt' | 'updatedAt'>
>(
  section: K,
  value: SiteSettingsDocument[K],
  actorId?: string
): Promise<SiteSettingsDocument> {
  const current = await getSiteSettings();
  return saveSiteSettings(
    {
      identity: current.identity,
      socialLinks: current.socialLinks,
      footerLinks: current.footerLinks,
      adminProfile: current.adminProfile,
      siteInfo: current.siteInfo,
      displayPreferences: current.displayPreferences,
      visibilityDefaults: current.visibilityDefaults,
      [section]: value,
    },
    actorId
  );
}

export async function resetSiteSettings(actorId?: string): Promise<SiteSettingsDocument> {
  return saveSiteSettings(DEFAULT_SITE_SETTINGS, actorId);
}
