export type SeedReflectionTagType = 'project' | 'category' | 'topic';
export type SeedReflectionVisibility = 'Public' | 'Private';

export interface SeedReflectionEntry {
  id: string;
  date: string;
  title: string;
  body: string;
  tag: string;
  tagType: SeedReflectionTagType;
  tagHref?: string;
  visibility: SeedReflectionVisibility;
}

export const SEED_REFLECTIONS: SeedReflectionEntry[] = [
  {
    id: 'r-005',
    date: '2025-03-07',
    title: 'The documentation habit only works if the cost is near zero',
    body: 'I keep noticing that I document well when the friction is low and skip it entirely when it feels like a separate task. The projects where I wrote the most useful notes were the ones where I was already writing - in a brief, in a decision log, in a Notion page. The lesson is not "document more" - it is "make documentation the default output of the work, not an extra step after it." Redloodle is an attempt to build that habit into the system itself.',
    tag: 'REDLOODLE',
    tagType: 'project',
    tagHref: '/archive/redloodle-portfolio',
    visibility: 'Public',
  },
  {
    id: 'r-004',
    date: '2025-02-18',
    title: 'I keep choosing tools before I understand the problem',
    body: 'Looking back at the CLI tool experiment and the early stages of the API docs overhaul, I picked the implementation approach before I had fully mapped the problem. In both cases, I had to backtrack. The pattern is consistent: I get excited about a solution and start building before the problem is fully defined. The fix is not more planning - it is a forcing function. I now write a one-paragraph problem statement before touching any tooling. If I cannot write it clearly, I do not know the problem well enough yet.',
    tag: 'PROCESS',
    tagType: 'topic',
    visibility: 'Public',
  },
  {
    id: 'r-003',
    date: '2025-01-30',
    title: 'Paused projects are not failures - they are open questions',
    body: 'The CLI tool experiment is sitting at 60% parse accuracy and I have not touched it in two months. I used to feel bad about paused projects. Now I think of them differently: a paused project is a documented open question. I know exactly where it stopped, why it stopped, and what the next decision point is. That is more valuable than either abandoning it silently or forcing it to completion before it is ready. The archive is for all of it - finished, paused, and abandoned.',
    tag: 'CLI TOOL EXPERIMENT',
    tagType: 'project',
    tagHref: '/archive/cli-tool-experiment',
    visibility: 'Public',
  },
  {
    id: 'r-002',
    date: '2024-12-10',
    title:
      'Audit work reveals what everyone already knows but no one has said out loud',
    body: 'The design system audit was technically about finding inconsistencies and accessibility failures. But the most useful thing it produced was a shared vocabulary for problems the team already knew existed. The 60-page report was not news to anyone - it was permission to act. I have noticed this pattern in every audit I have done: the value is not the discovery, it is the documentation that makes the known problem undeniable. Write it down, give it a severity rating, and suddenly it becomes a roadmap item.',
    tag: 'DESIGN SYSTEM AUDIT',
    tagType: 'project',
    tagHref: '/archive/design-system-audit',
    visibility: 'Public',
  },
  {
    id: 'r-001',
    date: '2024-11-05',
    title: 'Information architecture is the hardest part of every project',
    body: 'Whether it is a knowledge base migration, an API reference overhaul, or a portfolio system - the hardest decisions are always about structure, not content. What goes where, what gets its own page, what gets merged, what gets cut. I have never once regretted spending more time on the IA before writing a single word. I have frequently regretted skipping it. The taxonomy is the product. Everything else is execution.',
    tag: 'WRITING',
    tagType: 'category',
    visibility: 'Public',
  },
];
