'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

interface HeroSectionProps {
  siteName: string;
  tagline: string;
  heroLabel: string;
  heroDescription: string;
}

export default function HeroSection({
  siteName,
  tagline,
  heroLabel,
  heroDescription,
}: HeroSectionProps) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      if (lineRef.current) {
        lineRef.current.style.opacity = '1';
        lineRef.current.style.transform = 'translateY(0)';
      }
    }, 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      className="relative min-h-screen flex flex-col justify-center px-6 pt-24 pb-16 overflow-hidden"
      aria-label="Hero"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(79,70,229,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(79,70,229,0.04) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
        aria-hidden="true"
      />

      <div className="max-w-[1600px] mx-auto w-full">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-2 h-2 rounded-full bg-indigo cursor-blink" aria-hidden="true" />
          <span className="font-mono text-[11px] tracking-[0.35em] uppercase text-indigo-bright">
            {heroLabel} - {tagline}
          </span>
        </div>

        <h1 className="hero-headline mb-8" aria-label={siteName}>
          {siteName.toUpperCase()}
        </h1>

        <div
          ref={lineRef}
          style={{
            opacity: 0,
            transform: 'translateY(12px)',
            transition: 'opacity 0.8s ease, transform 0.8s ease',
          }}
          className="flex flex-col gap-8 mt-4 max-w-4xl"
        >
          <p className="font-mono text-lg md:text-2xl text-muted tracking-tight">
            {tagline}
            <span
              className="inline-block w-[2px] h-[1.1em] bg-indigo ml-2 align-middle cursor-blink"
              aria-hidden="true"
            />
          </p>

          <p className="font-mono text-[13px] md:text-[14px] text-muted leading-relaxed max-w-2xl">
            {heroDescription}
          </p>

          <div className="flex flex-col sm:flex-row items-start gap-4">
            <Link
              href="/archive"
              className="font-mono text-[12px] tracking-[0.2em] uppercase px-6 py-3 bg-indigo text-raw-white hover:bg-indigo/80 transition-all rounded-brutal border border-indigo"
            >
              Browse Archive {'->'}
            </Link>
            <a
              href="#what-this-documents"
              className="font-mono text-[12px] tracking-[0.2em] uppercase px-6 py-3 border border-indigo/40 text-indigo-bright hover:bg-indigo/10 transition-all rounded-brutal"
            >
              How It Works
            </a>
          </div>
        </div>

        <div className="mt-16 flex items-center gap-6">
          <div className="flex-1 h-[1px] bg-indigo/15" />
          <span className="font-mono text-[10px] tracking-[0.4em] uppercase text-zinc-lighter">
            scroll to explore
          </span>
          <div className="w-16 h-[1px] bg-indigo/15" />
        </div>
      </div>
    </section>
  );
}

