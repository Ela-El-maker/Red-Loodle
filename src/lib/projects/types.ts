export type ProjectStatus = 'Idea' | 'Planning' | 'Active' | 'Completed' | 'Paused' | 'Archived';
export type ProjectCategory = 'Design' | 'Code' | 'Writing' | 'Research' | 'Experiment';
export type VisibilityRule = 'Public' | 'Draft' | 'Private';

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
}

export interface DecisionCard {
  decision: string;
  why: string;
  alternative: string;
}

export interface Metric {
  value: string;
  label: string;
}

export interface Lesson {
  headline: string;
  explanation: string;
}

export interface TimelineEntry {
  date: string;
  type: 'Started' | 'Milestone' | 'Pivot' | 'Update' | 'Completed';
  title: string;
  description: string;
}

export interface VersionEntry {
  tag: string;
  date: string;
  note: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface WhatNext {
  plannedImprovements: string[];
  unresolvedIssues: string[];
  v2Ideas: string[];
}

export interface ProjectContentDocument {
  overview: string;
  objective: string;
  problem: string;
  process: string;
  decisions: string;
  outcome: string;
  lessons: string;
  processSteps: ProcessStep[];
  decisionCards: DecisionCard[];
  metrics: Metric[];
  timeline: TimelineEntry[];
  versions: VersionEntry[];
  whatNext: WhatNext;
  relatedSlugs: string[];
  gallery: GalleryImage[];
}

export interface ProjectSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  category: ProjectCategory;
  visibility: VisibilityRule;
  dateStarted: string;
  year: number;
  duration: string;
  role: string;
  tools: string[];
  coverImageUrl: string;
  liveUrl: string;
  repoUrl: string;
  caseStudyUrl: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetail extends ProjectSummary {
  content: ProjectContentDocument;
}

export interface ProjectAsset {
  id: string;
  projectId: string;
  key: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  kind: string;
  createdAt: string;
}

export interface AdminProjectAsset extends ProjectAsset {
  projectSlug: string;
  projectTitle: string;
}

export interface ProjectLookup {
  id: string;
  slug: string;
  title: string;
}

export interface ProjectFilters {
  status?: ProjectStatus;
  category?: ProjectCategory;
  visibility?: VisibilityRule;
  tool?: string;
  search?: string;
  year?: number;
  limit?: number;
}

export interface ProjectAssetFilters {
  projectId?: string;
  kind?: string;
  search?: string;
  limit?: number;
}

export interface UpsertProjectInput {
  slug: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  category: ProjectCategory;
  visibility: VisibilityRule;
  dateStarted?: string;
  year?: number;
  duration?: string;
  role?: string;
  tools: string[];
  coverImageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  caseStudyUrl?: string;
  content: ProjectContentDocument;
}

