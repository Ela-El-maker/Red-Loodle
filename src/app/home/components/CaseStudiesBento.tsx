'use client';

import React, { useEffect, useRef, useState } from 'react';
import AppImage from '@/components/ui/AppImage';

interface CaseStudy {
  id: string;
  index: string;
  title: string;
  system: string;
  metric: string;
  metricDetail: string;
  description: string;
  tools: string[];
  before: string;
  after: string;
  imageUrl: string;
  imageAlt: string;
  span: string; // tailwind col-span classes
}

const caseStudies: CaseStudy[] = [
{
  id: 'cs-1',
  index: '01',
  title: 'Payments API Reference Overhaul',
  system: 'Stripe-adjacent fintech · REST API · 47 endpoints',
  metric: '−62%',
  metricDetail: 'support tickets in 90 days',
  description:
  'The existing API docs were a single 12,000-word Confluence page with no code examples. Rebuilt as a structured OpenAPI 3.1 spec with endpoint-level guides, error code tables, and runnable curl examples for every auth flow.',
  tools: ['OpenAPI 3.1', 'Stoplight', 'Markdown', 'Git'],
  before: 'Single Confluence page · no code samples · 23% success rate on first auth attempt',
  after: 'Structured reference · 47 code examples · 89% success rate on first auth attempt',
  imageUrl: "/assets/images/no_image.png",
  imageAlt: 'Code editor showing API documentation with syntax highlighting and structured endpoints',
  span: 'col-span-2 md:col-span-2 lg:col-span-7'
},
{
  id: 'cs-2',
  index: '02',
  title: 'Developer Onboarding Portal',
  system: 'B2B SaaS · 12k developers · Q1 2024',
  metric: '12k',
  metricDetail: 'developers onboarded in Q1',
  description:
  'Designed and wrote the full onboarding documentation for a developer platform launching to 12,000 beta users. Zero-to-first-API-call in under 15 minutes, measured and validated.',
  tools: ['Docusaurus', 'MDX', 'Mermaid', 'GitHub Actions'],
  before: 'No onboarding docs · avg time-to-first-call: 4.2 hours · 34% drop-off',
  after: 'Structured portal · avg time-to-first-call: 11 minutes · 8% drop-off',
  imageUrl: "/assets/images/no_image.png",
  imageAlt: 'Developer documentation portal showing structured onboarding steps and code examples',
  span: 'col-span-2 md:col-span-1 lg:col-span-5'
},
{
  id: 'cs-3',
  index: '03',
  title: 'Microservices Architecture Guide',
  system: 'Platform team · 14 services · 6 engineering squads',
  metric: '−78%',
  metricDetail: 'cross-team clarification requests',
  description:
  'Six engineering squads were building against undocumented service contracts. Wrote the definitive internal architecture guide: service topology maps, data flow diagrams, and contract specs for every inter-service boundary.',
  tools: ['DITA', 'Confluence', 'Mermaid', 'Markdown'],
  before: 'Tribal knowledge · 14 Slack threads/day for arch questions · 3-week new-hire ramp',
  after: 'Authoritative guide · 2 Slack threads/day · 4-day new-hire ramp to first PR',
  imageUrl: "/assets/images/no_image.png",
  imageAlt: 'System architecture diagram showing microservices connections and data flow documentation',
  span: 'col-span-2 md:col-span-1 lg:col-span-5'
},
{
  id: 'cs-4',
  index: '04',
  title: 'CLI Tool Documentation Suite',
  system: 'DevOps toolchain · 200+ commands · internal + external',
  metric: '4.9/5',
  metricDetail: 'developer satisfaction score',
  description:
  'Full documentation suite for a CLI tool with 200+ commands — man pages, --help text, a searchable web reference, and a migration guide from v2 to v3. Rated highest-quality docs in company history by engineering survey.',
  tools: ['man pages', 'POSIX', 'MkDocs', 'Python'],
  before: '--help text was 2 lines per command · no migration guide · 40% support ticket rate on v3 launch',
  after: 'Structured man pages · full migration guide · 6% support ticket rate on v4 launch',
  imageUrl: "/assets/images/no_image.png",
  imageAlt: 'Terminal window showing well-formatted CLI documentation with command examples and flags',
  span: 'col-span-2 md:col-span-1 lg:col-span-7'
},
{
  id: 'cs-5',
  index: '05',
  title: 'SDK Integration Guide — 5 Languages',
  system: 'Developer platform · Python, JS, Go, Ruby, Java',
  metric: '3×',
  metricDetail: 'faster integration vs. prior SDK docs',
  description:
  'Wrote integration guides for five language SDKs from scratch: consistent structure, idiomatic code samples in each language, and a troubleshooting matrix covering the 40 most common integration errors.',
  tools: ['ReadMe', 'OpenAPI', 'Markdown', 'Stoplight'],
  before: 'Generic docs copy-pasted across languages · no idiomatic examples · avg integration: 3.4 days',
  after: 'Language-native guides · idiomatic samples · avg integration: 1.1 days',
  imageUrl: "/assets/images/no_image.png",
  imageAlt: 'Code samples showing SDK documentation across multiple programming languages with clear structure',
  span: 'col-span-2 md:col-span-1 lg:col-span-5'
}];


