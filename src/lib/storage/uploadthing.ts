import { UTApi, UTFile } from 'uploadthing/server';
import { Buffer } from 'buffer';
import { createHash } from 'crypto';

const VALID_UPLOADTHING_REGIONS = new Set([
  'bom1',
  'icn1',
  'syd1',
  'can1',
  'fra1',
  'zrh1',
  'dub1',
  'cle1',
  'sfo1',
  'sea1',
]);

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getUploadThingConfig() {
  const host = process.env.UPLOADTHING_CDN_HOST?.trim() || 'ufs.sh';
  const appIdLocation =
    process.env.UPLOADTHING_APP_ID_LOCATION?.trim().toLowerCase() === 'path'
      ? 'path'
      : 'subdomain';
  const rawToken = requireEnv('UPLOADTHING_TOKEN').trim();
  const appId = requireEnv('UPLOADTHING_APP_ID').trim();

  // UploadThing v7 uses a base64 token. If a legacy API key is supplied,
  // allow compatibility via UPLOADTHING_REGION.
  const token = rawToken.startsWith('sk_')
    ? createTokenFromLegacyApiKey(rawToken, appId)
    : rawToken;

  return {
    token,
    appId,
    host,
    appIdLocation,
  };
}

function createTokenFromLegacyApiKey(apiKey: string, appId: string) {
  const region = process.env.UPLOADTHING_REGION?.trim().toLowerCase();
  if (!region || !VALID_UPLOADTHING_REGIONS.has(region)) {
    throw new Error(
      'UPLOADTHING_TOKEN is a legacy sk_* API key. Set UPLOADTHING_REGION (for example: sea1), or replace UPLOADTHING_TOKEN with the modern UploadThing token from the dashboard.'
    );
  }

  return Buffer.from(
    JSON.stringify({
      apiKey,
      appId,
      regions: [region],
    }),
    'utf8'
  ).toString('base64');
}

const CUSTOM_ID_PREFIX = 'k1_';

function toCustomId(key: string) {
  const digest = createHash('sha256').update(key).digest('base64url');
  return `${CUSTOM_ID_PREFIX}${digest}`;
}

function toLegacyCustomId(key: string) {
  return Buffer.from(key, 'utf8').toString('base64url');
}

function getClient() {
  const cfg = getUploadThingConfig();
  return new UTApi({
    token: cfg.token,
    defaultKeyType: 'customId',
  });
}

export function toPublicUrl(key: string) {
  const cfg = getUploadThingConfig();
  const customId = encodeURIComponent(toCustomId(key));

  if (cfg.appIdLocation === 'path') {
    return `https://${cfg.host}/a/${cfg.appId}/${customId}`;
  }

  return `https://${cfg.appId}.${cfg.host}/f/${customId}`;
}

export async function createUploadThingUploadUrl(params: {
  key: string;
  contentType: string;
}) {
  return {
    uploadUrl: `/api/uploads/uploadthing?key=${encodeURIComponent(
      params.key
    )}&contentType=${encodeURIComponent(params.contentType)}`,
    publicUrl: toPublicUrl(params.key),
  };
}

export async function putObjectByKey(params: {
  key: string;
  contentType: string;
  body: Uint8Array;
}) {
  const utapi = getClient();
  const fileName = params.key.split('/').pop() || 'upload.bin';
  const customId = toCustomId(params.key);
  const bodyBuffer = Buffer.from(params.body);
  const file = new UTFile([bodyBuffer], fileName, {
    type: params.contentType,
    customId,
  });

  const result = await utapi.uploadFiles(file);
  if (!result.data) {
    const code = result.error?.code ? ` (${result.error.code})` : '';
    throw new Error(result.error?.message || `UploadThing upload failed${code}.`);
  }

  return {
    key: params.key,
    fileKey: result.data.key,
    customId: result.data.customId,
    ufsUrl: result.data.ufsUrl,
    publicUrl: toPublicUrl(params.key),
  };
}

export async function deleteObjectByKey(key: string) {
  const utapi = getClient();
  const customId = toCustomId(key);
  try {
    await utapi.deleteFiles(customId, { keyType: 'customId' });
  } catch {
    // Backward compatibility for files uploaded before customId hashing.
    const legacyCustomId = toLegacyCustomId(key);
    await utapi.deleteFiles(legacyCustomId, { keyType: 'customId' });
  }
}

export function toStorageKeyFromCustomId(customId: string) {
  if (customId.startsWith(CUSTOM_ID_PREFIX)) {
    throw new Error('Hashed UploadThing custom IDs cannot be reversed.');
  }
  return Buffer.from(customId, 'base64url').toString('utf8');
}
