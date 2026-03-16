import Link from 'next/link';
import type { Metadata } from 'next';

import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import { getPublicAboutPageContent } from '@/lib/content/public';
import { getCachedPublicProjectList } from '@/lib/projects/public';
import type { ProjectSummary } from '@/lib/projects/types';
import { buildPageMetadata } from '@/lib/seo';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

import AboutIdentityBlock from './AboutIdentityBlock';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const title = `About - ${siteInfo.siteName}`;
  return buildPageMetadata({
    title,
    description: `How I work, how I think, and why ${siteInfo.siteName} exists.`,
    siteName: siteInfo.siteName,
    path: '/about',
    keywords: [siteInfo.siteName, 'about', 'documentation process', 'workflow'],
  });
}

function deriveToolTags(projects: ProjectSummary[]): string[] {
  const map = new Map<string, number>();
  for (const project of projects) {
    for (const tool of project.tools) {
      map.set(tool, (map.get(tool) ?? 0) + 1);
    }
  }

  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tool]) => tool);
}

export default async function AboutPage() {
  const [{ siteInfo }, aboutContent, projects] = await Promise.all([
    getPublicSiteSettingsSnapshot(),
    getPublicAboutPageContent(),
    getCachedPublicProjectList(),
  ]);
  const derivedTools = deriveToolTags(projects);

  return (
    <div className="relative bg-void min-h-screen scanlines">
      <div className="noise-overlay" aria-hidden="true" />
      <Header />

      <main className="max-w-5xl mx-auto px-6 pt-32 pb-24">
        <div className="mb-10">
          <Link
            href="/home"
            className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted hover:text-raw-white transition-colors inline-flex items-center gap-2"
          >
            <span className="text-indigo-bright">{'<-'}</span> back_to_home
          </Link>
        </div>

        <div className="mb-16 border-b border-indigo/10 pb-12">
          <p className="section-label mb-4">// about</p>
          <h1
            className="font-mono font-extrabold text-raw-white leading-none tracking-tight mb-5"
            style={{ fontSize: 'clamp(2.8rem, 8vw, 6rem)', letterSpacing: '-0.03em' }}
          >
            ABOUT
          </h1>
          <p className="font-mono text-muted text-sm tracking-wide">
            {aboutContent.introLine}
          </p>
        </div>

        <AboutIdentityBlock />

        <section className="mb-20">
          <div className="mb-10 border-b border-indigo/10 pb-6">
            <p className="section-label mb-3">// philosophy</p>
            <h2 className="font-mono font-bold text-raw-white text-2xl tracking-tight">
              HOW I WORK
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aboutContent.principles.map((item) => (
              <div
                key={item.id}
                className="border border-indigo/15 p-6 hover:border-indigo/40 transition-colors duration-200"
              >
                <span className="font-mono text-[10px] tracking-[0.3em] text-indigo-bright block mb-3">
                  {item.id}
                </span>
                <h3 className="font-mono font-bold text-raw-white text-sm tracking-tight mb-4">
                  {item.title}
                </h3>
                <p className="font-sans text-muted text-sm leading-7">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-20">
          <div className="mb-10 border-b border-indigo/10 pb-6">
            <p className="section-label mb-3">// approach</p>
            <h2 className="font-mono font-bold text-raw-white text-2xl tracking-tight">
              HOW I DOCUMENT
            </h2>
          </div>
          <div className="space-y-0">
            {aboutContent.docSteps.map((step, index) => (
              <div
                key={step.step}
                className="flex gap-6 items-start border-b border-indigo/10 py-6 group hover:bg-indigo/5 transition-colors duration-150 px-2"
              >
                <div className="flex-shrink-0 w-8 h-8 border border-indigo/30 flex items-center justify-center group-hover:border-indigo/60 transition-colors">
                  <span className="font-mono text-[10px] text-indigo-bright">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex-1">
                  <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-indigo-bright block mb-1.5">
                    {step.step}
                  </span>
                  <p className="font-sans text-muted text-sm leading-7">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-20">
          <div className="mb-10 border-b border-indigo/10 pb-6">
            <p className="section-label mb-3">// toolkit</p>
            <h2 className="font-mono font-bold text-raw-white text-2xl tracking-tight">
              TOOLS I USE
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {derivedTools.map((tool) => (
              <span
                key={tool}
                className="font-mono text-[11px] tracking-[0.15em] uppercase px-3 py-1.5 border border-zinc-light/40 text-muted hover:border-indigo/40 hover:text-raw-white transition-all duration-150"
              >
                {tool}
              </span>
            ))}
          </div>
        </section>

        <section className="mb-20">
          <div className="mb-10 border-b border-indigo/10 pb-6">
            <p className="section-label mb-3">// origin</p>
            <h2 className="font-mono font-bold text-raw-white text-2xl tracking-tight">
              {`WHY ${siteInfo.siteName.toUpperCase()} EXISTS`}
            </h2>
          </div>
          <div className="border-l-2 border-indigo/40 pl-8 max-w-2xl">
            <p className="font-sans text-muted text-base leading-8 mb-4">
              {aboutContent.originParagraphOne}
            </p>
            <p className="font-sans text-muted text-base leading-8">
              {aboutContent.originParagraphTwo}
            </p>
          </div>
        </section>

        <div className="border-t border-indigo/10 pt-12 flex flex-col sm:flex-row gap-4">
          <Link
            href="/archive"
            className="font-mono text-[12px] tracking-[0.2em] uppercase px-6 py-3 border border-indigo/40 text-indigo-bright hover:bg-indigo/10 transition-all duration-200 inline-flex items-center gap-2"
          >
            Explore the Archive <span>{'->'}</span>
          </Link>
          <Link
            href="/reflections"
            className="font-mono text-[12px] tracking-[0.2em] uppercase px-6 py-3 border border-zinc-light/40 text-muted hover:border-indigo/40 hover:text-raw-white transition-all duration-200 inline-flex items-center gap-2"
          >
            Read Reflections <span>{'->'}</span>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
