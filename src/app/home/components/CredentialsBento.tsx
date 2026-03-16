'use client';

import React, { useEffect, useRef } from 'react';

const stats = [
  { value: '8+', label: 'years writing\ntechnical docs' },
  { value: '40k+', label: 'developers\nonboarded' },
  { value: '127', label: 'doc sets\nshipped' },
  { value: '94%', label: 'client\nretention' },
];

const tools = [
  'Markdown', 'DITA', 'OpenAPI', 'Docusaurus',
  'Confluence', 'Stoplight', 'ReadMe', 'Git',
  'Swagger', 'MkDocs',
];

const specialisms = [
  'REST API reference docs',
  'Microservices architecture guides',
  'Developer onboarding flows',
  'SDK integration guides',
  'CLI tool documentation',
  'Internal runbooks & SOPs',
];

export default function CredentialsBento() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cells = entry.target.querySelectorAll('.cell-reveal');
            cells.forEach((cell, i) => {
              setTimeout(() => {
                cell.classList.add('visible');
              }, i * 80);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef?.current) observer?.observe(sectionRef?.current);
    return () => observer?.disconnect();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="px-6 py-24 max-w-7xl mx-auto"
      aria-label="Credentials"
    >
      <div className="section-label mb-10">./credentials</div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-3">
        {/* Stats — 4 cells each 3 cols on lg */}
        {stats?.map((stat, i) => (
          <div
            key={stat?.value}
            className="bento-card cell-reveal col-span-1 md:col-span-1 lg:col-span-3 p-6 flex flex-col justify-between min-h-[140px]"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span
              className="font-mono text-5xl md:text-6xl font-bold text-indigo metric-glow leading-none"
            >
              {stat?.value}
            </span>
            <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted whitespace-pre-line mt-3">
              {stat?.label}
            </span>
          </div>
        ))}

        {/* Specialisms — spans 8 cols */}
        <div className="bento-card cell-reveal col-span-2 md:col-span-3 lg:col-span-8 p-8">
          <span className="section-label block mb-6">specialisms</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {specialisms?.map((s) => (
              <div key={s} className="flex items-start gap-3">
                <span className="text-indigo font-mono text-sm mt-0.5 shrink-0">›</span>
                <span className="font-mono text-[13px] text-raw-white/80 leading-snug">{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tools — spans 4 cols */}
        <div className="bento-card cell-reveal col-span-2 md:col-span-1 lg:col-span-4 p-8">
          <span className="section-label block mb-6">toolchain</span>
          <div className="flex flex-wrap gap-2">
            {tools?.map((t) => (
              <span key={t} className="tool-badge">{t}</span>
            ))}
          </div>
        </div>

        {/* Bio cell — full width on mobile, 12 on lg */}
        <div className="bento-card cell-reveal col-span-2 md:col-span-4 lg:col-span-12 p-8 border-l-2 border-l-indigo">
          <p className="font-mono text-[13px] text-muted leading-relaxed max-w-4xl">
            <span className="text-raw-white">$ whoami</span>
            {' '}— I write documentation that engineers trust and developers bookmark. 
            Eight years embedded in engineering teams at Series B startups and Fortune 500s, 
            I treat docs as a product: versioned, tested, and shipped with the same rigor as code. 
            If your team can't find the answer in the docs in under 90 seconds, the docs are broken.
          </p>
        </div>
      </div>
    </section>
  );
}