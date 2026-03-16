import Link from 'next/link';

import { getActivityEvents } from '@/lib/events/repository';
import { getAdminProjectList } from '@/lib/projects/repository';
import type { ProjectSummary } from '@/lib/projects/types';

export const dynamic = 'force-dynamic';

const STATUS_COLORS: Record<string, string> = {
  Active: 'text-indigo-bright bg-indigo/10 border-indigo/30',
  Planning: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
  Idea: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  Paused: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Completed: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Archived: 'text-zinc-lighter bg-zinc/40 border-zinc-light/30',
};

function relativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '-';

  const diffMs = Math.max(0, now - then);
  const min = Math.floor(diffMs / 60000);
  const hr = Math.floor(diffMs / 3600000);
  const day = Math.floor(diffMs / 86400000);

  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  if (hr < 24) return `${hr} hr ago`;
  if (day < 7) return `${day} day${day === 1 ? '' : 's'} ago`;

  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function calcStats(projects: ProjectSummary[]) {
  const tools = new Set<string>();
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();

  const createdThisMonth = projects.filter((project) => {
    const createdAt = new Date(project.createdAt);
    return (
      !Number.isNaN(createdAt.getTime()) &&
      createdAt.getUTCFullYear() === currentYear &&
      createdAt.getUTCMonth() === currentMonth
    );
  }).length;

  for (const project of projects) {
    for (const tool of project.tools) tools.add(tool);
  }

  return {
    total: projects.length,
    active: projects.filter((p) => p.status === 'Active').length,
    completed: projects.filter((p) => p.status === 'Completed').length,
    drafts: projects.filter((p) => p.visibility === 'Draft').length,
    publicCount: projects.filter((p) => p.visibility === 'Public').length,
    tags: tools.size,
    createdThisMonth,
  };
}

function buildFocusList(projects: ProjectSummary[]) {
  const prioritized = projects.filter((project) =>
    ['Active', 'Planning', 'Idea', 'Paused'].includes(project.status)
  );

  return prioritized
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
    .slice(0, 5);
}

