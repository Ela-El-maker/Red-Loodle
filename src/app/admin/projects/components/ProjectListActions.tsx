'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import {
  deleteProjectAction,
  setProjectVisibilityAction,
} from '@/app/admin/projects/actions';
import type { VisibilityRule } from '@/lib/projects/types';

interface Props {
  projectId: string;
  slug: string;
  title: string;
  visibility: VisibilityRule;
}

export function ProjectListActions({
  projectId,
  slug,
  title,
  visibility,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const nextVisibility: VisibilityRule =
    visibility === 'Public' ? 'Draft' : 'Public';
  const visibilityLabel = visibility === 'Public' ? 'Unpublish' : 'Publish';

  function handleVisibilityToggle() {
    setError(null);
    startTransition(async () => {
      const result = await setProjectVisibilityAction(
        projectId,
        nextVisibility,
        slug
      );
      if (!result.ok) {
        setError(result.error || 'Failed to update visibility.');
        return;
      }
      router.refresh();
    });
  }

  function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${title}" permanently? This cannot be undone.`
    );
    if (!confirmed) return;

    setError(null);
    startTransition(async () => {
      const result = await deleteProjectAction(projectId, slug);
      if (!result.ok) {
        setError(result.error || 'Failed to delete project.');
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2 whitespace-nowrap">
        <Link
          href={`/admin/projects/${slug}/edit`}
          className="font-mono text-[10px] tracking-[0.1em] uppercase text-indigo-bright hover:text-raw-white transition-colors"
        >
          Edit
        </Link>
        <button
          type="button"
          disabled={isPending}
          onClick={handleVisibilityToggle}
          className="font-mono text-[10px] tracking-[0.1em] uppercase text-cyan-400 hover:text-raw-white transition-colors disabled:opacity-50"
        >
          {visibilityLabel}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={handleDelete}
          className="font-mono text-[10px] tracking-[0.1em] uppercase text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
        >
          Delete
        </button>
      </div>
      {error ? (
        <p className="mt-1 truncate font-mono text-[9px] text-red-400">{error}</p>
      ) : null}
    </div>
  );
}
