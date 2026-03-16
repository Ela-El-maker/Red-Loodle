'use client';

import React, { useEffect, useRef, useState } from 'react';

const checklistItems = [
  'Is every endpoint covered with a working code example?',
  'Can a developer reach their first successful API call in < 15 minutes?',
  'Are error codes documented with resolution steps?',
  'Is the doc site versioned and searchable?',
  'Do your SDK guides use idiomatic code per language?',
  'Is there a migration guide for every major version bump?',
  'Are internal architecture decisions documented for new engineers?',
  'Can support answer 80% of tickets using docs alone?',
];

export default function AuditChecklistCTA() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cells = entry.target.querySelectorAll('.cell-reveal');
            cells.forEach((cell, i) => {
              setTimeout(() => cell.classList.add('visible'), i * 100);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('valid work email required');
      return;
    }
    setError('');
    setSubmitted(true);
    // Backend integration point: send email to mailing list / CRM
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="px-6 py-24 max-w-7xl mx-auto"
      aria-label="Documentation Audit Checklist"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Left: checklist preview */}
        <div className="bento-card cell-reveal lg:col-span-7 p-8 md:p-10">
          <div className="section-label mb-6">./audit_checklist.md</div>
          <h2 className="font-mono text-xl md:text-2xl font-bold text-raw-white mb-2">
            Is your documentation actually working?
          </h2>
          <p className="font-mono text-[13px] text-muted mb-8 leading-relaxed">
            8 diagnostic questions I run against every doc set before starting an engagement. 
            If you can't answer yes to 6+, your docs are costing you support hours.
          </p>

          <div className="space-y-3">
            {checklistItems.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-brutal border border-zinc-light/20 hover:border-indigo/20 transition-colors group"
              >
                <span
                  className="font-mono text-[10px] text-zinc-lighter group-hover:text-indigo-bright transition-colors mt-0.5 shrink-0"
                >
                  [{String(i + 1).padStart(2, '0')}]
                </span>
                <span className="font-mono text-[12px] text-muted group-hover:text-raw-white/80 transition-colors leading-snug">
                  {item}
                </span>
                {/* Blurred hint that more exists */}
                {i >= 5 && !submitted && (
                  <div className="ml-auto shrink-0">
                    <span className="font-mono text-[10px] text-indigo-bright">locked</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: CTA form */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Form card */}
          <div className="bento-card cell-reveal p-8 md:p-10 border-indigo/25 flex-1">
            {submitted ? (
              <div className="flex flex-col items-start justify-center h-full gap-6">
                <div className="w-10 h-10 rounded-full bg-indigo/20 border border-indigo/30 flex items-center justify-center">
                  <span className="font-mono text-indigo-bright text-lg">✓</span>
                </div>
                <div>
                  <p className="font-mono text-base font-bold text-raw-white mb-2">
                    Checklist sent.
                  </p>
                  <p className="font-mono text-[12px] text-muted leading-relaxed">
                    Check your inbox. The full 24-point audit framework lands within 2 minutes.
                  </p>
                </div>
                <a
                  href="#work"
                  className="font-mono text-[11px] tracking-[0.2em] uppercase text-indigo-bright hover:text-raw-white transition-colors border-b border-indigo/30 pb-0.5"
                >
                  ← back to case studies
                </a>
              </div>
            ) : (
              <>
                <div className="section-label mb-5">download_checklist</div>
                <h3 className="font-mono text-lg font-bold text-raw-white mb-3">
                  Get the Documentation Audit Checklist
                </h3>
                <p className="font-mono text-[12px] text-muted leading-relaxed mb-8">
                  24 diagnostic questions. Free. No sequence, no drip. 
                  Just the framework I use with every new client.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="work-email"
                      className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-lighter block mb-2"
                    >
                      work email
                    </label>
                    <input
                      id="work-email"
                      type="email"
                      className="cta-input"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-describedby={error ? 'email-error' : undefined}
                    />
                    {error && (
                      <p
                        id="email-error"
                        className="font-mono text-[11px] text-red-400 mt-2"
                        role="alert"
                      >
                        ↳ {error}
                      </p>
                    )}
                  </div>
                  <button type="submit" className="cta-btn w-full">
                    Download Checklist →
                  </button>
                  <p className="font-mono text-[10px] text-zinc-lighter text-center">
                    No spam. Unsubscribe any time. Work email only.
                  </p>
                </form>
              </>
            )}
          </div>

          {/* Secondary CTA */}
          <div className="bento-card cell-reveal p-6 flex items-center justify-between group hover:border-indigo/40">
            <div>
              <p className="font-mono text-[13px] font-bold text-raw-white mb-1">
                Browse writing samples
              </p>
              <p className="font-mono text-[11px] text-muted">
                Full-length hosted docs · live examples
              </p>
            </div>
            <a
              href="#"
              className="font-mono text-[11px] tracking-[0.15em] uppercase px-4 py-3 border border-indigo/30 text-indigo-bright hover:bg-indigo/10 transition-all rounded-brutal shrink-0 ml-4"
              aria-label="Browse writing samples"
            >
              browse →
            </a>
          </div>

          {/* Availability card */}
          <div className="bento-card cell-reveal p-6 border-l-2 border-l-indigo">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-2 h-2 rounded-full bg-green-400 cursor-blink" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-green-400">
                available q2 2026
              </span>
            </div>
            <p className="font-mono text-[12px] text-muted leading-relaxed">
              Currently accepting 1–2 new contract engagements. Typical engagement: 6–16 weeks.
            </p>
            <a
              href="mailto:jordan@redloodle.docs"
              className="font-mono text-[11px] tracking-[0.15em] uppercase text-indigo-bright hover:text-raw-white transition-colors mt-3 inline-block"
            >
              jordan@redloodle.docs →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
