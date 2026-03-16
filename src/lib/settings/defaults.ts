import type { SiteSettingsDocument } from '@/lib/settings/types';

export const DEFAULT_SITE_SETTINGS: Omit<
  SiteSettingsDocument,
  'createdAt' | 'updatedAt'
> = {
  identity: {
    fullName: '',
    titleRole: '',
    shortBio:
      'I am a documentation specialist and technical writer who believes that the process of building something is as worth capturing as the thing itself. I work across design, code, and content - and I document all of it.',
    extendedBio:
      'Redloodle is my system for doing that. Every project I take on gets an entry here - from the first idea to the final reflection. This is not a portfolio of finished work. It is a living record of how I think.',
    avatarUrl: '',
  },
  socialLinks: [
    { id: 'github', platform: 'GitHub', url: '', label: 'GitHub' },
    { id: 'twitter', platform: 'Twitter/X', url: '', label: 'Twitter/X' },
    { id: 'linkedin', platform: 'LinkedIn', url: '', label: 'LinkedIn' },
  ],
  footerLinks: [
    { id: 'archive', label: 'Archive', url: '/archive', section: 'Explore' },
    { id: 'tags', label: 'Tags', url: '/tags', section: 'Explore' },
    {
      id: 'reflections',
      label: 'Reflections',
      url: '/reflections',
      section: 'Explore',
    },
    { id: 'about', label: 'About', url: '/about', section: 'Explore' },
    { id: 'contact', label: 'Contact', url: '/contact', section: 'Explore' },
    { id: 'admin', label: 'Admin', url: '/admin', section: 'System' },
  ],
  adminProfile: {
    displayName: 'You',
    handle: 'Admin',
    avatarUrl: '',
  },
  siteInfo: {
    siteName: 'Redloodle',
    tagline: 'Documentation-first portfolio system',
    aboutText:
      'A personal archive of every project - from idea to completion. Built to document progress, decisions, and lessons learned.',
    faviconUrl: '/favicon.ico',
    appIconUrl: '/icon-512.png',
    labels: {
      publicBrandText: 'Redloodle',
      publicContactButtonLabel: 'contact_me',
      publicNavHomeLabel: 'home',
      publicNavArchiveLabel: 'archive',
      publicNavTagsLabel: 'tags',
      publicNavReflectionsLabel: 'reflections',
      publicNavAboutLabel: 'about',
      publicNavContactLabel: 'contact',
      publicReflectionsNote:
        '// {siteName} reflections are process notes, not polished essays. Updated as patterns emerge.',
      adminBrandText: 'Redloodle',
      adminConsoleLabel: 'Admin Console',
      adminViewSiteLabel: 'View Site',
      adminSignOutLabel: 'Sign Out',
      adminLoginTitle: 'Redloodle',
      adminLoginSubtitle: 'Admin Login',
    },
  },
  displayPreferences: {
    sortOrder: 'Newest First',
    projectsPerPage: '12',
  },
  visibilityDefaults: {
    defaultNewProjectVisibility: 'Draft',
  },
};
