import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-indigo/10 py-10 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <span className="font-mono text-[11px] tracking-[0.2em] text-zinc-lighter uppercase">
          © 2026 RedLoodle — Felo Ela
        </span>

        <div className="flex items-center gap-8">
          {[
            { label: 'samples', href: '#samples' },
            { label: 'linkedin', href: '#' },
            { label: 'github', href: '#' },
          ]?.map((item) => (
            <a
              key={item?.label}
              href={item?.href}
              className="font-mono text-[11px] tracking-[0.2em] uppercase text-zinc-lighter hover:text-raw-white transition-colors"
            >
              {item?.label}
            </a>
          ))}
          <span className="text-zinc-lighter">·</span>
          <a
            href="#"
            className="font-mono text-[11px] tracking-[0.2em] uppercase text-zinc-lighter hover:text-raw-white transition-colors"
          >
            privacy
          </a>
          <span className="text-zinc-lighter">·</span>
          <a
            href="/admin"
            className="font-mono text-[11px] tracking-[0.2em] uppercase text-zinc-lighter hover:text-indigo-bright transition-colors"
          >
            admin
          </a>
        </div>
      </div>
    </footer>
  );
}