export default async function AdminDashboardPage() {
  let projects: ProjectSummary[] = [];
  let activity: Array<{
    id: string;
    label: string;
    detail: string;
    time: string;
    type: string;
  }> = [];
  try {
    projects = await getAdminProjectList();
  } catch {
    projects = [];
  }
  try {
    const events = await getActivityEvents({ limit: 6 });
    activity = events.map((event) => ({
      id: event.id,
      label: event.targetTitle,
      detail: event.detail,
      time: relativeTime(event.timestamp),
      type: event.type,
    }));
  } catch {
    activity = [];
  }

  const stats = calcStats(projects);
  const focusProjects = buildFocusList(projects);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
            OVERVIEW
          </div>
          <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
            Dashboard
          </h1>
        </div>
        <div className="font-mono text-[10px] tracking-[0.15em] text-zinc-lighter">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          label="Total Projects"
          value={String(stats.total)}
          subLabel={`${stats.createdThisMonth > 0 ? '+' : ''}${stats.createdThisMonth} this month`}
          subLabelColor={stats.createdThisMonth > 0 ? 'text-emerald-400' : 'text-zinc-lighter'}
        />
        <StatCard label="Active" value={String(stats.active)} color="text-indigo-bright" />
        <StatCard label="Completed" value={String(stats.completed)} color="text-emerald-400" />
        <StatCard label="Drafts" value={String(stats.drafts)} color="text-amber-400" />
        <StatCard label="Public" value={String(stats.publicCount)} color="text-cyan-400" />
        <StatCard label="Tags" value={String(stats.tags)} color="text-purple-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-zinc border border-indigo/10 rounded-brutal">
          <div className="px-5 py-4 border-b border-indigo/10 flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-indigo-bright">
              Recent Activity
            </span>
            <span className="font-mono text-[10px] text-zinc-lighter">from DB</span>
          </div>
          <div className="divide-y divide-indigo/5">
            {activity.length === 0 ? (
              <div className="px-5 py-8 font-mono text-[11px] text-muted">No activity yet.</div>
            ) : (
              activity.map((entry) => (
                <div key={entry.id} className="px-5 py-3.5 flex items-start gap-4 hover:bg-indigo/5">
                  <span className="font-mono text-[9px] tracking-[0.2em] uppercase mt-0.5 shrink-0 text-indigo-bright">
                    {entry.type.toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-[11px] text-raw-white truncate">{entry.label}</div>
                    <div className="font-mono text-[10px] text-muted mt-0.5 truncate">
                      {entry.detail}
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-zinc-lighter shrink-0">
                    {entry.time}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-zinc border border-indigo/10 rounded-brutal">
            <div className="px-5 py-4 border-b border-indigo/10">
              <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-indigo-bright">
                Quick Actions
              </span>
            </div>
            <div className="p-4 space-y-2">
              <QuickLink href="/admin/projects/new" text="New Project" tone="primary" />
              <QuickLink href="/admin/home" text="Edit Home Page" />
              <QuickLink href="/admin/about" text="Edit About Page" />
              <QuickLink href="/admin/projects" text="Manage Projects" />
              <QuickLink href="/admin/media" text="Manage Media" />
              <QuickLink href="/archive" text="Open Public Archive" external />
            </div>
          </div>

          <div className="bg-zinc border border-indigo/10 rounded-brutal">
            <div className="px-5 py-4 border-b border-indigo/10">
              <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-indigo-bright">
                System Status
              </span>
            </div>
            <div className="p-4 space-y-3">
              <StatusRow label="Site" value="Live" color="text-emerald-400" />
              <StatusRow label="Build" value="Passing" color="text-emerald-400" />
              <StatusRow label="Database" value="Connected" color="text-indigo-bright" />
              <StatusRow
                label="Projects"
                value={`${stats.publicCount} public / ${stats.total} total`}
                color="text-muted"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal">
        <div className="px-5 py-4 border-b border-indigo/10 flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-indigo-bright">
            Focus Projects
          </span>
          <Link
            href="/admin/projects"
            className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted hover:text-raw-white transition-colors"
          >
            View All
          </Link>
        </div>
        <div className="divide-y divide-indigo/5">
          {focusProjects.length === 0 ? (
            <div className="px-5 py-8 font-mono text-[11px] text-muted">No projects yet.</div>
          ) : (
            focusProjects.map((project) => (
              <div key={project.id} className="px-5 py-4 flex items-center gap-4 hover:bg-indigo/5">
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-[12px] font-bold text-raw-white truncate">
                    {project.title}
                  </div>
                  <div className="font-mono text-[10px] text-muted mt-0.5">
                    {project.category} - updated {relativeTime(project.updatedAt)}
                  </div>
                </div>
                <span
                  className={`font-mono text-[9px] tracking-[0.15em] uppercase px-2.5 py-1 border rounded-brutal ${STATUS_COLORS[project.status]
                    }`}
                >
                  {project.status}
                </span>
                <Link
                  href={`/admin/projects/${project.slug}/edit`}
                  className="font-mono text-[10px] tracking-[0.15em] uppercase text-indigo-bright hover:text-raw-white transition-colors shrink-0"
                >
                  Edit
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
  subLabel,
  subLabelColor,
}: {
  label: string;
  value: string;
  color?: string;
  subLabel?: string;
  subLabelColor?: string;
}) {
  return (
    <div className="bg-zinc border border-indigo/10 rounded-brutal p-4">
      <div className={`font-mono text-3xl font-bold mb-1 ${color ?? 'text-raw-white'}`}>{value}</div>
      <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">{label}</div>
      {subLabel ? (
        <div className={`font-mono text-[11px] mt-2 ${subLabelColor ?? 'text-zinc-lighter'}`}>
          {subLabel}
        </div>
      ) : null}
    </div>
  );
}

function QuickLink({
  href,
  text,
  tone = 'default',
  external = false,
}: {
  href: string;
  text: string;
  tone?: 'default' | 'primary';
  external?: boolean;
}) {
  const className =
    tone === 'primary'
      ? 'flex items-center gap-3 w-full px-4 py-3 bg-indigo/10 border border-indigo/25 text-indigo-bright font-mono text-[11px] tracking-[0.15em] uppercase rounded-brutal hover:bg-indigo/20 transition-colors'
      : 'flex items-center gap-3 w-full px-4 py-3 bg-zinc-light/30 border border-zinc-light/40 text-muted font-mono text-[11px] tracking-[0.15em] uppercase rounded-brutal hover:text-raw-white hover:border-indigo/30 transition-colors';

  return (
    <Link href={href} className={className} target={external ? '_blank' : undefined}>
      {text}
    </Link>
  );
}

function StatusRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-zinc-lighter">{label}</span>
      <span className={`font-mono text-[11px] ${color}`}>{value}</span>
    </div>
  );
}
