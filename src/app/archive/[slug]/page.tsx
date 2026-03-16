import Link from 'next/link';
import { notFound } from 'next/navigation';

import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import {
  getCachedPublicProjectBySlug,
  getCachedPublicProjectList,
} from '@/lib/projects/public';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const STATUS_COLORS: Record<string, string> = {
  Idea: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
  Planning: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
  Active: 'text-indigo-bright border-indigo/40 bg-indigo/10',
  Completed: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  Paused: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  Archived: 'text-zinc-lighter border-zinc-light/40 bg-zinc/60',
};

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let project = null;
  try {
    project = await getCachedPublicProjectBySlug(slug);
  } catch {
    project = null;
  }

  if (!project) notFound();

  let allPublic: Awaited<ReturnType<typeof getCachedPublicProjectList>> = [];
  try {
    allPublic = await getCachedPublicProjectList();
  } catch {
    allPublic = [];
  }
  const related = project.content.relatedSlugs.length
    ? allPublic.filter((item) => project.content.relatedSlugs.includes(item.slug) && item.slug !== project.slug)
    : allPublic.filter((item) => item.slug !== project.slug && item.category === project.category).slice(0, 3);
  const projectImages = Array.from(
    new Set(
      [project.coverImageUrl, ...project.content.gallery.map((item) => item.src)].filter(Boolean)
    )
  );
  const projectJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    headline: project.title,
    name: project.title,
    description: project.summary,
    url: absoluteUrl(`/archive/${project.slug}`),
    dateCreated: project.createdAt,
    datePublished: project.publishedAt ?? project.createdAt,
    dateModified: project.updatedAt,
    keywords: project.tools,
    image: projectImages.length ? projectImages : undefined,
    about: project.category,
  };

  return (
    <div className="relative bg-void min-h-screen scanlines">
      <div className="noise-overlay" aria-hidden="true" />
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }}
      />

      <main className="max-w-4xl mx-auto px-6 pt-32 pb-24 space-y-12">
        <div className="space-y-4">
          <Link href="/archive" className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted hover:text-raw-white transition-colors inline-flex items-center gap-2">
            <span className="text-indigo-bright">{'<-'}</span> back_to_archive
          </Link>
          <h1 className="font-mono font-extrabold text-raw-white leading-none tracking-tight" style={{ fontSize: 'clamp(2.2rem, 6vw, 4.5rem)' }}>
            {project.title}
          </h1>
          <p className="text-muted text-lg leading-relaxed">{project.summary}</p>

          <div className="flex flex-wrap gap-3 items-center border-t border-b border-indigo/10 py-4">
            <span className={`font-mono text-[10px] tracking-[0.15em] uppercase px-2.5 py-1 border rounded-brutal ${STATUS_COLORS[project.status]}`}>
              {project.status}
            </span>
            <span className="font-mono text-[10px] tracking-[0.15em] uppercase px-2.5 py-1 border border-zinc-light/30 text-zinc-lighter rounded-brutal">
              {project.category}
            </span>
            <span className="font-mono text-[10px] tracking-[0.15em] text-muted">STARTED {project.dateStarted || '-'}</span>
            {project.duration ? <span className="font-mono text-[10px] tracking-[0.15em] text-muted">{project.duration}</span> : null}
          </div>
        </div>

        <Section title="Overview" text={project.content.overview} />
        {project.coverImageUrl ? (
          <section className="space-y-3">
            <h2 className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">
              Cover
            </h2>
            <div className="border border-indigo/15 bg-zinc/20 overflow-hidden rounded-brutal">
              <img
                src={project.coverImageUrl}
                alt={`${project.title} cover`}
                className="w-full h-auto object-cover max-h-[560px]"
                loading="lazy"
              />
            </div>
          </section>
        ) : null}
        <Section title="Objective" text={project.content.objective} />
        <Section title="Problem" text={project.content.problem} />
        <Section title="Process" text={project.content.process} />
        <Section title="Decisions" text={project.content.decisions} />
        <Section title="Outcome" text={project.content.outcome} />
        <Section title="Lessons" text={project.content.lessons} />

        {project.content.gallery.length > 0 ? (
          <section className="space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">
              Gallery
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.content.gallery.map((item, index) => (
                <figure
                  key={`${item.src}-${index}`}
                  className="border border-indigo/15 bg-zinc/20 overflow-hidden rounded-brutal"
                >
                  <img
                    src={item.src}
                    alt={item.alt || `${project.title} gallery ${index + 1}`}
                    className="w-full h-auto object-cover"
                    loading="lazy"
                  />
                  {item.caption ? (
                    <figcaption className="px-3 py-2 font-mono text-[10px] text-zinc-lighter">
                      {item.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {project.content.metrics.length > 0 ? (
          <section className="space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">Metrics</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-px bg-indigo/5 border border-indigo/10">
              {project.content.metrics.map((metric, index) => (
                <div key={`${metric.label}-${index}`} className="bg-void p-5">
                  <div className="font-mono text-2xl font-bold text-indigo-bright">{metric.value}</div>
                  <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-lighter mt-2">{metric.label}</div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {project.content.timeline.length > 0 ? (
          <section className="space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">Timeline</h2>
            <div className="space-y-4 border-l border-indigo/20 pl-5">
              {project.content.timeline.map((entry, index) => (
                <div key={`${entry.title}-${index}`} className="space-y-1">
                  <div className="font-mono text-[10px] tracking-[0.15em] uppercase text-indigo-bright">
                    {entry.date} · {entry.type}
                  </div>
                  <div className="font-mono text-sm text-raw-white">{entry.title}</div>
                  <div className="text-muted text-sm">{entry.description}</div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {project.content.whatNext.plannedImprovements.length > 0 ||
        project.content.whatNext.unresolvedIssues.length > 0 ||
        project.content.whatNext.v2Ideas.length > 0 ? (
          <section className="space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">What Next</h2>
            <ListBlock title="Planned Improvements" items={project.content.whatNext.plannedImprovements} />
            <ListBlock title="Unresolved Issues" items={project.content.whatNext.unresolvedIssues} />
            <ListBlock title="V2 Ideas" items={project.content.whatNext.v2Ideas} />
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">Related Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {related.map((item) => (
                <Link key={item.id} href={`/archive/${item.slug}`} className="border border-indigo/15 p-4 hover:border-indigo/40 hover:bg-indigo/5 transition-colors">
                  <h3 className="font-mono text-sm font-bold text-raw-white">{item.title}</h3>
                  <p className="text-muted text-sm mt-2">{item.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}

function Section({ title, text }: { title: string; text: string }) {
  if (!text) return null;
  return (
    <section className="space-y-3">
      <h2 className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-lighter">{title}</h2>
      <p className="text-[var(--raw-white)] text-base leading-8 font-sans opacity-90">{text}</p>
    </section>
  );
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="space-y-2">
      <h3 className="font-mono text-[10px] tracking-[0.2em] uppercase text-indigo-bright">{title}</h3>
      <ul className="space-y-1.5">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="text-muted text-sm">• {item}</li>
        ))}
      </ul>
    </div>
  );
}

