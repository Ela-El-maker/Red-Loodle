'use client';

interface QuoteBreatherProps {
  siteName: string;
  tagline: string;
  quoteText: string;
}

export default function QuoteBreather({
  siteName,
  tagline,
  quoteText,
}: QuoteBreatherProps) {
  return (
    <section className="px-6 py-24 max-w-7xl mx-auto" aria-label="Quote">
      <div className="border-l-2 border-indigo pl-8 md:pl-12">
        <blockquote className="font-mono text-xl md:text-2xl lg:text-3xl text-raw-white/80 leading-relaxed font-bold max-w-4xl">
          &ldquo;{quoteText}&rdquo;
        </blockquote>
        <cite className="font-mono text-[11px] tracking-[0.25em] uppercase text-indigo-bright mt-6 block not-italic">
          {`- ${siteName} - ${tagline}`}
        </cite>
      </div>
    </section>
  );
}

