const STORAGE_PROVIDERS = ['s3', 'minio', 'local', 'uploadthing'] as const;

export type StorageProvider = (typeof STORAGE_PROVIDERS)[number];

function hasS3Credentials() {
  return Boolean(
    process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY
  );
}

function hasUploadThingCredentials() {
  return Boolean(
    process.env.UPLOADTHING_TOKEN && process.env.UPLOADTHING_APP_ID
  );
}

export function getStorageProvider(): StorageProvider {
  const raw = process.env.STORAGE_PROVIDER?.trim().toLowerCase();
  if (raw && STORAGE_PROVIDERS.includes(raw as StorageProvider)) {
    return raw as StorageProvider;
  }

  if (hasUploadThingCredentials()) {
    return 'uploadthing';
  }

  return hasS3Credentials() ? 's3' : 'local';
}
