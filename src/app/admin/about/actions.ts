'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { saveAboutPageContent } from '@/lib/content/repository';
import type { AboutPageContentDocument } from '@/lib/content/types';
import { safeRecordAdminEvent } from '@/lib/events/record';
import { getSiteSettings, updateSiteSettingsSection } from '@/lib/settings/repository';
import type { SiteIdentity } from '@/lib/settings/types';

const principleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
});

const docStepSchema = z.object({
  step: z.string().min(1),
  desc: z.string().min(1),
});

const aboutPageContentSchema = z.object({
  introLine: z.string().min(1),
  principles: z.array(principleSchema).min(1),
  docSteps: z.array(docStepSchema).min(1),
  tools: z.array(z.string().min(1)).optional().default([]),
  originParagraphOne: z.string().min(1),
  originParagraphTwo: z.string().min(1),
});

const identitySchema: z.ZodType<SiteIdentity> = z.object({
  fullName: z.string(),
  titleRole: z.string(),
  shortBio: z.string(),
  extendedBio: z.string(),
  avatarUrl: z.string(),
});

function revalidateAboutPaths() {
  revalidatePath('/about');
  revalidatePath('/admin/about');
  revalidatePath('/admin/settings');
}

export async function saveAboutIdentityAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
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
        actionLabel: 'ABOUT IDENTITY UPDATED',
        targetType: 'about_page',
        targetId: 'default',
        targetTitle: 'About Identity',
        detail: 'Updated About identity profile.',
        actorId: session.user.id,
        actorLabel,
        before: before.identity,
        after: settings.identity,
      },
      notification: {
        type: 'Settings',
        title: 'About identity updated',
        description: 'Updated public About identity information.',
        relatedTargetType: 'about_page',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidateAboutPaths();
    return { ok: true as const, data: settings.identity };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to save about identity.',
    };
  }
}

export async function saveAboutPageContentAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const parsed = aboutPageContentSchema.parse(input);

    const saved = await saveAboutPageContent(parsed, session.user.id);
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'ABOUT CONTENT UPDATED',
        targetType: 'about_page',
        targetId: 'default',
        targetTitle: 'About Page Content',
        detail: `Saved about content with ${saved.principles.length} principle(s).`,
        actorId: session.user.id,
        actorLabel,
        after: saved,
      },
      notification: {
        type: 'Settings',
        title: 'About page content updated',
        description: `Saved ${saved.principles.length} principle(s).`,
        relatedTargetType: 'about_page',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidateAboutPaths();
    return { ok: true as const, data: saved };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to save about content.',
    };
  }
}

export type SaveAboutPageContentResult =
  | { ok: true; data: AboutPageContentDocument }
  | { ok: false; error: string };
