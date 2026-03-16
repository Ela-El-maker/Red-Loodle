'use server';

import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { safeRecordAdminEvent } from '@/lib/events/record';
import { prisma } from '@/lib/prisma';
import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import {
  getSiteSettings,
  resetSiteSettings,
  updateSiteSettingsSection,
} from '@/lib/settings/repository';
import type {
  AdminProfileSettings,
  DisplayPreferencesSettings,
  FooterLink,
  SiteIdentity,
  SiteInfoSettings,
  SocialLink,
  VisibilityDefaultsSettings,
} from '@/lib/settings/types';

const identitySchema: z.ZodType<SiteIdentity> = z.object({
  fullName: z.string(),
  titleRole: z.string(),
  shortBio: z.string(),
  extendedBio: z.string(),
  avatarUrl: z.string(),
});

const socialLinkSchema: z.ZodType<SocialLink> = z.object({
  id: z.string().min(1),
  platform: z.string(),
  url: z.string(),
  label: z.string(),
});

const footerLinkSchema: z.ZodType<FooterLink> = z.object({
  id: z.string().min(1),
  label: z.string(),
  url: z.string(),
  section: z.enum(['Explore', 'System', 'Other']),
});

const adminProfileSchema: z.ZodType<AdminProfileSettings> = z.object({
  displayName: z.string(),
  handle: z.string(),
  avatarUrl: z.string(),
});

const siteInfoSchema: z.ZodType<SiteInfoSettings> = z.object({
  siteName: z.string(),
  tagline: z.string(),
  aboutText: z.string(),
  faviconUrl: z.string(),
  appIconUrl: z.string(),
  labels: z.object({
    publicBrandText: z.string(),
    publicContactButtonLabel: z.string(),
    publicNavHomeLabel: z.string(),
    publicNavArchiveLabel: z.string(),
    publicNavTagsLabel: z.string(),
    publicNavReflectionsLabel: z.string(),
    publicNavAboutLabel: z.string(),
    publicNavContactLabel: z.string(),
    publicReflectionsNote: z.string(),
    adminBrandText: z.string(),
    adminConsoleLabel: z.string(),
    adminViewSiteLabel: z.string(),
    adminSignOutLabel: z.string(),
    adminLoginTitle: z.string(),
    adminLoginSubtitle: z.string(),
  }),
});

const displayPreferencesSchema: z.ZodType<DisplayPreferencesSettings> = z.object(
  {
    sortOrder: z.enum([
      'Newest First',
      'Oldest First',
      'Alphabetical (A-Z)',
      'Alphabetical (Z-A)',
      'Status',
    ]),
    projectsPerPage: z.enum(['6', '9', '12', '18', '24', 'All']),
  }
);

const visibilityDefaultsSchema: z.ZodType<VisibilityDefaultsSettings> = z.object(
  {
    defaultNewProjectVisibility: z.enum(['Public', 'Draft', 'Private']),
  }
);

const adminCredentialsSchema = z
  .object({
    loginEmail: z.string().trim().email().max(254),
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().optional(),
    confirmNewPassword: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    const hasNewPassword = Boolean(value.newPassword?.trim() || value.confirmNewPassword?.trim());
    if (!hasNewPassword) return;

    if (!value.newPassword || value.newPassword.trim().length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['newPassword'],
        message: 'New password must be at least 8 characters.',
      });
    }

    if ((value.newPassword ?? '') !== (value.confirmNewPassword ?? '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmNewPassword'],
        message: 'New password and confirmation do not match.',
      });
    }
  });

function revalidateSettingsPaths() {
  revalidatePath('/admin/settings');
  revalidatePath('/admin');
  revalidatePath('/admin/login');
  revalidatePath('/about');
  revalidatePath('/home');
  revalidatePath('/archive');
  revalidatePath('/tags');
  revalidatePath('/reflections');
  revalidatePath('/contact');
  revalidatePath('/admin/projects/new');
}

function actorLabel(session: Awaited<ReturnType<typeof requireAdminSession>>) {
  return session.user.name ?? session.user.email ?? 'Admin';
}

export async function saveIdentitySettingsAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const before = await getSiteSettings();
    const parsed = identitySchema.parse(input);
    const settings = await updateSiteSettingsSection(
      'identity',
      parsed,
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'SETTINGS UPDATED',
        targetType: 'settings',
        targetId: 'default',
        targetTitle: 'Identity Settings',
        detail: 'Updated site identity section.',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before: before.identity,
        after: settings.identity,
      },
      notification: {
        type: 'Settings',
        title: 'Settings updated: Identity',
        description: 'Public identity profile was updated.',
        relatedTargetType: 'settings',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });
    revalidateSettingsPaths();
    return { ok: true as const, data: settings.identity };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to save identity settings.',
    };
  }
}

export async function saveSocialLinksSettingsAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const before = await getSiteSettings();
    const parsed = z.array(socialLinkSchema).parse(input);
    const settings = await updateSiteSettingsSection(
      'socialLinks',
      parsed,
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'SETTINGS UPDATED',
        targetType: 'settings',
        targetId: 'default',
        targetTitle: 'Social Links',
        detail: `Saved ${settings.socialLinks.length} social link(s).`,
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before: before.socialLinks,
        after: settings.socialLinks,
      },
      notification: {
        type: 'Settings',
        title: 'Settings updated: Social Links',
        description: `Saved ${settings.socialLinks.length} social link(s).`,
        relatedTargetType: 'settings',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });
    revalidateSettingsPaths();
    return { ok: true as const, data: settings.socialLinks };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to save social links settings.',
    };
  }
}

export async function saveFooterLinksSettingsAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const before = await getSiteSettings();
    const parsed = z.array(footerLinkSchema).parse(input);
    const settings = await updateSiteSettingsSection(
      'footerLinks',
      parsed,
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'SETTINGS UPDATED',
        targetType: 'settings',
        targetId: 'default',
        targetTitle: 'Footer Links',
        detail: `Saved ${settings.footerLinks.length} footer link(s).`,
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before: before.footerLinks,
        after: settings.footerLinks,
      },
      notification: {
        type: 'Settings',
        title: 'Settings updated: Footer Links',
        description: `Saved ${settings.footerLinks.length} footer link(s).`,
        relatedTargetType: 'settings',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });
    revalidateSettingsPaths();
    return { ok: true as const, data: settings.footerLinks };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to save footer links settings.',
    };
  }
}

export async function saveAdminProfileSettingsAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const before = await getSiteSettings();
    const parsed = adminProfileSchema.parse(input);
    const settings = await updateSiteSettingsSection(
      'adminProfile',
      parsed,
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'SETTINGS UPDATED',
        targetType: 'settings',
        targetId: 'default',
        targetTitle: 'Admin Profile',
        detail: 'Updated admin profile settings.',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before: before.adminProfile,
        after: settings.adminProfile,
      },
      notification: {
        type: 'Settings',
        title: 'Settings updated: Admin Profile',
        description: 'Sidebar/admin profile details were updated.',
        relatedTargetType: 'settings',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });
    revalidateSettingsPaths();
    return { ok: true as const, data: settings.adminProfile };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to save admin profile settings.',
    };
  }
}

export async function saveSiteInfoSettingsAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const before = await getSiteSettings();
    const parsed = siteInfoSchema.parse(input);
    const settings = await updateSiteSettingsSection(
      'siteInfo',
      parsed,
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'SETTINGS UPDATED',
        targetType: 'settings',
        targetId: 'default',
        targetTitle: 'Site Info',
        detail: 'Updated site title/tagline/about text.',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before: before.siteInfo,
        after: settings.siteInfo,
      },
      notification: {
        type: 'Settings',
        title: 'Settings updated: Site Info',
        description: 'Site metadata and about text were updated.',
        relatedTargetType: 'settings',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });
    revalidateSettingsPaths();
    return { ok: true as const, data: settings.siteInfo };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error ? error.message : 'Failed to save site info.',
    };
  }
}

export async function saveDisplayPreferencesSettingsAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const before = await getSiteSettings();
    const parsed = displayPreferencesSchema.parse(input);
    const settings = await updateSiteSettingsSection(
      'displayPreferences',
      parsed,
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'SETTINGS UPDATED',
        targetType: 'settings',
        targetId: 'default',
        targetTitle: 'Display Preferences',
        detail: `Sort: ${settings.displayPreferences.sortOrder}; Per page: ${settings.displayPreferences.projectsPerPage}.`,
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before: before.displayPreferences,
        after: settings.displayPreferences,
      },
      notification: {
        type: 'Settings',
        title: 'Settings updated: Display Preferences',
        description: `Sort ${settings.displayPreferences.sortOrder}; page size ${settings.displayPreferences.projectsPerPage}.`,
        relatedTargetType: 'settings',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });
    revalidateSettingsPaths();
    return { ok: true as const, data: settings.displayPreferences };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to save display preferences.',
    };
  }
}

export async function saveVisibilityDefaultsSettingsAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const before = await getSiteSettings();
    const parsed = visibilityDefaultsSchema.parse(input);
    const settings = await updateSiteSettingsSection(
      'visibilityDefaults',
      parsed,
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'SETTINGS UPDATED',
        targetType: 'settings',
        targetId: 'default',
        targetTitle: 'Visibility Defaults',
        detail: `Default new project visibility set to ${settings.visibilityDefaults.defaultNewProjectVisibility}.`,
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before: before.visibilityDefaults,
        after: settings.visibilityDefaults,
      },
      notification: {
        type: 'Settings',
        title: 'Settings updated: Visibility Defaults',
        description: `Default visibility is now ${settings.visibilityDefaults.defaultNewProjectVisibility}.`,
        relatedTargetType: 'settings',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });
    revalidateSettingsPaths();
    return { ok: true as const, data: settings.visibilityDefaults };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to save visibility defaults.',
    };
  }
}

export async function resetSettingsToDefaultsAction() {
  try {
    const session = await requireAdminSession();
    const before = await getSiteSettings();
    const settings = await resetSiteSettings(session.user.id);
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'SETTINGS RESET',
        targetType: 'settings',
        targetId: 'default',
        targetTitle: 'All Settings',
        detail: 'Reset site settings to default values.',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before,
        after: settings,
      },
      notification: {
        type: 'Settings',
        title: 'Settings reset to defaults',
        description: 'All settings values were restored to defaults.',
        relatedTargetType: 'settings',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });
    revalidateSettingsPaths();
    return { ok: true as const, data: settings };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error ? error.message : 'Failed to reset settings.',
      defaults: DEFAULT_SITE_SETTINGS,
    };
  }
}

export async function saveAdminCredentialsSettingsAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const parsed = adminCredentialsSchema.parse(input);

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        passwordHash: true,
      },
    });

    if (!user) {
      return {
        ok: false as const,
        error: 'Admin account not found.',
      };
    }

    const currentPasswordMatches = await bcrypt.compare(
      parsed.currentPassword,
      user.passwordHash
    );
    if (!currentPasswordMatches) {
      return {
        ok: false as const,
        error: 'Current password is incorrect.',
      };
    }

    const nextEmail = parsed.loginEmail.toLowerCase().trim();
    if (nextEmail !== user.email) {
      const existing = await prisma.user.findUnique({
        where: { email: nextEmail },
        select: { id: true },
      });
      if (existing && existing.id !== user.id) {
        return {
          ok: false as const,
          error: 'That email is already in use.',
        };
      }
    }

    const nextPassword = parsed.newPassword?.trim();
    const passwordChanged = Boolean(nextPassword);
    const emailChanged = nextEmail !== user.email;

    if (!emailChanged && !passwordChanged) {
      return {
        ok: true as const,
        data: { loginEmail: user.email, requireRelogin: false },
      };
    }

    const updateData: Prisma.UserUpdateInput = {
      email: emailChanged ? nextEmail : undefined,
      passwordHash:
        passwordChanged && nextPassword
          ? await bcrypt.hash(nextPassword, 12)
          : undefined,
    };

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        email: true,
      },
    });

    await safeRecordAdminEvent({
      activity: {
        type: 'Auth',
        actionLabel: 'ADMIN CREDENTIALS UPDATED',
        targetType: 'user',
        targetId: user.id,
        targetTitle: updated.email,
        detail: `Admin credentials updated (${emailChanged ? 'email ' : ''}${
          passwordChanged ? 'password' : ''
        }).`.trim(),
        actorId: session.user.id,
        actorLabel: actorLabel(session),
        before: {
          email: user.email,
        },
        after: {
          email: updated.email,
          passwordChanged,
        },
      },
      notification: {
        type: 'System',
        title: 'Admin credentials updated',
        description: `Login ${emailChanged ? 'email' : 'password'} changed from settings.`,
        relatedTargetType: 'user',
        relatedTargetId: user.id,
        actorId: session.user.id,
        actorLabel: actorLabel(session),
      },
    });

    revalidateSettingsPaths();
    return {
      ok: true as const,
      data: {
        loginEmail: updated.email,
        requireRelogin: emailChanged || passwordChanged,
      },
    };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update admin credentials.',
    };
  }
}
