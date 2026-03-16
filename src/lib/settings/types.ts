import type { VisibilityRule } from '@/lib/projects/types';

export type FooterLinkSection = 'Explore' | 'System' | 'Other';

export interface SiteIdentity {
  fullName: string;
  titleRole: string;
  shortBio: string;
  extendedBio: string;
  avatarUrl: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  label: string;
}

export interface FooterLink {
  id: string;
  label: string;
  url: string;
  section: FooterLinkSection;
}

export interface AdminProfileSettings {
  displayName: string;
  handle: string;
  avatarUrl: string;
}

export interface SiteLabelSettings {
  publicBrandText: string;
  publicContactButtonLabel: string;
  publicNavHomeLabel: string;
  publicNavArchiveLabel: string;
  publicNavTagsLabel: string;
  publicNavReflectionsLabel: string;
  publicNavAboutLabel: string;
  publicNavContactLabel: string;
  publicReflectionsNote: string;
  adminBrandText: string;
  adminConsoleLabel: string;
  adminViewSiteLabel: string;
  adminSignOutLabel: string;
  adminLoginTitle: string;
  adminLoginSubtitle: string;
}

export interface SiteInfoSettings {
  siteName: string;
  tagline: string;
  aboutText: string;
  faviconUrl: string;
  appIconUrl: string;
  labels: SiteLabelSettings;
}

export type SortOrder =
  | 'Newest First'
  | 'Oldest First'
  | 'Alphabetical (A-Z)'
  | 'Alphabetical (Z-A)'
  | 'Status';

export type ProjectsPerPage = '6' | '9' | '12' | '18' | '24' | 'All';

export interface DisplayPreferencesSettings {
  sortOrder: SortOrder;
  projectsPerPage: ProjectsPerPage;
}

export interface VisibilityDefaultsSettings {
  defaultNewProjectVisibility: VisibilityRule;
}

export interface SiteSettingsDocument {
  identity: SiteIdentity;
  socialLinks: SocialLink[];
  footerLinks: FooterLink[];
  adminProfile: AdminProfileSettings;
  siteInfo: SiteInfoSettings;
  displayPreferences: DisplayPreferencesSettings;
  visibilityDefaults: VisibilityDefaultsSettings;
  createdAt: string;
  updatedAt: string;
}
