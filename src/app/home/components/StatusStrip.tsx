import { getCachedPublicProjectList } from '@/lib/projects/public';
import type { ProjectSummary } from '@/lib/projects/types';

function buildStats(projects: ProjectSummary[]) {
  const active = projects.filter((project) => project.status === 'Active').length;
  const completed = projects.filter((project) => project.status === 'Completed').length;
  const pausedOrArchived = projects.filter((project) =>
    ['Paused', 'Archived'].includes(project.status)
  ).length;

  return [
    { value: String(projects.length), label: 'public projects' },
    { value: String(active), label: 'active' },
    { value: String(completed), label: 'completed' },
    { value: String(pausedOrArchived), label: 'paused / archived' },
  ];
}

export default async function StatusStrip() {
  let projects: ProjectSummary[] = [];
  try {
    projects = await getCachedPublicProjectList();
  } catch {
    projects = [];
  }

  const stats = buildStats(projects);

  return (
    <div className="px-6 py-4 border-y border-indigo/10 bg-void">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6 md:gap-10">
          {stats.map((stat, index) => (
            <div key={`${stat.label}-${index}`} className="flex items-center gap-2">
              <span className="font-mono text-base md:text-lg font-bold text-indigo metric-glow">
                {stat.value}
              </span>
              <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted">
                {stat.label}
              </span>
              {index < stats.length - 1 ? (
                <span className="font-mono text-zinc-lighter/30 ml-4 md:ml-6 hidden sm:inline">|</span>
              ) : null}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full bg-indigo-bright cursor-blink"
            aria-hidden="true"
          />
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-indigo-bright">
            system active
          </span>
        </div>
      </div>
    </div>
  );
}