function CaseStudyCard({ cs, delay }: {cs: CaseStudy;delay: number;}) {
  const [expanded, setExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add('visible');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={cardRef}
      className={`bento-card cell-reveal ${cs.span} cursor-pointer group`}
      onClick={() => setExpanded(!expanded)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && setExpanded(!expanded)}
      aria-expanded={expanded}
      aria-label={`Case study: ${cs.title}`}>
      
      <div className="p-6 md:p-8 flex flex-col h-full">
        {/* Header row */}
        <div className="flex items-start justify-between mb-5">
          <span className="font-mono text-[11px] tracking-[0.3em] text-indigo-bright uppercase">
            [{cs.index}]
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-lighter uppercase group-hover:text-indigo-bright transition-colors">
            {expanded ? '− collapse' : '+ expand'}
          </span>
        </div>

        {/* Metric — always visible */}
        <div className="mb-4">
          <span className="font-mono text-4xl md:text-5xl font-bold text-indigo metric-glow leading-none block">
            {cs.metric}
          </span>
          <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted mt-1 block">
            {cs.metricDetail}
          </span>
        </div>

        <h3 className="font-mono text-base md:text-lg font-bold text-raw-white leading-snug mb-2">
          {cs.title}
        </h3>
        <p className="font-mono text-[11px] tracking-[0.1em] text-zinc-lighter mb-4">
          {cs.system}
        </p>

        {/* Tool badges */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {cs.tools.map((t) =>
          <span key={t} className="tool-badge">{t}</span>
          )}
        </div>

        {/* Expandable content */}
        <div
          style={{
            maxHeight: expanded ? '600px' : '0',
            overflow: 'hidden',
            transition: 'max-height 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
          }}>
          
          <div className="pt-4 border-t border-indigo/10 space-y-5">
            <p className="font-mono text-[13px] text-muted leading-relaxed">
              {cs.description}
            </p>

            {/* Before / After */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 bg-void/60 border border-zinc-light/30 rounded-brutal">
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-red-400 block mb-2">
                  before
                </span>
                <p className="font-mono text-[11px] text-muted leading-relaxed">{cs.before}</p>
              </div>
              <div className="p-4 bg-indigo/5 border border-indigo/20 rounded-brutal">
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-indigo-bright block mb-2">
                  after
                </span>
                <p className="font-mono text-[11px] text-muted leading-relaxed">{cs.after}</p>
              </div>
            </div>

            {/* Image */}
            <div className="rounded-brutal overflow-hidden border border-indigo/10 h-40">
              <AppImage
                src={cs.imageUrl}
                alt={cs.imageAlt}
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 opacity-70 hover:opacity-100" />
              
            </div>
          </div>
        </div>

        {/* Expand hint arrow */}
        <div className="mt-auto pt-4 flex justify-end">
          <span
            className="font-mono text-[10px] text-zinc-lighter group-hover:text-indigo-bright transition-colors"
            aria-hidden="true">
            
            {expanded ? '↑' : '↓'}
          </span>
        </div>
      </div>
    </div>);

}

export default function CaseStudiesBento() {
  return (
    <section
      id="work"
      className="px-6 py-24 max-w-7xl mx-auto"
      aria-label="Case Studies">
      
      <div className="flex items-end justify-between mb-10">
        <div>
          <div className="section-label mb-3">./work</div>
          <h2 className="font-mono text-2xl md:text-3xl font-bold text-raw-white">
            Selected case studies
          </h2>
        </div>
        <a
          id="samples"
          href="#"
          className="hidden md:flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-indigo-bright hover:text-raw-white transition-colors border-b border-indigo/30 pb-0.5 hover:border-raw-white/30">
          
          browse writing samples
          <span aria-hidden="true">→</span>
        </a>
      </div>

      {/* Row 1: cs-1 (7) + cs-2 (5) */}
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 mb-3">
        <CaseStudyCard cs={caseStudies[0]} delay={0} />
        <CaseStudyCard cs={caseStudies[1]} delay={120} />
      </div>

      {/* Row 2: cs-3 (5) + cs-4 (7) */}
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 mb-3">
        <CaseStudyCard cs={caseStudies[2]} delay={0} />
        <CaseStudyCard cs={caseStudies[3]} delay={120} />
      </div>

      {/* Row 3: cs-5 (5) + quote cell (7) */}
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-3">
        <CaseStudyCard cs={caseStudies[4]} delay={0} />

        {/* Inline quote */}
        <div className="bento-card cell-reveal col-span-2 lg:col-span-7 quote-card p-8 md:p-12 flex flex-col justify-center">
          <span className="font-mono text-5xl text-indigo leading-none mb-6" aria-hidden="true">"</span>
          <blockquote className="font-mono text-base md:text-xl text-raw-white leading-relaxed mb-8">
            Jordan rewrote our entire API reference in six weeks. Our support ticket volume dropped by 40%. 
            The docs are now the first thing we show in every sales demo.
          </blockquote>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-indigo/20 border border-indigo/30 flex items-center justify-center shrink-0">
              <span className="font-mono text-xs text-indigo-bright font-bold">MR</span>
            </div>
            <div>
              <p className="font-mono text-[12px] text-raw-white font-bold">Marcus Rivera</p>
              <p className="font-mono text-[11px] text-zinc-lighter">VP Engineering · Clearflow Payments</p>
            </div>
          </div>
        </div>
      </div>
    </section>);

}
