import path from 'path';
import { mkdir, rm, writeFile } from 'fs/promises';

const SAFE_KEY_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9/_\-.]*$/;

export function assertSafeStorageKey(key: string) {
  if (
    !key ||
    key.includes('..') ||
    key.startsWith('/') ||
    !SAFE_KEY_PATTERN.test(key)
  ) {
    throw new Error('Invalid storage key.');
  }
}

function resolveLocalPathForKey(key: string) {
  assertSafeStorageKey(key);
  return path.join(process.cwd(), 'public', 'uploads', ...key.split('/'));
}

export function toLocalPublicUrl(key: string) {
  assertSafeStorageKey(key);
  return `/uploads/${key}`;
}

export async function createLocalUploadUrl(params: { key: string }) {
  assertSafeStorageKey(params.key);
  return {
    uploadUrl: `/api/uploads/local?key=${encodeURIComponent(params.key)}`,
    publicUrl: toLocalPublicUrl(params.key),
  };
}

export async function writeLocalObjectByKey(key: string, bytes: Uint8Array) {
  const destination = resolveLocalPathForKey(key);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
}

export async function deleteLocalObjectByKey(key: string) {
  const target = resolveLocalPathForKey(key);
  await rm(target, { force: true });
}

