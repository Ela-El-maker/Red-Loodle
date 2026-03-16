import Link from 'next/link';

import { MediaAssetActions } from '@/app/admin/media/components/MediaAssetActions';
import { MediaCleanupActions } from '@/app/admin/media/components/MediaCleanupActions';
import { MediaUploadPanel } from '@/app/admin/media/components/MediaUploadPanel';
import {
  getAdminProjectAssetList,
  getAdminProjectLookup,
} from '@/lib/projects/repository';

export const dynamic = 'force-dynamic';

type SearchParam = string | string[] | undefined;

function pickSingle(value: SearchParam): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '-';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(1)} GB`;
}

function getFilenameFromKey(key: string): string {
  const parts = key.split('/');
  return parts[parts.length - 1] || key;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toISOString().slice(0, 10);
}

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, SearchParam>>;
}) {
  const params = (searchParams ? await searchParams : {}) ?? {};
  const projectId = pickSingle(params.projectId);
  const q = pickSingle(params.q)?.trim() ?? '';

  const [projects, assets] = await Promise.all([
    getAdminProjectLookup(),
    getAdminProjectAssetList({
      projectId: projectId || undefined,
      search: q || undefined,
    }),
  ]);

  const hasFilters = Boolean(projectId || q);
  const selectedProject = projects.find((project) => project.id === projectId);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
            ASSETS
          </div>
          <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
            Media
          </h1>
          <p className="font-mono text-[11px] text-muted mt-1">
            Upload and manage project media from storage-backed assets.
          </p>
        </div>
        <MediaCleanupActions />
      </div>

      <MediaUploadPanel projects={projects} initialProjectId={projectId} />

      <form
        method="get"
        className="bg-zinc border border-indigo/10 rounded-brutal p-4 space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by key, URL, or project title"
            className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors"
          />
          <select
            name="projectId"
            defaultValue={projectId ?? ''}
            className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors"
          >
            <option value="">All projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-4 py-2 border border-indigo/30 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-indigo-bright hover:bg-indigo/10"
          >
            Apply
          </button>
          <Link
            href="/admin/media"
            className="font-mono text-[10px] tracking-[0.15em] uppercase text-zinc-lighter hover:text-raw-white transition-colors"
          >
            Clear
          </Link>
        </div>
      </form>

      {assets.length === 0 ? (
        <div className="bg-zinc border border-indigo/10 rounded-brutal px-6 py-20 text-center space-y-4">
          <div className="font-mono text-[13px] font-bold tracking-[0.15em] uppercase text-raw-white">
            {hasFilters ? 'No media matches filters' : 'No media uploaded yet'}
          </div>
          <p className="font-mono text-[11px] text-muted max-w-xl mx-auto">
            {hasFilters
              ? `No files found for ${
                  selectedProject?.title ?? 'selected filters'
                }. Try adjusting your project or search query.`
              : 'Upload your first media file to start building the asset library.'}
          </p>
          {hasFilters ? (
            <div>
              <Link
                href="/admin/media"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-indigo/35 bg-indigo/12 text-indigo-bright rounded-brutal font-mono text-[11px] tracking-[0.2em] uppercase hover:bg-indigo/20 transition-colors"
              >
                Reset Filters
              </Link>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {assets.map((asset) => {
            const filename = getFilenameFromKey(asset.key);
            const isImage = asset.mimeType.startsWith('image/');

            return (
              <div
                key={asset.id}
                className="bg-zinc border border-indigo/10 rounded-brutal overflow-hidden group hover:border-indigo/30 transition-colors"
              >
                <div className="aspect-video bg-zinc-light/20 relative overflow-hidden">
                  {isImage ? (
                    <img
                      src={asset.publicUrl}
                      alt={filename}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <div className="text-center px-3">
                        <div className="font-mono text-[11px] tracking-[0.15em] uppercase text-zinc-lighter">
                          {asset.mimeType}
                        </div>
                        <div className="font-mono text-[10px] text-zinc-lighter mt-1 truncate">
                          {filename}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <MediaAssetActions
                      assetId={asset.id}
                      filename={filename}
                      projectId={asset.projectId}
                      keyPath={asset.key}
                      kind={asset.kind}
                    />
                  </div>
                </div>

                <div className="px-3 py-2.5">
                  <div className="font-mono text-[10px] text-raw-white truncate">
                    {filename}
                  </div>
                  <div className="flex items-center justify-between mt-1 gap-2">
                    <Link
                      href={`/admin/projects/${asset.projectSlug}/edit`}
                      className="font-mono text-[9px] tracking-[0.1em] uppercase text-indigo-bright truncate hover:text-raw-white transition-colors"
                    >
                      {asset.projectTitle}
                    </Link>
                    <span className="font-mono text-[9px] text-zinc-lighter shrink-0">
                      {formatBytes(asset.sizeBytes)}
                    </span>
                  </div>
                  <div className="font-mono text-[9px] text-zinc-lighter mt-0.5">
                    {formatDate(asset.createdAt)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="font-mono text-[10px] tracking-[0.15em] text-zinc-lighter">
        Showing {assets.length} asset{assets.length === 1 ? '' : 's'}
      </div>
    </div>
  );
}
