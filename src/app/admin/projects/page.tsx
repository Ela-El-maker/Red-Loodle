import Link from 'next/link';

import { ProjectListActions } from '@/app/admin/projects/components/ProjectListActions';
import { getAdminProjectListPage } from '@/lib/projects/repository';
import type {
  ProjectCategory,
  ProjectStatus,
  VisibilityRule,
} from '@/lib/projects/types';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 10;
const STATUS_OPTIONS: ProjectStatus[] = [
  'Idea',
  'Planning',
  'Active',
  'Completed',
  'Paused',
  'Archived',
];
const CATEGORY_OPTIONS: ProjectCategory[] = [
  'Design',
  'Code',
  'Writing',
  'Research',
  'Experiment',
];
const VISIBILITY_OPTIONS: VisibilityRule[] = ['Public', 'Draft', 'Private'];

const STATUS_COLORS: Record<string, string> = {
  Active: 'text-indigo-bright bg-indigo/10 border-indigo/30',
  Planning: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
  Idea: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  Paused: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Completed: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Archived: 'text-zinc-lighter bg-zinc/40 border-zinc-light/30',
};

const VISIBILITY_COLORS: Record<string, string> = {
  Public: 'text-emerald-400',
  Draft: 'text-amber-400',
  Private: 'text-zinc-lighter',
};

const TABLE_GRID_COMPACT =
  'md:grid-cols-[28px_minmax(140px,1fr)_100px_88px_88px_170px]';
const TABLE_GRID_FULL =
  'xl:grid-cols-[28px_minmax(170px,1.15fr)_110px_100px_minmax(140px,1fr)_88px_88px_190px]';

type SearchParam = string | string[] | undefined;

function pickSingle(value: SearchParam): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parseEnum<T extends string>(
  value: string | undefined,
  options: readonly T[]
): T | undefined {
  if (!value) return undefined;
  return options.includes(value as T) ? (value as T) : undefined;
}

function parsePage(value: string | undefined): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 1;
  return Math.max(1, Math.floor(parsed));
}

function toQueryString(input: {
  q?: string;
  status?: ProjectStatus;
  category?: ProjectCategory;
  visibility?: VisibilityRule;
  page?: number;
}): string {
  const query = new URLSearchParams();
  if (input.q) query.set('q', input.q);
  if (input.status) query.set('status', input.status);
  if (input.category) query.set('category', input.category);
  if (input.visibility) query.set('visibility', input.visibility);
  if (input.page && input.page > 1) query.set('page', String(input.page));

  const value = query.toString();
  return value ? `/admin/projects?${value}` : '/admin/projects';
}

