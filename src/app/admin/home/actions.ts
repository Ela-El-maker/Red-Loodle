'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { saveHomePageContent } from '@/lib/content/repository';
import type { HomePageContentDocument } from '@/lib/content/types';
import { safeRecordAdminEvent } from '@/lib/events/record';

const pillarSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  items: z.array(z.string().min(1)),
});

const homePageContentSchema = z.object({
  heroLabel: z.string().min(1),
  heroDescription: z.string().min(1),
  whatSectionTitle: z.string().min(1),
  whatSectionDescription: z.string().min(1),
  pillars: z.array(pillarSchema).min(1),
  quoteText: z.string().min(1),
});

function revalidateHomePaths() {
  revalidatePath('/home');
  revalidatePath('/admin/home');
}

export async function saveHomePageContentAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const parsed = homePageContentSchema.parse(input);

    const saved = await saveHomePageContent(parsed, session.user.id);
    await safeRecordAdminEvent({
      activity: {
        type: 'Settings',
        actionLabel: 'HOME CONTENT UPDATED',
        targetType: 'home_page',
        targetId: 'default',
        targetTitle: 'Home Page Content',
        detail: `Saved ${saved.pillars.length} home content pillar(s).`,
        actorId: session.user.id,
        actorLabel,
        after: saved,
      },
      notification: {
        type: 'Settings',
        title: 'Home page content updated',
        description: `Saved ${saved.pillars.length} content pillar(s).`,
        relatedTargetType: 'home_page',
        relatedTargetId: 'default',
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidateHomePaths();
    return { ok: true as const, data: saved };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to save home content.',
    };
  }
}

export type SaveHomePageContentResult =
  | { ok: true; data: HomePageContentDocument }
  | { ok: false; error: string };
