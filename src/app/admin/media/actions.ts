'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { safeRecordAdminEvent } from '@/lib/events/record';
import {
  deleteProjectAsset,
  getOrphanProjectAssets,
  getProjectAssetById,
  removeAssetReferencesFromProjectMedia,
  updateProjectAssetMetadata,
  uploadAssetMetadata,
} from '@/lib/projects/repository';
import { deleteObjectByKey } from '@/lib/storage';

const uploadMetaSchema = z.object({
  projectId: z.string().min(1),
  key: z.string().min(1),
  publicUrl: z
    .string()
    .min(1)
    .refine(
      (value) =>
        value.startsWith('/uploads/') ||
        z.string().url().safeParse(value).success,
      {
        message: 'publicUrl must be an absolute URL or local /uploads path.',
      }
    ),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().nonnegative(),
  kind: z.string().min(1),
});

const replaceMetaSchema = z.object({
  assetId: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().nonnegative(),
  kind: z.string().min(1).optional(),
});

function revalidateMediaPaths(projectSlug?: string) {
  revalidatePath('/admin/media');
  revalidatePath('/admin/projects');
  if (projectSlug) {
    revalidatePath(`/admin/projects/${projectSlug}/edit`);
  }
}

export async function uploadMediaAssetAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const parsed = uploadMetaSchema.parse(input);

    const asset = await uploadAssetMetadata({
      ...parsed,
      actorId: session.user.id,
    });
    await safeRecordAdminEvent({
      activity: {
        type: 'Media',
        actionLabel: 'MEDIA UPLOADED',
        targetType: 'project_asset',
        targetId: asset.id,
        targetTitle: asset.key,
        detail: `Uploaded ${asset.mimeType} (${asset.sizeBytes} bytes).`,
        actorId: session.user.id,
        actorLabel,
        after: asset,
      },
      notification: {
        type: 'Media',
        title: 'Media uploaded',
        description: asset.key,
        relatedTargetType: 'project_asset',
        relatedTargetId: asset.id,
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidateMediaPaths();

    return { ok: true as const, data: asset };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error ? error.message : 'Failed to attach media asset.',
    };
  }
}

export async function deleteMediaAssetAction(assetId: string) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const asset = await getProjectAssetById(assetId);
    if (!asset) {
      throw new Error('Media asset not found.');
    }

    const references = await removeAssetReferencesFromProjectMedia({
      projectId: asset.projectId,
      publicUrl: asset.publicUrl,
      actorId: session.user.id,
    });

    await deleteObjectByKey(asset.key);
    const deleted = await deleteProjectAsset(assetId);
    const detachedBits = [
      references.clearedCover ? 'cover cleared' : null,
      references.removedFromGallery > 0
        ? `removed from gallery (${references.removedFromGallery})`
        : null,
      references.removedFromProcessSteps > 0
        ? `removed from process steps (${references.removedFromProcessSteps})`
        : null,
    ].filter(Boolean);
    const detail =
      detachedBits.length > 0
        ? `Deleted asset and detached references: ${detachedBits.join(', ')}.`
        : 'Deleted asset.';
    await safeRecordAdminEvent({
      activity: {
        type: 'Media',
        actionLabel: 'MEDIA DELETED',
        targetType: 'project_asset',
        targetId: deleted.id,
        targetTitle: asset.key,
        detail,
        actorId: session.user.id,
        actorLabel,
        before: asset,
      },
      notification: {
        type: 'Media',
        title: 'Media deleted',
        description: `${asset.projectTitle}: ${asset.key}`,
        relatedTargetType: 'project_asset',
        relatedTargetId: deleted.id,
        actorId: session.user.id,
        actorLabel,
      },
    });
    revalidateMediaPaths(deleted.projectSlug);
    return { ok: true as const, data: deleted };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error ? error.message : 'Failed to delete media asset.',
    };
  }
}

export async function replaceMediaAssetMetadataAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const parsed = replaceMetaSchema.parse(input);
    const before = await getProjectAssetById(parsed.assetId);
    if (!before) {
      throw new Error('Media asset not found.');
    }

    const updated = await updateProjectAssetMetadata(parsed);
    await safeRecordAdminEvent({
      activity: {
        type: 'Media',
        actionLabel: 'MEDIA REPLACED',
        targetType: 'project_asset',
        targetId: updated.id,
        targetTitle: updated.key,
        detail: `Replaced media binary (${updated.mimeType}, ${updated.sizeBytes} bytes).`,
        actorId: session.user.id,
        actorLabel,
        before,
        after: updated,
      },
      notification: {
        type: 'Media',
        title: 'Media replaced',
        description: `${updated.projectTitle}: ${updated.key}`,
        relatedTargetType: 'project_asset',
        relatedTargetId: updated.id,
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidateMediaPaths(updated.projectSlug);
    return { ok: true as const, data: updated };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to replace media metadata.',
    };
  }
}

export async function cleanupOrphanMediaAssetsAction(limit = 500) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const orphans = await getOrphanProjectAssets(limit);

    let deletedCount = 0;
    const failures: Array<{ id: string; key: string; reason: string }> = [];

    for (const asset of orphans) {
      try {
        await deleteObjectByKey(asset.key);
        await deleteProjectAsset(asset.id);
        deletedCount += 1;
      } catch (error) {
        failures.push({
          id: asset.id,
          key: asset.key,
          reason:
            error instanceof Error ? error.message : 'Failed to delete asset.',
        });
      }
    }

    await safeRecordAdminEvent({
      activity: {
        type: 'Media',
        actionLabel: 'MEDIA ORPHAN CLEANUP',
        targetType: 'project_asset',
        targetTitle: 'Orphan Asset Cleanup',
        detail: `Scanned ${orphans.length}, deleted ${deletedCount}, failed ${failures.length}.`,
        actorId: session.user.id,
        actorLabel,
        after: {
          scanned: orphans.length,
          deleted: deletedCount,
          failed: failures.length,
        },
      },
      notification: {
        type: 'Media',
        title: 'Orphan media cleanup finished',
        description: `Deleted ${deletedCount}/${orphans.length} orphan assets.`,
        relatedTargetType: 'project_asset',
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidateMediaPaths();
    return {
      ok: true as const,
      data: {
        scanned: orphans.length,
        deleted: deletedCount,
        failed: failures,
      },
    };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to cleanup orphan media assets.',
    };
  }
}
