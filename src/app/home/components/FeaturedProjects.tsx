import Link from 'next/link';

import { getCachedPublicProjectList } from '@/lib/projects/public';

const STATUS_COLORS: Record<string, string> = {
  Active: 'text-indigo-bright border-indigo/40 bg-indigo/10',
  Completed: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  Paused: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  Planning: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
  Idea: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
  Archived: 'text-zinc-lighter border-zinc-light/30 bg-zinc/60',
};

export default async function FeaturedProjects() {
  const projects = (await getCachedPublicProjectList()).slice(0, 12);

  const priority: Record<string, number> = {
    Active: 0,
    Planning: 1,
    Completed: 2,
    Paused: 3,
    Idea: 4,
    Archived: 5,
  };

  const featured = [...projects]
    .sort((a, b) => {
      const pa = priority[a.status] ?? 99;
      const pb = priority[b.status] ?? 99;
      if (pa !== pb) return pa - pb;
      return b.year - a.year;
    })
    .slice(0, 3);

  return (
    <section id="featured" className="px-6 py-24 max-w-7xl mx-auto" aria-label="Featured Projects">
      <div className="flex items-end justify-between mb-10">
        <div>
          <div className="section-label mb-3">./featured</div>
          <h2 className="font-mono text-2xl md:text-3xl font-bold text-raw-white">Featured Projects</h2>
        </div>
        <Link
          href="/archive"
          className="hidden md:flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-indigo-bright hover:text-raw-white transition-colors border-b border-indigo/30 pb-0.5 hover:border-raw-white/30"
        >
          View All Projects
          <span aria-hidden="true">{'->'}</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {featured.map((project) => (
          <div key={project.id} className="bento-card flex flex-col">
            <div className="p-6 md:p-8 flex flex-col h-full gap-4">
              <div className="flex items-start justify-between">
                <span
                  className={`font-mono text-[10px] tracking-[0.2em] uppercase px-2 py-1 rounded-brutal border ${
                    STATUS_COLORS[project.status] ?? STATUS_COLORS.Active
                  }`}
                >
                  {project.status}
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-lighter">{project.year}</span>
              </div>

              <h3 className="font-mono text-base md:text-lg font-bold text-raw-white leading-snug">{project.title}</h3>
              <p className="font-mono text-[12px] text-muted leading-relaxed flex-1">{project.summary}</p>

              <div className="flex flex-wrap gap-1.5">
                {project.tools.map((tool) => (
                  <span key={tool} className="tool-badge">
                    {tool}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-indigo/10">
                <Link
                  href={`/archive/${project.slug}`}
                  className="font-mono text-[11px] tracking-[0.2em] uppercase text-indigo-bright hover:text-raw-white transition-colors flex items-center gap-2"
                >
                  Open Project
                  <span aria-hidden="true">{'->'}</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

