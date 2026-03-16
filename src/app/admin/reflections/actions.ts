'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { safeRecordAdminEvent } from '@/lib/events/record';
import {
  createReflection,
  deleteReflection,
  getAdminReflectionById,
  setReflectionVisibility,
  updateReflection,
} from '@/lib/reflections/repository';
import type {
  ReflectionTagType,
  ReflectionVisibility,
} from '@/lib/reflections/types';

const baseReflectionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use date format YYYY-MM-DD.'),
  title: z.string().min(2),
  body: z.string().min(2),
  tag: z.string().min(1),
  tagType: z.enum(['project', 'category', 'topic']) as z.ZodType<ReflectionTagType>,
  tagHref: z.string().url().optional().or(z.literal('')),
  visibility: z.enum(['Public', 'Private']) as z.ZodType<ReflectionVisibility>,
});

const updateReflectionSchema = baseReflectionSchema.extend({
  reflectionId: z.string().min(1),
});

function revalidateReflectionPaths(reflectionId?: string) {
  revalidatePath('/reflections');
  revalidatePath('/admin/reflections');
  revalidatePath('/admin');
  if (reflectionId) {
    revalidatePath(`/admin/reflections/${reflectionId}/edit`);
  }
}

export async function createReflectionAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const parsed = baseReflectionSchema.parse(input);

    const reflection = await createReflection(
      {
        ...parsed,
        tagHref: parsed.tagHref || undefined,
      },
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Reflection',
        actionLabel: 'REFLECTION CREATED',
        targetType: 'reflection',
        targetId: reflection.id,
        targetTitle: reflection.title,
        detail: `Created with visibility ${reflection.visibility}.`,
        actorId: session.user.id,
        actorLabel,
        after: reflection,
      },
      notification: {
        type: 'Reflection',
        title: `Reflection created: ${reflection.title}`,
        description: `Visibility: ${reflection.visibility}`,
        relatedTargetType: 'reflection',
        relatedTargetId: reflection.id,
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidateReflectionPaths(reflection.id);
    return { ok: true as const, data: reflection };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error ? error.message : 'Failed to create reflection.',
    };
  }
}

export async function updateReflectionAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const parsed = updateReflectionSchema.parse(input);
    const before = await getAdminReflectionById(parsed.reflectionId);

    const reflection = await updateReflection(
      parsed.reflectionId,
      {
        date: parsed.date,
        title: parsed.title,
        body: parsed.body,
        tag: parsed.tag,
        tagType: parsed.tagType,
        tagHref: parsed.tagHref || undefined,
        visibility: parsed.visibility,
      },
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Reflection',
        actionLabel: 'REFLECTION UPDATED',
        targetType: 'reflection',
        targetId: reflection.id,
        targetTitle: reflection.title,
        detail: `Updated reflection (${reflection.visibility}).`,
        actorId: session.user.id,
        actorLabel,
        before,
        after: reflection,
      },
      notification: {
        type: 'Reflection',
        title: `Reflection updated: ${reflection.title}`,
        description: `Visibility: ${reflection.visibility}`,
        relatedTargetType: 'reflection',
        relatedTargetId: reflection.id,
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidateReflectionPaths(reflection.id);
    return { ok: true as const, data: reflection };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error ? error.message : 'Failed to update reflection.',
    };
  }
}

export async function setReflectionVisibilityAction(
  reflectionId: string,
  visibility: ReflectionVisibility
) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const before = await getAdminReflectionById(reflectionId);
    const reflection = await setReflectionVisibility(
      reflectionId,
      visibility,
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Reflection',
        actionLabel: 'REFLECTION VISIBILITY UPDATED',
        targetType: 'reflection',
        targetId: reflection.id,
        targetTitle: reflection.title,
        detail: `Visibility set to ${reflection.visibility}.`,
        actorId: session.user.id,
        actorLabel,
        before,
        after: reflection,
      },
      notification: {
        type: 'Reflection',
        title: `Reflection visibility updated: ${reflection.title}`,
        description: `Now ${reflection.visibility}`,
        relatedTargetType: 'reflection',
        relatedTargetId: reflection.id,
        actorId: session.user.id,
        actorLabel,
      },
    });
    revalidateReflectionPaths(reflection.id);
    return { ok: true as const, data: reflection };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update reflection visibility.',
    };
  }
}

export async function deleteReflectionAction(reflectionId: string) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const before = await getAdminReflectionById(reflectionId);
    const deleted = await deleteReflection(reflectionId);
    await safeRecordAdminEvent({
      activity: {
        type: 'Reflection',
        actionLabel: 'REFLECTION DELETED',
        targetType: 'reflection',
        targetId: deleted.id,
        targetTitle: before?.title ?? deleted.id,
        detail: 'Reflection permanently removed.',
        actorId: session.user.id,
        actorLabel,
        before,
      },
      notification: {
        type: 'Reflection',
        title: `Reflection deleted: ${before?.title ?? deleted.id}`,
        description: 'Reflection removed from admin and public surfaces.',
        relatedTargetType: 'reflection',
        relatedTargetId: deleted.id,
        actorId: session.user.id,
        actorLabel,
      },
    });
    revalidateReflectionPaths(deleted.id);
    return { ok: true as const, data: deleted };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error ? error.message : 'Failed to delete reflection.',
    };
  }
}
