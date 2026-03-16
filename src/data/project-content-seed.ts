import type { ProjectContentDocument } from '../lib/projects/types';

export const DEFAULT_PROJECT_CONTENT: ProjectContentDocument = {
  overview: '',
  objective: '',
  problem: '',
  process: '',
  decisions: '',
  outcome: '',
  lessons: '',
  processSteps: [],
  decisionCards: [],
  metrics: [],
  timeline: [],
  versions: [],
  whatNext: {
    plannedImprovements: [],
    unresolvedIssues: [],
    v2Ideas: [],
  },
  relatedSlugs: [],
  gallery: [],
};

export const PROJECT_CONTENT_SEED: Record<string, ProjectContentDocument> = {
  'redloodle-portfolio': {
    ...DEFAULT_PROJECT_CONTENT,
    overview:
      'Redloodle is a documentation-first portfolio where every project captures process, decisions, and outcomes.',
    objective:
      'Create a repeatable project documentation system that shows how work is done, not only final deliverables.',
    problem:
      'Traditional portfolios hide the process and make it hard to evaluate problem-solving and decision quality.',
    process:
      'Define content model, build archive and detail pages, then iterate by documenting real projects.',
    decisions:
      'Prioritized a schema that supports rich section content while preserving filterable core metadata.',
    outcome:
      'Delivered a living archive architecture that can scale with projects and reflections over time.',
    lessons:
      'Documentation habits stick when entry friction is low and structure is consistent.',
    whatNext: {
      plannedImprovements: ['Add revision history', 'Add media upload workflow'],
      unresolvedIssues: ['Automate timeline extraction'],
      v2Ideas: ['Project analytics dashboard'],
    },
  },
};

