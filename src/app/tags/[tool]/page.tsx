import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';

import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import { getCachedPublicProjectList } from '@/lib/projects/public';
import type { ProjectStatus, ProjectSummary } from '@/lib/projects/types';
import { buildPageMetadata } from '@/lib/seo';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';
import {
  buildToolIndex,
  getScatterChipStyle,
  getScatterToolIndex,
  resolveToolTag,
} from '@/lib/tags/index';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tool: string }>;
}): Promise<Metadata> {
  const { tool } = await params;
  const { siteInfo } = await getPublicSiteSettingsSnapshot();

  let projects: ProjectSummary[] = [];
  try {
    projects = await getCachedPublicProjectList();
  } catch {
    projects = [];
  }

  const toolIndex = buildToolIndex(projects);
  const selectedTag = resolveToolTag(toolIndex, tool);
  const title = selectedTag
    ? `${selectedTag} Projects - ${siteInfo.siteName}`
    : `Tool Tag - ${siteInfo.siteName}`;
  const description = selectedTag
    ? `Projects in ${siteInfo.siteName} using ${selectedTag}.`
    : `Tool tag pages in ${siteInfo.siteName}.`;

  return buildPageMetadata({
    title,
    description,
    siteName: siteInfo.siteName,
    path: `/tags/${encodeURIComponent(selectedTag || tool)}`,
    keywords: selectedTag
      ? [selectedTag, 'tags', 'tools', siteInfo.siteName]
      : ['tags', 'tools', siteInfo.siteName],
    noIndex: !selectedTag,
  });
}

const STATUS_COLORS: Record<ProjectStatus, string> = {
  Active: 'text-indigo-bright border-indigo/40 bg-indigo/10',
  Planning: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
  Idea: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
  Paused: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  Completed: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  Archived: 'text-zinc-lighter border-zinc-light/40 bg-zinc/60',
};

function resultsLabel(count: number): string {
  return `${count} result${count === 1 ? '' : 's'}`;
}

export default async function TagProjectsPage({
  params,
}: {
  params: Promise<{ tool: string }>;
}) {
  const { tool } = await params;
  const { siteInfo } = await getPublicSiteSettingsSnapshot();

  let projects: ProjectSummary[] = [];
  try {
    projects = await getCachedPublicProjectList();
  } catch {
    projects = [];
  }

  const toolIndex = buildToolIndex(projects);
  const selectorTools = getScatterToolIndex(toolIndex);
  const selectedTag = resolveToolTag(toolIndex, tool);
  if (!selectedTag) {
    notFound();
  }
  if (tool !== selectedTag) {
    permanentRedirect(`/tags/${encodeURIComponent(selectedTag)}`);
  }

  const filteredProjects = projects.filter((project) => project.tools.includes(selectedTag));

  return (
    <div className="relative bg-void min-h-screen scanlines">
      <div className="noise-overlay" aria-hidden="true" />
      <Header />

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
            {`Browse all ${siteInfo.siteName} projects by tool or technology. ${toolIndex.length} tools across ${projects.length} projects.`}
          </p>
        </div>

        <hr className="h-rule" />

        <section className="grid grid-cols-1 xl:grid-cols-[520px_minmax(0,1fr)] gap-8">
          <aside className="space-y-4">
            <p className="section-label text-zinc-lighter">// select_tool</p>

            <div className="flex flex-wrap items-start gap-2">
              {selectorTools.map((bucket) => {
                const active = bucket.tag === selectedTag;
                return (
                  <Link
                    key={bucket.tag}
                    href={`/tags/${encodeURIComponent(bucket.tag)}`}
                    style={getScatterChipStyle(bucket.tag)}
                    className={`inline-flex items-center justify-between gap-2 px-3 py-2 border rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase transition-colors ${
                      active
                        ? 'border-indigo/60 bg-indigo/15 text-indigo-bright'
                        : 'border-indigo/25 text-zinc-lighter hover:border-indigo/50 hover:text-raw-white hover:bg-indigo/10'
                    }`}
                  >
                    <span className="truncate">{bucket.tag}</span>
                    <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full text-[8px] border border-indigo/20 bg-void/70">
                      {bucket.count}
                    </span>
                  </Link>
                );
              })}
            </div>

            <Link
              href="/tags"
              className="inline-block font-mono text-[11px] tracking-[0.24em] uppercase text-zinc-lighter hover:text-raw-white transition-colors pt-4"
            >
              clear_filter
            </Link>
          </aside>

          <div className="space-y-4 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <p className="section-label text-zinc-lighter">// projects_using</p>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] px-4 py-2 border border-indigo/50 rounded-brutal text-indigo-bright bg-indigo/10">
                {selectedTag}
              </span>
              <span className="font-mono text-sm text-raw-white">
                {resultsLabel(filteredProjects.length)}
              </span>
            </div>

            <div className="border border-indigo/20 rounded-brutal overflow-hidden divide-y divide-indigo/15">
              {filteredProjects.length === 0 ? (
                <div className="p-8 font-mono text-[11px] text-zinc-lighter">
                  No projects found for this tool.
                </div>
              ) : (
                filteredProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/archive/${project.slug}`}
                    className="group block p-5 sm:p-6 hover:bg-indigo/10 transition-colors"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
                      <div className="space-y-3 min-w-0">
                        <h3 className="font-mono text-2xl sm:text-[1.7rem] font-bold text-raw-white leading-tight tracking-[-0.01em] uppercase">
                          {project.title}
                        </h3>
                        <p className="font-sans text-base sm:text-lg text-muted leading-[1.45] max-w-[90ch]">
                          {project.summary}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {project.tools.map((projectTool) => (
                            <span
                              key={`${project.id}-${projectTool}`}
                              className={`font-mono text-[10px] uppercase tracking-[0.14em] px-3 py-2 border rounded-brutal ${
                                projectTool === selectedTag
                                  ? 'border-indigo/50 text-indigo-bright bg-indigo/10'
                                  : 'border-zinc-light/35 text-zinc-lighter'
                              }`}
                            >
                              {projectTool}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[11px] uppercase tracking-[0.16em] px-3 py-2 border rounded-brutal whitespace-nowrap self-start ${
                          STATUS_COLORS[project.status]
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