function filterChipClass(active: boolean): string {
  return active
    ? 'inline-flex items-center px-4 py-2 border border-indigo/35 bg-indigo/15 text-indigo-bright rounded-brutal font-mono text-[11px] tracking-[0.22em] uppercase transition-colors'
    : 'inline-flex items-center px-4 py-2 border border-zinc-light/20 text-zinc-lighter hover:text-raw-white hover:border-indigo/25 rounded-brutal font-mono text-[11px] tracking-[0.22em] uppercase transition-colors';
}

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, SearchParam>>;
}) {
  const params = (searchParams ? await searchParams : {}) ?? {};

  const q = pickSingle(params.q)?.trim() ?? '';
  const status = parseEnum(pickSingle(params.status), STATUS_OPTIONS);
  const category = parseEnum(pickSingle(params.category), CATEGORY_OPTIONS);
  const visibility = parseEnum(
    pickSingle(params.visibility),
    VISIBILITY_OPTIONS
  );
  const requestedPage = parsePage(pickSingle(params.page));

  const pageData = await getAdminProjectListPage(
    {
      search: q || undefined,
      status,
      category,
      visibility,
    },
    requestedPage,
    PAGE_SIZE
  );
  const allProjectsData = await getAdminProjectListPage(undefined, 1, 1);

  const projects = pageData.projects;
  const hasActiveFilters = Boolean(q || status || category || visibility);
  const start = pageData.total === 0 ? 0 : (pageData.page - 1) * PAGE_SIZE + 1;
  const end = Math.min(pageData.page * PAGE_SIZE, pageData.total);

  const prevHref = toQueryString({
    q: q || undefined,
    status,
    category,
    visibility,
    page: pageData.page - 1,
  });
  const nextHref = toQueryString({
    q: q || undefined,
    status,
    category,
    visibility,
    page: pageData.page + 1,
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
            MANAGE
          </div>
          <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
            Projects
          </h1>
        </div>
        <Link
          href="/admin/projects/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo hover:bg-indigo-bright text-white font-mono text-[11px] tracking-[0.15em] uppercase rounded-brutal transition-colors"
        >
          <span>+</span> New Project
        </Link>
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal p-6 space-y-6">
        <div className="space-y-3">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">
            Status
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={toQueryString({
                q: q || undefined,
                category,
                visibility,
              })}
              className={filterChipClass(!status)}
            >
              All
            </Link>
            {STATUS_OPTIONS.map((option) => (
              <Link
                key={option}
                href={toQueryString({
                  q: q || undefined,
                  status: option,
                  category,
                  visibility,
                })}
                className={filterChipClass(status === option)}
              >
                {option}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">
              Category
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={toQueryString({
                  q: q || undefined,
                  status,
                  visibility,
                })}
                className={filterChipClass(!category)}
              >
                All
              </Link>
              {CATEGORY_OPTIONS.map((option) => (
                <Link
                  key={option}
                  href={toQueryString({
                    q: q || undefined,
                    status,
                    category: option,
                    visibility,
                  })}
                  className={filterChipClass(category === option)}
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
                  status,
                  category,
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
                    status,
                    category,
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
        <div
          className={`hidden md:grid ${TABLE_GRID_COMPACT} ${TABLE_GRID_FULL} gap-3 px-4 py-3 border-b border-indigo/10 bg-[#0A0A0A]`}
        >
          <div className="flex items-center">
            <input
              type="checkbox"
              aria-label="Select all projects"
              className="h-3.5 w-3.5 rounded border border-zinc-light/50 bg-[#0A0A0A] accent-indigo"
            />
          </div>
          <div className="font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter">
            Title
          </div>
          <div className="font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter">
            Status
          </div>
          <div className="hidden xl:block font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter">
            Category
          </div>
          <div className="hidden xl:block font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter">
            Tools
          </div>
          <div className="font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter">
            Date
          </div>
          <div className="font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter">
            Visibility
          </div>
          <div className="font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter">
            Actions
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="px-4 py-16 md:py-24">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto mb-8 h-24 w-44 rounded-brutal border border-zinc-light/20 bg-[#14151c]" />
              <div className="font-mono text-[14px] tracking-[0.25em] uppercase text-zinc-lighter/60">
                {hasActiveFilters
                  ? 'No projects match filters'
                  : 'No projects yet'}
              </div>
              <p className="mt-4 font-mono text-[12px] text-muted">
                {hasActiveFilters
                  ? 'Try adjusting your status, category, or visibility filters.'
                  : 'Create your first project to populate this table.'}
              </p>
              {hasActiveFilters ? (
                <div className="mt-8">
                  <Link
                    href="/admin/projects"
                    className="inline-flex items-center gap-2 px-5 py-3 border border-indigo/35 bg-indigo/12 text-indigo-bright rounded-brutal font-mono text-[11px] tracking-[0.2em] uppercase hover:bg-indigo/20 transition-colors"
                  >
                    Reset Filters
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className={`grid grid-cols-1 ${TABLE_GRID_COMPACT} ${TABLE_GRID_FULL} gap-3 px-4 py-3.5 items-center border-b border-indigo/5`}
            >
              <div className="hidden md:flex items-center">
                <input
                  type="checkbox"
                  aria-label={`Select ${project.title}`}
                  className="h-3.5 w-3.5 rounded border border-zinc-light/50 bg-[#0A0A0A] accent-indigo"
                />
              </div>
              <div className="min-w-0 max-w-[22rem]">
                <div className="font-mono text-[11px] font-bold text-raw-white uppercase truncate">
                  {project.title}
                </div>
                <div className="mt-1 font-mono text-[10px] text-muted truncate">
                  {project.summary}
                </div>
              </div>
              <div>
                <span
                  className={`font-mono text-[9px] tracking-[0.1em] uppercase px-2 py-1 border rounded-brutal ${
                    STATUS_COLORS[project.status]
                  }`}
                >
                  {project.status}
                </span>
              </div>
              <div className="hidden xl:block font-mono text-[10px] text-zinc-lighter truncate">
                {project.category}
              </div>
              <div className="hidden xl:block font-mono text-[10px] text-muted truncate">
                {project.tools.length <= 2
                  ? project.tools.join(', ')
                  : `${project.tools.slice(0, 2).join(', ')} +${
                      project.tools.length - 2
                    }`}
              </div>
              <div className="font-mono text-[10px] text-zinc-lighter">
                {project.dateStarted || '-'}
              </div>
              <div
                className={`font-mono text-[10px] ${
                  VISIBILITY_COLORS[project.visibility]
                }`}
              >
                {project.visibility}
              </div>
              <div className="min-w-0">
                <ProjectListActions
                  projectId={project.id}
                  slug={project.slug}
                  title={project.title}
                  visibility={project.visibility}
                />
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="font-mono text-[10px] tracking-[0.15em] text-zinc-lighter">
          {hasActiveFilters
            ? `Showing ${pageData.total} of ${allProjectsData.total} projects`
            : `Showing ${start}-${end} of ${pageData.total} projects`}
        </div>
        <div className="flex items-center gap-2">
          {pageData.page > 1 ? (
            <Link
              href={prevHref}
              className="px-3 py-1.5 border border-zinc-light/40 rounded-brutal font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-lighter hover:text-raw-white hover:border-indigo/30 transition-colors"
            >
              Prev
            </Link>
          ) : (
            <span className="px-3 py-1.5 border border-zinc-light/20 rounded-brutal font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-lighter/50 cursor-not-allowed">
              Prev
            </span>
          )}
          <span className="font-mono text-[10px] tracking-[0.12em] text-zinc-lighter">
            Page {pageData.page} / {pageData.totalPages}
          </span>
          {pageData.page < pageData.totalPages ? (
            <Link
              href={nextHref}
              className="px-3 py-1.5 border border-zinc-light/40 rounded-brutal font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-lighter hover:text-raw-white hover:border-indigo/30 transition-colors"
            >
              Next
            </Link>
          ) : (
            <span className="px-3 py-1.5 border border-zinc-light/20 rounded-brutal font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-lighter/50 cursor-not-allowed">
              Next
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
