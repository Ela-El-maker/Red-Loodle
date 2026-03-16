'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';

import {
  deleteMediaAssetAction,
  replaceMediaAssetMetadataAction,
} from '@/app/admin/media/actions';

interface Props {
  assetId: string;
  filename: string;
  projectId: string;
  keyPath: string;
  kind: string;
}

export function MediaAssetActions({
  assetId,
  filename,
  projectId,
  keyPath,
  kind,
}: Props) {
  const router = useRouter();
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isReplacing, setIsReplacing] = useState(false);

  function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${filename}" from media records? This cannot be undone.`
    );
    if (!confirmed) return;

    setError(null);
    startTransition(async () => {
      const result = await deleteMediaAssetAction(assetId);
      if (!result.ok) {
        setError(result.error || 'Failed to delete asset.');
        return;
      }
      router.refresh();
    });
  }

  function handlePickReplaceFile() {
    replaceInputRef.current?.click();
  }

  async function handleReplaceFile(file: File) {
    setError(null);
    setIsReplacing(true);
    try {
      const contentType = file.type || 'application/octet-stream';

      const presignRes = await fetch('/api/uploads/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          filename: file.name,
          contentType,
          kind,
          key: keyPath,
        }),
      });

      const presignJson = (await presignRes.json()) as {
        error?: string;
        key?: string;
        publicUrl?: string;
        uploadUrl: string;
        headers?: Record<string, string>;
      };

      if (!presignRes.ok || !presignJson.uploadUrl) {
        throw new Error(presignJson.error || 'Failed to presign replacement.');
      }

      const putRes = await fetch(presignJson.uploadUrl, {
        method: 'PUT',
        headers: presignJson.headers ?? { 'Content-Type': contentType },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error(`Failed to replace "${filename}" in storage.`);
      }

      const putJson = (await putRes.json().catch(() => ({}))) as {
        key?: string;
        publicUrl?: string;
      };
      if (putJson.key && putJson.key !== keyPath) {
        throw new Error(
          'Storage provider changed the file key during replace. Use delete + upload instead.'
        );
      }
      if (putJson.publicUrl && presignJson.publicUrl && putJson.publicUrl !== presignJson.publicUrl) {
        throw new Error(
          'Storage provider changed the public URL during replace. Use delete + upload instead.'
        );
      }

      const updated = await replaceMediaAssetMetadataAction({
        assetId,
        mimeType: contentType,
        sizeBytes: file.size,
        kind,
      });

      if (!updated.ok) {
        throw new Error(updated.error || 'Failed to update media metadata.');
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to replace media.');
    } finally {
      setIsReplacing(false);
      if (replaceInputRef.current) {
        replaceInputRef.current.value = '';
      }
    }
  }

  return (
    <div className="space-y-1">
      <input
        ref={replaceInputRef}
        type="file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          void handleReplaceFile(file);
        }}
      />
      <button
        type="button"
        onClick={handlePickReplaceFile}
        disabled={isPending || isReplacing}
        className="font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 bg-indigo/80 hover:bg-indigo text-white rounded-brutal transition-colors disabled:opacity-50"
      >
        {isReplacing ? 'Replacing...' : 'Replace'}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending || isReplacing}
        className="font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-brutal transition-colors disabled:opacity-50"
      >
        Delete
      </button>
      {error ? (
        <p className="max-w-[12rem] truncate font-mono text-[9px] text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
