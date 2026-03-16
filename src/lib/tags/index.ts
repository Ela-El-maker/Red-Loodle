import type { ProjectSummary } from '@/lib/projects/types';
import type { CSSProperties } from 'react';

export interface ToolBucket {
  tag: string;
  projects: ProjectSummary[];
  count: number;
}

export function buildToolIndex(projects: ProjectSummary[]): ToolBucket[] {
  const map = new Map<string, ProjectSummary[]>();

  for (const project of projects) {
    for (const tool of project.tools) {
      if (!map.has(tool)) {
        map.set(tool, []);
      }
      map.get(tool)?.push(project);
    }
  }

  return [...map.entries()]
    .map(([tag, tagProjects]) => ({
      tag,
      projects: tagProjects,
      count: tagProjects.length,
    }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function buildToolGridRows(index: ToolBucket[]): Array<[ToolBucket, ToolBucket | null]> {
  const rows: Array<[ToolBucket, ToolBucket | null]> = [];

  for (let i = 0; i < index.length; i += 2) {
    rows.push([index[i], index[i + 1] ?? null]);
  }

  return rows;
}

export function resolveToolTag(index: ToolBucket[], rawTool: string): string | null {
  const exact = index.find((bucket) => bucket.tag === rawTool);
  if (exact) return exact.tag;

  const normalized = rawTool.trim().toLowerCase();
  const insensitive = index.find((bucket) => bucket.tag.toLowerCase() === normalized);
  return insensitive?.tag ?? null;
}

function hashTag(tag: string): number {
  let hash = 0;
  for (let i = 0; i < tag.length; i += 1) {
    hash = (hash * 31 + tag.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getScatterToolIndex(index: ToolBucket[]): ToolBucket[] {
  return [...index].sort((a, b) => hashTag(a.tag) - hashTag(b.tag));
}

export function getScatterChipStyle(tag: string): CSSProperties {
  const hash = hashTag(tag);
  const width = 124 + (hash % 6) * 10;
  const offsetX = (hash % 7) - 3;
  const offsetY = ((hash >> 3) % 5) - 2;

  return {
    width: `${width}px`,
    transform: `translate(${offsetX}px, ${offsetY}px)`,
  };
}
