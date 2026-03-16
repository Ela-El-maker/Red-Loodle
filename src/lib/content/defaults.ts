import type {
  AboutPageContentDocument,
  HomePageContentDocument,
} from '@/lib/content/types';

export const DEFAULT_HOME_PAGE_CONTENT: Omit<
  HomePageContentDocument,
  'createdAt' | 'updatedAt'
> = {
  heroLabel: 'project command center',
  heroDescription:
    'Redloodle is a living portfolio system that documents projects from idea to completion - capturing not just results, but goals, decisions, challenges, revisions, and lessons learned. It is not a gallery of finished work. It is a record of how the work happened and why. Every entry is a full project story, built in public, updated over time.',
  whatSectionTitle: 'What This Portfolio Documents',
  whatSectionDescription:
    'Most portfolios show output. Redloodle documents the full project journey - the thinking, the process, and the lessons - so the work speaks for itself.',
  pillars: [
    {
      id: '01',
      title: 'Process',
      description:
        'How the work happened. Research, drafts, wireframes, revisions, pivots, and milestones - captured as the project moves, not reconstructed after the fact.',
      items: [
        'Research and initial brief',
        'Drafts and iterations',
        'Tools and workflow',
        'Milestones and checkpoints',
        'Pivots and direction changes',
      ],
    },
    {
      id: '02',
      title: 'Decisions',
      description:
        'Why choices were made. Every significant decision gets a record - what the options were, what was chosen, and the reasoning behind it. No tribal knowledge, no guessing later.',
      items: [
        'Options considered',
        'Constraints and tradeoffs',
        'Reasoning behind choices',
        'What was rejected and why',
        'Dependencies and blockers',
      ],
    },
    {
      id: '03',
      title: 'Lessons',
      description:
        'What changed and what was learned. Honest reflection on what worked, what failed, what would be done differently - and how those lessons carry forward into the next project.',
      items: [
        'What worked well',
        'What failed or stalled',
        'What would change next time',
        'Unexpected outcomes',
        'Insights carried forward',
      ],
    },
  ],
  quoteText: 'The process is the product. Document it like you mean it.',
};

export const DEFAULT_ABOUT_PAGE_CONTENT: Omit<
  AboutPageContentDocument,
  'createdAt' | 'updatedAt'
> = {
  introLine: 'How I work. How I think. How I document.',
  principles: [
    {
      id: '01',
      title: 'Documentation-First',
      body: 'Document as you build, not after. The act of writing clarifies the thinking. If you cannot explain it while building it, you do not understand it yet.',
    },
    {
      id: '02',
      title: 'Process Over Polish',
      body: 'The journey matters as much as the result. A messy, honest process log is more valuable than a polished retrospective written three months later.',
    },
    {
      id: '03',
      title: 'Iteration Is Evidence',
      body: 'Showing change proves growth. Version history, pivots, and dead ends are not failures to hide - they are the most interesting parts of any project.',
    },
  ],
  docSteps: [
    {
      step: 'START',
      desc: 'Open a project entry. Write one sentence: what is this and why does it exist.',
    },
    {
      step: 'DEFINE',
      desc: 'Capture the problem statement, constraints, and success criteria before touching any tooling.',
    },
    {
      step: 'BUILD',
      desc: 'Work in the open. Log decisions as they happen - not reconstructed from memory.',
    },
    {
      step: 'CAPTURE',
      desc: 'Screenshot, record, annotate. Visual evidence of the process at every meaningful stage.',
    },
    {
      step: 'REFLECT',
      desc: 'Write a reflection entry. What worked, what did not, what you would do differently.',
    },
    {
      step: 'ARCHIVE',
      desc: 'Mark the project complete or paused. It lives in the archive - visible, searchable, permanent.',
    },
  ],
  tools: [
    'VS Code',
    'Figma',
    'Notion',
    'GitHub',
    'Next.js',
    'Tailwind CSS',
    'TypeScript',
    'Vercel',
    'Airtable',
    'Miro',
    'Docusaurus',
    'Linear',
    'Obsidian',
    'Loom',
    'Excalidraw',
  ],
  originParagraphOne:
    'Redloodle is a living documentation system, not a static portfolio. Most portfolios show you the finished thing. Redloodle shows you everything that happened before, during, and after - the decisions, the pivots, the lessons, and the dead ends.',
  originParagraphTwo:
    'It exists because I believe the process of building something is worth documenting as carefully as the output. Every project here is a record of how I think, not just what I shipped.',
};
