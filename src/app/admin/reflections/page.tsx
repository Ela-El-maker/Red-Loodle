import Link from 'next/link';

import { ReflectionListActions } from '@/app/admin/reflections/components/ReflectionListActions';
import { getAdminReflectionList } from '@/lib/reflections/repository';
import type {
  ReflectionTagType,
  ReflectionVisibility,
} from '@/lib/reflections/types';

export const dynamic = 'force-dynamic';

const TAG_OPTIONS: ReflectionTagType[] = ['project', 'category', 'topic'];
const VISIBILITY_OPTIONS: ReflectionVisibility[] = ['Public', 'Private'];

const TAG_COLORS: Record<ReflectionTagType, string> = {
  project: 'text-indigo-bright bg-indigo/10 border-indigo/30',
  category: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  topic: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
};

const VISIBILITY_COLORS: Record<ReflectionVisibility, string> = {
  Public: 'text-emerald-400',
  Private: 'text-zinc-lighter',
};

type SearchParam = string | string[] | undefined;

function pickSingle(value: SearchParam): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parseTagType(value: string | undefined): ReflectionTagType | undefined {
  if (!value) return undefined;
  return TAG_OPTIONS.includes(value as ReflectionTagType)
    ? (value as ReflectionTagType)
    : undefined;
}

function parseVisibility(
  value: string | undefined
): ReflectionVisibility | undefined {
  if (!value) return undefined;
  return VISIBILITY_OPTIONS.includes(value as ReflectionVisibility)
    ? (value as ReflectionVisibility)
    : undefined;
}

function toQueryString(input: {
  q?: string;
  tagType?: ReflectionTagType;
  visibility?: ReflectionVisibility;
}): string {
  const query = new URLSearchParams();
  if (input.q) query.set('q', input.q);
  if (input.tagType) query.set('tagType', input.tagType);
  if (input.visibility) query.set('visibility', input.visibility);

  const value = query.toString();
  return value ? `/admin/reflections?${value}` : '/admin/reflections';
}

function filterChipClass(active: boolean): string {
  return active
    ? 'inline-flex items-center px-4 py-2 border border-indigo/35 bg-indigo/15 text-indigo-bright rounded-brutal font-mono text-[11px] tracking-[0.22em] uppercase transition-colors'
    : 'inline-flex items-center px-4 py-2 border border-zinc-light/20 text-zinc-lighter hover:text-raw-white hover:border-indigo/25 rounded-brutal font-mono text-[11px] tracking-[0.22em] uppercase transition-colors';
}

export default async function AdminReflectionsPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, SearchParam>>;
}) {
  const params = (searchParams ? await searchParams : {}) ?? {};
  const q = pickSingle(params.q)?.trim() ?? '';
  const tagType = parseTagType(pickSingle(params.tagType));
  const visibility = parseVisibility(pickSingle(params.visibility));

  const reflections = await getAdminReflectionList({
    search: q || undefined,
    tagType,
    visibility,
  });

  const hasFilters = Boolean(q || tagType || visibility);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
            JOURNAL
          </div>
          <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
            Reflections
          </h1>
        </div>
        <Link
          href="/admin/reflections/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo hover:bg-indigo-bright text-white font-mono text-[11px] tracking-[0.15em] uppercase rounded-brutal transition-colors"
        >
          <span>+</span> New Reflection
        </Link>
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal p-6 space-y-6">
        <form method="get">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search title, body, or tag"
            className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors"
          />
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">
              Tag Type
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={toQueryString({
                  q: q || undefined,
                  visibility,
                })}
                className={filterChipClass(!tagType)}
              >
                All
              </Link>
              {TAG_OPTIONS.map((option) => (
                <Link
                  key={option}
                  href={toQueryString({
                    q: q || undefined,
                    tagType: option,
                    visibility,
                  })}
                  className={filterChipClass(tagType === option)}
                >
                  {option}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">
              Visibility
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={toQueryString({
                  q: q || undefined,
                  tagType,
                })}
                className={filterChipClass(!visibility)}
              >
                All
              </Link>
              {VISIBILITY_OPTIONS.map((option) => (
                <Link
                  key={option}
                  href={toQueryString({
                    q: q || undefined,
                    tagType,
                    visibility: option,
                  })}
                  className={filterChipClass(visibility === option)}
                >
                  {option}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal overflow-hidden">
        <div className="hidden md:grid md:grid-cols-[110px_1fr_120px_110px_220px] gap-3 px-4 py-3 border-b border-indigo/10 bg-[#0A0A0A]">
          {['Date', 'Title', 'Tag', 'Visibility', 'Actions'].map((col) => (
            <div
              key={col}
              className="font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter"
            >
              {col}
            </div>
          ))}
        </div>

        {reflections.length === 0 ? (
          <div className="px-4 py-16 md:py-24">
            <div className="mx-auto max-w-xl text-center">
              <div className="font-mono text-[14px] tracking-[0.25em] uppercase text-zinc-lighter/60">
                {hasFilters
                  ? 'No reflections match filters'
                  : 'No reflections yet'}
              </div>
              <p className="mt-4 font-mono text-[12px] text-muted">
                {hasFilters
                  ? 'Try adjusting your filters or search query.'
                  : 'Create your first reflection to start the log.'}
              </p>
              {hasFilters ? (
                <div className="mt-8">
                  <Link
                    href="/admin/reflections"
                    className="inline-flex items-center gap-2 px-5 py-3 border border-indigo/35 bg-indigo/12 text-indigo-bright rounded-brutal font-mono text-[11px] tracking-[0.2em] uppercase hover:bg-indigo/20 transition-colors"
                  >
                    Reset Filters
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          reflections.map((reflection) => (
            <div
              key={reflection.id}
              className="grid grid-cols-1 md:grid-cols-[110px_minmax(0,1fr)_120px_110px_220px] gap-3 px-4 py-3.5 items-center border-b border-indigo/5"
            >
              <div className="font-mono text-[10px] text-zinc-lighter">
                {reflection.date}
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[11px] font-bold text-raw-white truncate">
                  {reflection.title}
                </div>
                <div className="mt-1 font-mono text-[10px] text-muted truncate">
                  {reflection.body}
                </div>
              </div>
              <div>
                <span
                  className={`font-mono text-[9px] tracking-[0.1em] uppercase px-2 py-1 border rounded-brutal ${
                    TAG_COLORS[reflection.tagType]
                  }`}
                >
                  {reflection.tag}
                </span>
              </div>
              <div
                className={`font-mono text-[10px] ${
                  VISIBILITY_COLORS[reflection.visibility]
                }`}
              >
                {reflection.visibility}
              </div>
              <ReflectionListActions
                reflectionId={reflection.id}
                title={reflection.title}
                visibility={reflection.visibility}
              />
            </div>
          ))
        )}
      </div>

      <div className="font-mono text-[10px] tracking-[0.15em] text-zinc-lighter">
        Showing {reflections.length} reflection
        {reflections.length === 1 ? '' : 's'}
      </div>
    </div>
  );
}
