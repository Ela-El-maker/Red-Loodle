'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { cleanupOrphanMediaAssetsAction } from '@/app/admin/media/actions';

export function MediaCleanupActions() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'error' | 'success'>(
    'success'
  );

  function handleCleanup() {
    const confirmed = window.confirm(
      'Delete unreferenced orphan assets from storage and media records?'
    );
    if (!confirmed) return;

    setFeedback(null);
    startTransition(async () => {
      const result = await cleanupOrphanMediaAssetsAction();
      if (!result.ok) {
        setFeedbackType('error');
        setFeedback(result.error || 'Failed to cleanup orphan assets.');
        return;
      }

      setFeedbackType('success');
      setFeedback(
        `Cleanup complete. Scanned ${result.data.scanned}, deleted ${result.data.deleted}, failed ${result.data.failed.length}.`
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleCleanup}
        disabled={isPending}
        className="px-4 py-2 border border-amber-500/35 rounded-brutal font-mono text-[10px] uppercase tracking-[0.15em] text-amber-400 hover:bg-amber-500/10 disabled:opacity-50"
      >
        {isPending ? 'Cleaning...' : 'Cleanup Orphans'}
      </button>
      {feedback ? (
        <p
          className={`font-mono text-[10px] ${
            feedbackType === 'error' ? 'text-red-400' : 'text-emerald-400'
          }`}
        >
          {feedback}
        </p>
      ) : null}
    </div>
  );
}
