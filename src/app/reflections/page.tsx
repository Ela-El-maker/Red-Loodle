import Link from 'next/link';

import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import { SEED_REFLECTIONS } from '@/data/reflections';
import { getPublicReflectionList } from '@/lib/reflections/repository';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';
import type {
  ReflectionEntry,
  ReflectionTagType,
} from '@/lib/reflections/types';

export const dynamic = 'force-dynamic';

const TAG_STYLES: Record<ReflectionTagType, string> = {
  project: 'text-indigo-bright border-indigo/40 bg-indigo/10',
  category: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  topic: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
};

function fallbackReflections(): ReflectionEntry[] {
  return SEED_REFLECTIONS.map((entry) => ({
    id: entry.id,
    date: entry.date,
    title: entry.title,
    body: entry.body,
    tag: entry.tag,
    tagType: entry.tagType,
    tagHref: entry.tagHref,
    visibility: entry.visibility,
    createdAt: entry.date,
    updatedAt: entry.date,
  }));
}

export default async function ReflectionsPage() {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const reflectionsNote = siteInfo.labels.publicReflectionsNote.replace(
    /\{siteName\}/g,
    siteInfo.siteName
  );
  let reflections: ReflectionEntry[] = [];
  if (!process.env.DATABASE_URL) {
    reflections = fallbackReflections();
  } else {
    try {
      reflections = await getPublicReflectionList();
    } catch {
      reflections = fallbackReflections();
    }
  }

  return (
    <div className="relative bg-void min-h-screen scanlines">
      <div className="noise-overlay" aria-hidden="true" />
      <Header />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-24">
        <div className="mb-10">
          <Link
            href="/home"
            className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted hover:text-raw-white transition-colors inline-flex items-center gap-2"
          >
            <span className="text-indigo-bright">{'<-'}</span> back_to_home
          </Link>
        </div>

        <div className="mb-10 sm:mb-14 border-b border-indigo/10 pb-8 sm:pb-10">
          <p className="section-label mb-4">// reflections_log</p>
          <h1
            className="font-mono font-extrabold text-raw-white leading-none tracking-tight mb-4"
            style={{ fontSize: 'clamp(2rem, 7vw, 5rem)', letterSpacing: '-0.03em' }}
          >
            REFLECTIONS
          </h1>
          <p className="font-mono text-muted text-sm tracking-wide max-w-xl">
            {`Patterns, lessons, and process notes across ${siteInfo.siteName} projects.`}
          </p>
        </div>

        <div className="mb-8">
          <span className="font-mono text-[11px] tracking-[0.2em] text-zinc-lighter">
            {reflections.length} ENTR{reflections.length !== 1 ? 'IES' : 'Y'} - LATEST PUBLIC FIRST
          </span>
        </div>

        <div className="space-y-0">
          {reflections.map((entry) => (
            <article
              key={entry.id}
              className="border-l-2 border-indigo/30 hover:border-indigo transition-colors duration-200 pl-5 sm:pl-6 pb-8 sm:pb-10 relative group"
            >
              <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-indigo/40 group-hover:bg-indigo-bright transition-colors duration-200" />

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3">
                <span className="font-mono text-[11px] tracking-[0.2em] text-zinc-lighter">
                  {entry.date}
                </span>
                {entry.tagHref ? (
                  <Link
                    href={entry.tagHref}
                    className={`font-mono text-[9px] tracking-[0.2em] uppercase px-2 py-0.5 border rounded-brutal transition-colors hover:opacity-80 ${TAG_STYLES[entry.tagType]}`}
                  >
                    {entry.tag}
                  </Link>
                ) : (
                  <span
                    className={`font-mono text-[9px] tracking-[0.2em] uppercase px-2 py-0.5 border rounded-brutal ${TAG_STYLES[entry.tagType]}`}
                  >
                    {entry.tag}
                  </span>
                )}
              </div>

              <h2 className="font-mono font-bold text-raw-white text-sm sm:text-base leading-tight tracking-tight mb-3 group-hover:text-indigo-bright transition-colors duration-200">
                {entry.title}
              </h2>

              <p className="text-muted text-sm leading-7 font-sans">
                {entry.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-16 border-t border-indigo/10 pt-8">
          <p className="font-mono text-[11px] tracking-[0.15em] text-zinc-lighter/60">
            {reflectionsNote}
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
