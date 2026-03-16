import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ReflectionEditorForm } from '@/app/admin/reflections/components/ReflectionEditorForm';
import { getAdminReflectionById } from '@/lib/reflections/repository';

export const dynamic = 'force-dynamic';

export default async function EditReflectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reflection = await getAdminReflectionById(id);

  if (!reflection) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <Link
        href="/admin/reflections"
        className="inline-flex font-mono text-[10px] tracking-[0.15em] uppercase text-indigo-bright hover:text-raw-white transition-colors"
      >
        Back to Reflections
      </Link>
      <ReflectionEditorForm mode="edit" initial={reflection} />
    </div>
  );
}
