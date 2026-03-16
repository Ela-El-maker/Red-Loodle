import { DeleteObjectCommand, S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function normalizeHttpUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

export function getS3StorageConfig() {
  const endpoint = process.env.S3_ENDPOINT
    ? normalizeHttpUrl(process.env.S3_ENDPOINT)
    : undefined;
  const presignEndpoint = process.env.S3_PRESIGN_ENDPOINT
    ? normalizeHttpUrl(process.env.S3_PRESIGN_ENDPOINT)
    : undefined;
  const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL
    ? normalizeHttpUrl(process.env.S3_PUBLIC_BASE_URL)
    : '';

  return {
    endpoint,
    presignEndpoint,
    region: process.env.S3_REGION || 'us-east-1',
    bucket: requireEnv('S3_BUCKET'),
    accessKeyId: requireEnv('S3_ACCESS_KEY_ID'),
    secretAccessKey: requireEnv('S3_SECRET_ACCESS_KEY'),
    publicBaseUrl,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
  };
}

export function getS3Client(endpointOverride?: string) {
  const cfg = getS3StorageConfig();
  return new S3Client({
    region: cfg.region,
    endpoint: endpointOverride ?? cfg.endpoint,
    forcePathStyle: cfg.forcePathStyle,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
}

export function toPublicUrl(key: string) {
  const cfg = getS3StorageConfig();
  if (cfg.publicBaseUrl) {
    return `${cfg.publicBaseUrl.replace(/\/+$/, '')}/${key}`;
  }

  if (cfg.endpoint) {
    const endpoint = cfg.endpoint.replace(/\/+$/, '');
    if (cfg.forcePathStyle) {
      return `${endpoint}/${cfg.bucket}/${key}`;
    }
    const url = new URL(endpoint);
    return `${url.protocol}//${cfg.bucket}.${url.host}/${key}`;
  }

  return `https://${cfg.bucket}.s3.${cfg.region}.amazonaws.com/${key}`;
}

export async function createPresignedUploadUrl(params: {
  key: string;
  contentType: string;
  expiresIn?: number;
}) {
  const cfg = getS3StorageConfig();
  const client = getS3Client(cfg.presignEndpoint ?? cfg.endpoint);
  const command = new PutObjectCommand({
    Bucket: cfg.bucket,
    Key: params.key,
    ContentType: params.contentType,
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: params.expiresIn ?? 900,
  });

  return {
    uploadUrl,
    publicUrl: toPublicUrl(params.key),
  };
}

export async function putObjectByKey(params: {
  key: string;
  contentType: string;
  body: Uint8Array;
}) {
  const cfg = getS3StorageConfig();
  const client = getS3Client();
  const command = new PutObjectCommand({
    Bucket: cfg.bucket,
    Key: params.key,
    ContentType: params.contentType,
    Body: params.body,
  });
  await client.send(command);
  return {
    publicUrl: toPublicUrl(params.key),
  };
}

export async function deleteObjectByKey(key: string) {
  const cfg = getS3StorageConfig();
  const client = getS3Client();
  const command = new DeleteObjectCommand({
    Bucket: cfg.bucket,
    Key: key,
  });
  await client.send(command);
}

