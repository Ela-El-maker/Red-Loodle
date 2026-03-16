import Link from 'next/link';

import type { ProjectSummary } from '@/lib/projects/types';
import {
  buildToolGridRows,
  buildToolIndex,
  getScatterChipStyle,
  getScatterToolIndex,
} from '@/lib/tags/index';

interface TagsClientPageProps {
  siteName: string;
  initialProjects: ProjectSummary[];
}

export default function TagsClientPage({
  siteName,
  initialProjects,
}: TagsClientPageProps) {
  const toolIndex = buildToolIndex(initialProjects);
  const selectorTools = getScatterToolIndex(toolIndex);
  const toolRows = buildToolGridRows(toolIndex);

  return (
    <main className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-28 pb-24 space-y-8">
      <div className="space-y-3">
        <p className="section-label">// tools_index</p>
        <h1
          className="font-mono font-extrabold text-raw-white leading-none tracking-tight"
          style={{ fontSize: 'clamp(2.1rem, 6vw, 4.8rem)' }}
        >
          TAGS &amp; TOOLS
        </h1>
        <p className="font-mono text-sm text-muted tracking-wide">
          {`Browse all ${siteName} projects by tool or technology. ${toolIndex.length} tools across ${initialProjects.length} projects.`}
        </p>
      </div>

      <hr className="h-rule" />

      <section className="grid grid-cols-1 xl:grid-cols-[520px_minmax(0,1fr)] gap-8">
        <aside className="space-y-4">
          <p className="section-label text-zinc-lighter">// select_tool</p>

          <div className="flex flex-wrap items-start gap-2">
            {selectorTools.map((bucket) => (
              <Link
                key={bucket.tag}
                href={`/tags/${encodeURIComponent(bucket.tag)}`}
                style={getScatterChipStyle(bucket.tag)}
                className="inline-flex items-center justify-between gap-2 px-3 py-2 border border-indigo/25 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter transition-colors hover:border-indigo/50 hover:text-raw-white hover:bg-indigo/10"
              >
                <span className="truncate">{bucket.tag}</span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full text-[8px] border border-indigo/20 bg-void/70">
                  {bucket.count}
                </span>
              </Link>
            ))}
          </div>

          <span className="inline-block font-mono text-[11px] tracking-[0.24em] uppercase text-zinc-lighter/80 pt-4">
            click_tag_to_view_projects
          </span>
        </aside>

        <div className="space-y-4 min-w-0">
          <p className="section-label text-zinc-lighter">// all_tools - click a tag to filter projects</p>

          <div className="border border-indigo/20 rounded-brutal overflow-hidden divide-y divide-indigo/15">
            {toolRows.map(([left, right]) => (
              <div
                key={left.tag}
                className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-indigo/15"
              >
                <Link
                  href={`/tags/${encodeURIComponent(left.tag)}`}
                  className="group block p-5 sm:p-6 hover:bg-indigo/10 transition-colors"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-mono text-2xl sm:text-[1.7rem] font-bold text-raw-white leading-tight">
                        {left.tag}
                      </h3>
                      <p className="font-mono text-sm text-zinc-lighter">
                        {left.count} {left.count === 1 ? 'project' : 'projects'}
                      </p>
                    </div>
                    <span className="font-mono text-indigo-bright text-base tracking-[0.16em]">-&gt;</span>
                  </div>
                </Link>

                {right ? (
                  <Link
                    href={`/tags/${encodeURIComponent(right.tag)}`}
                    className="group block p-5 sm:p-6 hover:bg-indigo/10 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h3 className="font-mono text-2xl sm:text-[1.7rem] font-bold text-raw-white leading-tight">
                          {right.tag}
                        </h3>
                        <p className="font-mono text-sm text-zinc-lighter">
                          {right.count} {right.count === 1 ? 'project' : 'projects'}
                        </p>
                      </div>
                      <span className="font-mono text-indigo-bright text-base tracking-[0.16em]">-&gt;</span>
                    </div>
                  </Link>
                ) : (
                  <div className="hidden md:block p-5 sm:p-6 bg-indigo/5" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
