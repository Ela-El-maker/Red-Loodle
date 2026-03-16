'use client';

import { useEffect, useRef } from 'react';
import type { HomePillar } from '@/lib/content/types';

interface WhatThisDocumentsProps {
  title: string;
  description: string;
  pillars: HomePillar[];
}

export default function WhatThisDocuments({
  title,
  description,
  pillars,
}: WhatThisDocumentsProps) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cells = entry.target.querySelectorAll('.cell-reveal');
            cells.forEach((cell, index) => {
              setTimeout(() => cell.classList.add('visible'), index * 120);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="what-this-documents"
      ref={sectionRef}
      className="px-6 py-24 max-w-7xl mx-auto"
      aria-label="What This Portfolio Documents"
    >
      <div className="mb-12">
        <div className="section-label mb-3">./system</div>
        <h2 className="font-mono text-2xl md:text-3xl font-bold text-raw-white mb-4">
          {title}
        </h2>
        <p className="font-mono text-[13px] text-muted leading-relaxed max-w-2xl">
          {description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {pillars.map((pillar, index) => (
          <div
            key={pillar.id}
            className="bento-card cell-reveal p-8 flex flex-col gap-6"
            style={{ animationDelay: `${index * 120}ms` }}
          >
            <div>
              <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-indigo-bright block mb-3">
                [{pillar.id}]
              </span>
              <h3 className="font-mono text-xl md:text-2xl font-bold text-raw-white">
                {pillar.title}
              </h3>
            </div>

            <p className="font-mono text-[12px] text-muted leading-relaxed">
              {pillar.description}
            </p>

            <div className="space-y-2 mt-auto">
              {pillar.items.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="text-indigo font-mono text-sm mt-0.5 shrink-0">{'>'}</span>
                  <span className="font-mono text-[11px] text-raw-white/70 leading-snug">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

