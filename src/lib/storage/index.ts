import { createLocalUploadUrl, deleteLocalObjectByKey } from '@/lib/storage/local';
import { getStorageProvider } from '@/lib/storage/provider';
import {
  createPresignedUploadUrl as createS3PresignedUploadUrl,
  deleteObjectByKey as deleteS3ObjectByKey,
  toPublicUrl as toS3PublicUrl,
} from '@/lib/storage/s3';
import {
  createUploadThingUploadUrl,
  deleteObjectByKey as deleteUploadThingObjectByKey,
  toPublicUrl as toUploadThingPublicUrl,
} from '@/lib/storage/uploadthing';

export async function createPresignedUploadUrl(params: {
  key: string;
  contentType: string;
  expiresIn?: number;
}) {
  const provider = getStorageProvider();
  if (provider === 'local') {
    return createLocalUploadUrl({ key: params.key });
  }
  if (provider === 'uploadthing') {
    return createUploadThingUploadUrl(params);
  }

  const uploadMode = process.env.S3_UPLOAD_MODE?.trim().toLowerCase();
  if (uploadMode === 'proxy') {
    return {
      uploadUrl: `/api/uploads/s3?key=${encodeURIComponent(
        params.key
      )}&contentType=${encodeURIComponent(params.contentType)}`,
      publicUrl: toS3PublicUrl(params.key),
    };
  }

  return createS3PresignedUploadUrl(params);
}

export async function deleteObjectByKey(key: string) {
  const provider = getStorageProvider();
  if (provider === 'local') {
    await deleteLocalObjectByKey(key);
    return;
  }
  if (provider === 'uploadthing') {
    await deleteUploadThingObjectByKey(key);
    return;
  }

  await deleteS3ObjectByKey(key);
}

export function toPublicUrl(key: string) {
  const provider = getStorageProvider();
  if (provider === 'local') {
    return `/uploads/${key}`;
  }
  if (provider === 'uploadthing') {
    return toUploadThingPublicUrl(key);
  }

  return toS3PublicUrl(key);
}
