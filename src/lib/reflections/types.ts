export type ReflectionTagType = 'project' | 'category' | 'topic';
export type ReflectionVisibility = 'Public' | 'Private';

export interface ReflectionEntry {
  id: string;
  date: string;
  title: string;
  body: string;
  tag: string;
  tagType: ReflectionTagType;
  tagHref?: string;
  visibility: ReflectionVisibility;
  createdAt: string;
  updatedAt: string;
}

export interface ReflectionFilters {
  tagType?: ReflectionTagType;
  visibility?: ReflectionVisibility;
  search?: string;
  limit?: number;
}

export interface UpsertReflectionInput {
  date: string;
  title: string;
  body: string;
  tag: string;
  tagType: ReflectionTagType;
  tagHref?: string;
  visibility: ReflectionVisibility;
}
