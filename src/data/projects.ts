export interface Project {
  id: string;
  title: string;
  summary: string;
  status: 'Idea' | 'Planning' | 'Active' | 'Completed' | 'Paused' | 'Archived';
  category: 'Design' | 'Code' | 'Writing' | 'Research' | 'Experiment';
  dateStarted: string;
  year: number;
  tools: string[];
}

export const ALL_PROJECTS: Project[] = [
  {
    id: 'redloodle-portfolio',
    title: 'REDLOODLE',
    summary: 'Documentation-first personal portfolio system built to archive every project from idea to completion.',
    status: 'Active',
    category: 'Design',
    dateStarted: '2025-01',
    year: 2025,
    tools: ['Next.js', 'TypeScript', 'Tailwind'],
  },
  {
    id: 'api-docs-overhaul',
    title: 'API DOCS OVERHAUL',
    summary: 'Full restructure of a REST API reference — from scattered wiki pages to a versioned, searchable doc system.',
    status: 'Completed',
    category: 'Writing',
    dateStarted: '2024-09',
    year: 2024,
    tools: ['Docusaurus', 'Markdown', 'OpenAPI'],
  },
  {
    id: 'design-system-audit',
    title: 'DESIGN SYSTEM AUDIT',
    summary: 'Audited a mid-size SaaS design system for consistency gaps, accessibility failures, and undocumented patterns.',
    status: 'Completed',
    category: 'Research',
    dateStarted: '2024-06',
    year: 2024,
    tools: ['Figma', 'Notion', 'WCAG 2.1'],
  },
  {
    id: 'cli-tool-experiment',
    title: 'CLI TOOL EXPERIMENT',
    summary: 'Experimental command-line tool for auto-generating changelog entries from commit messages and PR descriptions.',
    status: 'Paused',
    category: 'Experiment',
    dateStarted: '2024-11',
    year: 2024,
    tools: ['Node.js', 'Commander.js', 'Git'],
  },
  {
    id: 'onboarding-flow-redesign',
    title: 'ONBOARDING FLOW REDESIGN',
    summary: 'Redesigned a 12-step onboarding sequence for a B2B SaaS product — reduced drop-off by mapping cognitive load per step.',
    status: 'Completed',
    category: 'Design',
    dateStarted: '2023-08',
    year: 2023,
    tools: ['Figma', 'Miro', 'Hotjar'],
  },
  {
    id: 'knowledge-base-migration',
    title: 'KNOWLEDGE BASE MIGRATION',
    summary: 'Migrated 300+ legacy help articles from Zendesk to Intercom — restructured taxonomy, rewrote 40% of content.',
    status: 'Archived',
    category: 'Writing',
    dateStarted: '2023-03',
    year: 2023,
    tools: ['Intercom', 'Zendesk', 'Airtable'],
  },
  {
    id: 'content-ops-playbook',
    title: 'CONTENT OPS PLAYBOOK',
    summary: 'Designing a repeatable content operations framework for async-first teams — templates, workflows, and governance.',
    status: 'Planning',
    category: 'Writing',
    dateStarted: '2025-02',
    year: 2025,
    tools: ['Notion', 'Airtable', 'Figma'],
  },
  {
    id: 'ux-pattern-library',
    title: 'UX PATTERN LIBRARY',
    summary: 'A personal reference library of annotated UX patterns — interaction models, edge cases, and anti-patterns.',
    status: 'Idea',
    category: 'Research',
    dateStarted: '2025-03',
    year: 2025,
    tools: ['Figma', 'Notion'],
  },
];
