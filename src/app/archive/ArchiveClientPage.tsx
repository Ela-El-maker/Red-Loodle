'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

import type {
  ProjectCategory,
  ProjectStatus,
  ProjectSummary,
} from '@/lib/projects/types';
import type { ProjectsPerPage, SortOrder } from '@/lib/settings/types';

const STATUS_COLORS: Record<ProjectStatus, string> = {
  Idea: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
  Planning: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
  Active: 'text-indigo-bright border-indigo/40 bg-indigo/10',
  Completed: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  Paused: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  Archived: 'text-zinc-lighter border-zinc-light/40 bg-zinc/60',
};

const STATUS_SORT_RANK: Record<ProjectStatus, number> = {
  Active: 0,
  Planning: 1,
  Completed: 2,
  Paused: 3,
  Idea: 4,
  Archived: 5,
};

type StatusFilter = 'All' | ProjectStatus;
type CategoryFilter = 'All' | ProjectCategory;

interface ArchiveClientPageProps {
  siteName: string;
  defaultSortOrder: SortOrder;
  defaultProjectsPerPage: ProjectsPerPage;
  initialProjects: ProjectSummary[];
}

function getProjectRecencyTimestamp(project: ProjectSummary): number {
  const published = project.publishedAt ? Date.parse(project.publishedAt) : NaN;
  if (!Number.isNaN(published)) return published;

  const updated = Date.parse(project.updatedAt);
  if (!Number.isNaN(updated)) return updated;

  const created = Date.parse(project.createdAt);
  if (!Number.isNaN(created)) return created;

  return Date.UTC(project.year, 0, 1);
}

function sortProjects(projects: ProjectSummary[], sortOrder: SortOrder): ProjectSummary[] {
  return [...projects].sort((a, b) => {
    if (sortOrder === 'Newest First') {
      return getProjectRecencyTimestamp(b) - getProjectRecencyTimestamp(a) || a.title.localeCompare(b.title);
    }

    if (sortOrder === 'Oldest First') {
      return getProjectRecencyTimestamp(a) - getProjectRecencyTimestamp(b) || a.title.localeCompare(b.title);
    }

    if (sortOrder === 'Alphabetical (A-Z)') {
      return a.title.localeCompare(b.title);
    }

    if (sortOrder === 'Alphabetical (Z-A)') {
      return b.title.localeCompare(a.title);
    }

    const statusDiff = (STATUS_SORT_RANK[a.status] ?? 99) - (STATUS_SORT_RANK[b.status] ?? 99);
    if (statusDiff !== 0) return statusDiff;
    return b.year - a.year;
  });
}

export default function ArchiveClientPage({
  siteName,
  defaultSortOrder,
  defaultProjectsPerPage,
  initialProjects,
}: ArchiveClientPageProps) {
  const [projects] = useState<ProjectSummary[]>(initialProjects);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [search, setSearch] = useState('');

  const initialVisibleCount =
    defaultProjectsPerPage === 'All'
      ? Number.MAX_SAFE_INTEGER
      : Number(defaultProjectsPerPage);

  const loadMoreStep =
    defaultProjectsPerPage === 'All' ? Number.MAX_SAFE_INTEGER : Number(defaultProjectsPerPage);

  const [visibleCount, setVisibleCount] = useState(initialVisibleCount);

  useEffect(() => {
    setVisibleCount(initialVisibleCount);
  }, [statusFilter, categoryFilter, search, initialVisibleCount]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter !== 'All' && project.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && project.category !== categoryFilter) return false;
      if (query && !`${project.title} ${project.summary}`.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [projects, statusFilter, categoryFilter, search]);

  const sorted = useMemo(
    () => sortProjects(filtered, defaultSortOrder),
    [filtered, defaultSortOrder]
  );

  const visibleProjects = useMemo(
    () => sorted.slice(0, visibleCount),
    [sorted, visibleCount]
  );

  const hasMore =
    defaultProjectsPerPage !== 'All' && visibleProjects.length < sorted.length;

  const statusOptions: StatusFilter[] = [
    'All',
    'Idea',
    'Planning',
    'Active',
    'Paused',
    'Completed',
    'Archived',
  ];
  const categoryOptions: CategoryFilter[] = [
    'All',
    'Design',
    'Code',
    'Writing',
    'Research',
    'Experiment',
  ];

  return (
    <main className="max-w-7xl mx-auto px-6 pt-32 pb-24 space-y-8">
        <div>
          <p className="section-label mb-3">// project_archive</p>
          <h1
            className="font-mono font-extrabold text-raw-white leading-none tracking-tight mb-3"
            style={{ fontSize: 'clamp(2.4rem, 6vw, 5rem)' }}
          >
            ARCHIVE
          </h1>
          <p className="font-mono text-muted text-sm tracking-wide">
            {`Public projects only from ${siteName}. Default sort: ${defaultSortOrder}.`}
          </p>
        </div>

        <div className="space-y-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
            className="w-full bg-zinc/20 border border-indigo/15 rounded-brutal font-mono text-sm text-raw-white px-4 py-3 focus:outline-none focus:border-indigo/50"
          />

          <div className="flex flex-wrap gap-2">
            {statusOptions.map((option) => (
              <button
                key={option}
                onClick={() => setStatusFilter(option)}
                className={`font-mono text-[10px] uppercase tracking-[0.15em] px-3 py-1.5 border rounded-brutal ${
                  statusFilter === option
                    ? 'border-indigo bg-indigo/15 text-indigo-bright'
                    : 'border-zinc-light/40 text-muted hover:text-raw-white'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((option) => (
              <button
                key={option}
                onClick={() => setCategoryFilter(option)}
                className={`font-mono text-[10px] uppercase tracking-[0.15em] px-3 py-1.5 border rounded-brutal ${
                  categoryFilter === option
                    ? 'border-indigo bg-indigo/15 text-indigo-bright'
                    : 'border-zinc-light/40 text-muted hover:text-raw-white'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="font-mono text-[11px] tracking-[0.2em] text-zinc-lighter">
          {visibleProjects.length} OF {sorted.length} RECORD
          {sorted.length === 1 ? '' : 'S'}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px bg-indigo/5 border border-indigo/10">
          {visibleProjects.map((project) => (
            <Link
              key={project.id}
              href={`/archive/${project.slug}`}
              className="block bg-void p-6 space-y-4 hover:bg-zinc/30 transition-colors"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-lighter uppercase">
                  {project.category}
                </span>
                <span
                  className={`font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-1 border rounded-brutal ${STATUS_COLORS[project.status]}`}
                >
                  {project.status}
                </span>
              </div>
              <h2 className="font-mono text-lg font-bold text-raw-white">{project.title}</h2>
              <p className="text-muted text-sm leading-relaxed">{project.summary}</p>
              <div className="flex flex-wrap gap-1.5">
                {project.tools.map((tool) => (
                  <span key={tool} className="tool-badge">
                    {tool}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>

        {hasMore ? (
          <div className="pt-2">
            <button
              onClick={() => setVisibleCount((current) => current + loadMoreStep)}
              className="font-mono text-[11px] tracking-[0.15em] uppercase px-4 py-2 border border-indigo/40 text-indigo-bright rounded-brutal hover:bg-indigo/10 transition-colors"
            >
              Load More
            </button>
          </div>
        ) : null}
    </main>
  );
}

