import type { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';

export const metadata: Metadata = {
  title: '404 - Page Not Found',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function NotFound() {
  return (
    <div className="relative bg-void min-h-screen scanlines flex items-center justify-center px-6">
      <div className="noise-overlay" aria-hidden="true" />

      <div className="relative z-10 max-w-2xl w-full">
        <div className="mb-6">
          <span
            className="font-mono font-extrabold text-indigo-bright leading-none block"
            style={{ fontSize: 'clamp(5rem, 20vw, 10rem)', letterSpacing: '-0.05em' }}
          >
            404
          </span>
        </div>

        <h1 className="font-mono font-bold text-raw-white text-xl sm:text-2xl tracking-[0.15em] uppercase mb-4">
          PAGE NOT FOUND
        </h1>

        <p className="font-mono text-muted text-sm tracking-wide leading-7 mb-10">
          This project doesn&apos;t exist. Or it was archived. Or it never shipped.
        </p>

        <div className="bg-zinc/20 border border-indigo/15 p-5 mb-10 font-mono text-xs leading-6">
          <div className="flex items-center gap-2 mb-3 border-b border-indigo/10 pb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
            <span className="text-zinc-lighter ml-2 tracking-[0.15em]">redloodle - error_trace</span>
          </div>
          <div className="space-y-1">
            <p className="text-zinc-lighter">
              <span className="text-indigo-bright">$</span> resolving route...
            </p>
            <p className="text-zinc-lighter">
              <span className="text-amber-400">warn</span> Route &apos;/[slug]&apos; resolved to null
            </p>
            <p className="text-zinc-lighter">
              <span className="text-red-400">error</span> Error: route &apos;/[slug]&apos; resolved to null
            </p>
            <p className="text-zinc-lighter">        at Router.resolve (router.js:142)</p>
            <p className="text-zinc-lighter">        at PageLoader.loadPage (loader.js:89)</p>
            <p className="text-muted/40">        ...</p>
            <p className="text-zinc-lighter">
              <span className="text-indigo-bright">-&gt;</span> Falling back to 404 handler
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/archive"
            className="font-mono text-[12px] tracking-[0.2em] uppercase px-6 py-3 border border-indigo/40 text-indigo-bright hover:bg-indigo/10 transition-all duration-200 inline-flex items-center gap-2"
          >
            <span>&lt;-</span> Back to Archive
          </Link>
          <Link
            href="/home"
            className="font-mono text-[12px] tracking-[0.2em] uppercase px-6 py-3 border border-zinc-light/40 text-muted hover:border-indigo/40 hover:text-raw-white transition-all duration-200 inline-flex items-center gap-2"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
