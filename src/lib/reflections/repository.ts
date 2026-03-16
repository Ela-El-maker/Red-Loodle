import {
  Prisma,
  Reflection as DbReflection,
  ReflectionTagType as DbReflectionTagType,
  ReflectionVisibility as DbReflectionVisibility,
} from '@prisma/client';

import { prisma } from '@/lib/prisma';
import type {
  ReflectionEntry,
  ReflectionFilters,
  ReflectionTagType,
  ReflectionVisibility,
  UpsertReflectionInput,
} from '@/lib/reflections/types';

const tagToDb: Record<ReflectionTagType, DbReflectionTagType> = {
  project: 'PROJECT',
  category: 'CATEGORY',
  topic: 'TOPIC',
};

const tagFromDb: Record<DbReflectionTagType, ReflectionTagType> = {
  PROJECT: 'project',
  CATEGORY: 'category',
  TOPIC: 'topic',
};

const visibilityToDb: Record<ReflectionVisibility, DbReflectionVisibility> = {
  Public: 'PUBLIC',
  Private: 'PRIVATE',
};

const visibilityFromDb: Record<DbReflectionVisibility, ReflectionVisibility> = {
  PUBLIC: 'Public',
  PRIVATE: 'Private',
};

function mapReflection(row: DbReflection): ReflectionEntry {
  return {
    id: row.id,
    date: row.date,
    title: row.title,
    body: row.body,
    tag: row.tag,
    tagType: tagFromDb[row.tagType],
    tagHref: row.tagHref ?? undefined,
    visibility: visibilityFromDb[row.visibility],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function applyFilters(
  filters: ReflectionFilters | undefined,
  publicOnly: boolean
): Prisma.ReflectionWhereInput {
  const where: Prisma.ReflectionWhereInput = {};

  if (publicOnly) {
    where.visibility = 'PUBLIC';
  }

  if (!filters) return where;

  if (filters.tagType) where.tagType = tagToDb[filters.tagType];
  if (filters.visibility && !publicOnly) {
    where.visibility = visibilityToDb[filters.visibility];
  }
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { body: { contains: filters.search, mode: 'insensitive' } },
      { tag: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  return where;
}

export async function getAdminReflectionList(
  filters?: ReflectionFilters
): Promise<ReflectionEntry[]> {
  const rows = await prisma.reflection.findMany({
    where: applyFilters(filters, false),
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    take: filters?.limit,
  });
  return rows.map(mapReflection);
}

export async function getAdminReflectionById(
  id: string
): Promise<ReflectionEntry | null> {
  const row = await prisma.reflection.findUnique({ where: { id } });
  return row ? mapReflection(row) : null;
}

export async function getPublicReflectionList(
  filters?: ReflectionFilters
): Promise<ReflectionEntry[]> {
  const rows = await prisma.reflection.findMany({
    where: applyFilters(filters, true),
    orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }, { date: 'desc' }],
    take: filters?.limit,
  });
  return rows.map(mapReflection);
}

export async function createReflection(
  input: UpsertReflectionInput,
  actorId: string
): Promise<ReflectionEntry> {
  const created = await prisma.reflection.create({
    data: {
      date: input.date,
      title: input.title,
      body: input.body,
      tag: input.tag.trim().toUpperCase(),
      tagType: tagToDb[input.tagType],
      tagHref: input.tagHref,
      visibility: visibilityToDb[input.visibility],
      createdById: actorId,
      updatedById: actorId,
    },
  });
  return mapReflection(created);
}

export async function updateReflection(
  reflectionId: string,
  input: UpsertReflectionInput,
  actorId: string
): Promise<ReflectionEntry> {
  const updated = await prisma.reflection.update({
    where: { id: reflectionId },
    data: {
      date: input.date,
      title: input.title,
      body: input.body,
      tag: input.tag.trim().toUpperCase(),
      tagType: tagToDb[input.tagType],
      tagHref: input.tagHref,
      visibility: visibilityToDb[input.visibility],
      updatedById: actorId,
    },
  });
  return mapReflection(updated);
}

export async function setReflectionVisibility(
  reflectionId: string,
  visibility: ReflectionVisibility,
  actorId: string
): Promise<ReflectionEntry> {
  const updated = await prisma.reflection.update({
    where: { id: reflectionId },
    data: {
      visibility: visibilityToDb[visibility],
      updatedById: actorId,
    },
  });
  return mapReflection(updated);
}

export async function deleteReflection(
  reflectionId: string
): Promise<{ id: string }> {
  const existing = await prisma.reflection.findUnique({
    where: { id: reflectionId },
    select: { id: true },
  });
  if (!existing) {
    throw new Error('Reflection not found.');
  }

  await prisma.reflection.delete({ where: { id: reflectionId } });
  return existing;
}
