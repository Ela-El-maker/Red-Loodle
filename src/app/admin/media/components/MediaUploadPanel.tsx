'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { uploadMediaAssetAction } from '@/app/admin/media/actions';
import type { ProjectLookup } from '@/lib/projects/types';

interface Props {
  projects: ProjectLookup[];
  initialProjectId?: string;
}

export function MediaUploadPanel({ projects, initialProjectId }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [projectId, setProjectId] = useState(
    initialProjectId && projects.some((p) => p.id === initialProjectId)
      ? initialProjectId
      : projects[0]?.id ?? ''
  );
  const [kind, setKind] = useState('project-media');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'error' | 'success'>(
    'success'
  );

  async function uploadFiles(files: File[]) {
    if (!projectId) {
      setFeedbackType('error');
      setFeedback('Select a project before uploading.');
      return;
    }

    if (files.length === 0) return;

    setIsUploading(true);
    setFeedback(null);

    let successCount = 0;
    try {
      for (const file of files) {
        const contentType = file.type || 'application/octet-stream';

        const presignRes = await fetch('/api/uploads/presign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId,
            filename: file.name,
            contentType,
            kind,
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
          throw new Error(presignJson.error || 'Failed to presign upload.');
        }

        const putRes = await fetch(presignJson.uploadUrl, {
          method: 'PUT',
          headers: presignJson.headers ?? { 'Content-Type': contentType },
          body: file,
        });

        if (!putRes.ok) {
          const putJson = (await putRes.json().catch(() => null)) as
            | { error?: string }
            | null;
          throw new Error(
            putJson?.error || `Failed to upload "${file.name}" to storage.`
          );
        }

        const putJson = (await putRes.json().catch(() => ({}))) as {
          key?: string;
          publicUrl?: string;
          error?: string;
        };
        const uploadedKey = putJson.key ?? presignJson.key;
        const uploadedPublicUrl = putJson.publicUrl ?? presignJson.publicUrl;
        if (!uploadedKey || !uploadedPublicUrl) {
          throw new Error(putJson.error || 'Storage upload did not return file metadata.');
        }

        const saved = await uploadMediaAssetAction({
          projectId,
          key: uploadedKey,
          publicUrl: uploadedPublicUrl,
          mimeType: contentType,
          sizeBytes: file.size,
          kind,
        });

        if (!saved.ok) {
          throw new Error(saved.error || 'Failed to save media metadata.');
        }

        successCount += 1;
      }

      setFeedbackType('success');
      setFeedback(`Uploaded ${successCount} file${successCount === 1 ? '' : 's'}.`);
      router.refresh();
    } catch (error) {
      setFeedbackType('error');
      setFeedback(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  return (
    <div className="bg-zinc border border-indigo/10 rounded-brutal p-5 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-lighter">
            Project
          </label>
          <select
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-lighter">
            Kind
          </label>
          <input
            value={kind}
            onChange={(event) => setKind(event.target.value)}
            placeholder="project-media"
            className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors"
          />
        </div>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!isUploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (isUploading) return;
          void uploadFiles(Array.from(event.dataTransfer.files));
        }}
        className={`border-2 border-dashed rounded-brutal p-8 sm:p-10 text-center transition-all duration-200 ${
          isDragging
            ? 'border-indigo bg-indigo/10'
            : 'border-zinc-light/40 hover:border-indigo/40 hover:bg-indigo/5'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(event) =>
            void uploadFiles(Array.from(event.target.files ?? []))
          }
        />
        <div className="font-mono text-3xl text-zinc-lighter mb-3">[]</div>
        <div className="font-mono text-[12px] text-raw-white mb-1">
          Click to upload or drag files here
        </div>
        <div className="font-mono text-[10px] tracking-[0.15em] uppercase text-zinc-lighter">
          PNG, JPG, GIF, SVG, WEBP, MP4
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading || projects.length === 0}
          className="mt-4 px-5 py-2.5 bg-indigo/10 border border-indigo/25 text-indigo-bright font-mono text-[11px] tracking-[0.15em] uppercase rounded-brutal hover:bg-indigo/20 transition-colors disabled:opacity-50"
        >
          {isUploading ? 'Uploading...' : 'Upload Files'}
        </button>
      </div>

      {feedback ? (
        <div
          className={`rounded-brutal border px-4 py-2.5 font-mono text-[11px] ${
            feedbackType === 'error'
              ? 'border-red-500/40 text-red-400 bg-red-500/10'
              : 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10'
          }`}
        >
          {feedback}
        </div>
      ) : null}
    </div>
  );
}
