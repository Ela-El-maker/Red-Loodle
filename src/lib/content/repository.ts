import type { Prisma } from '@prisma/client';

import {
  DEFAULT_ABOUT_PAGE_CONTENT,
  DEFAULT_HOME_PAGE_CONTENT,
} from '@/lib/content/defaults';
import type {
  AboutDocStep,
  AboutPageContentDocument,
  AboutPrinciple,
  HomePageContentDocument,
  HomePillar,
} from '@/lib/content/types';
import { prisma } from '@/lib/prisma';

const DEFAULT_ID = 'default';
const FALLBACK_CREATED_AT = new Date(0).toISOString();

function asPrismaJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function ensureString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function normalizePillars(raw: unknown): HomePillar[] {
  if (!Array.isArray(raw)) return DEFAULT_HOME_PAGE_CONTENT.pillars;
  return raw
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null;
      const value = item as Record<string, unknown>;
      const items = Array.isArray(value.items)
        ? value.items.filter((entry): entry is string => typeof entry === 'string')
        : [];
      return {
        id: ensureString(value.id, String(index + 1).padStart(2, '0')),
        title: ensureString(value.title),
        description: ensureString(value.description),
        items,
      };
    })
    .filter((item): item is HomePillar => Boolean(item));
}

function normalizeHomeContent(row: {
  content: unknown;
  createdAt?: Date;
  updatedAt?: Date;
}): HomePageContentDocument {
  const value = row.content && typeof row.content === 'object' ? row.content : {};
  return {
    heroLabel: ensureString(
      (value as { heroLabel?: unknown }).heroLabel,
      DEFAULT_HOME_PAGE_CONTENT.heroLabel
    ),
    heroDescription: ensureString(
      (value as { heroDescription?: unknown }).heroDescription,
      DEFAULT_HOME_PAGE_CONTENT.heroDescription
    ),
    whatSectionTitle: ensureString(
      (value as { whatSectionTitle?: unknown }).whatSectionTitle,
      DEFAULT_HOME_PAGE_CONTENT.whatSectionTitle
    ),
    whatSectionDescription: ensureString(
      (value as { whatSectionDescription?: unknown }).whatSectionDescription,
      DEFAULT_HOME_PAGE_CONTENT.whatSectionDescription
    ),
    pillars: normalizePillars((value as { pillars?: unknown }).pillars),
    quoteText: ensureString(
      (value as { quoteText?: unknown }).quoteText,
      DEFAULT_HOME_PAGE_CONTENT.quoteText
    ),
    createdAt: row.createdAt?.toISOString() ?? FALLBACK_CREATED_AT,
    updatedAt: row.updatedAt?.toISOString() ?? new Date().toISOString(),
  };
}

function normalizePrinciples(raw: unknown): AboutPrinciple[] {
  if (!Array.isArray(raw)) return DEFAULT_ABOUT_PAGE_CONTENT.principles;
  return raw
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null;
      const value = item as Record<string, unknown>;
      return {
        id: ensureString(value.id, String(index + 1).padStart(2, '0')),
        title: ensureString(value.title),
        body: ensureString(value.body),
      };
    })
    .filter((item): item is AboutPrinciple => Boolean(item));
}

function normalizeDocSteps(raw: unknown): AboutDocStep[] {
  if (!Array.isArray(raw)) return DEFAULT_ABOUT_PAGE_CONTENT.docSteps;
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const value = item as Record<string, unknown>;
      return {
        step: ensureString(value.step),
        desc: ensureString(value.desc),
      };
    })
    .filter((item): item is AboutDocStep => Boolean(item));
}

function normalizeTools(raw: unknown): string[] {
  if (!Array.isArray(raw)) return DEFAULT_ABOUT_PAGE_CONTENT.tools;
  return raw.filter((item): item is string => typeof item === 'string');
}

function normalizeAboutContent(row: {
  content: unknown;
  createdAt?: Date;
  updatedAt?: Date;
}): AboutPageContentDocument {
  const value = row.content && typeof row.content === 'object' ? row.content : {};
  return {
    introLine: ensureString(
      (value as { introLine?: unknown }).introLine,
      DEFAULT_ABOUT_PAGE_CONTENT.introLine
    ),
    principles: normalizePrinciples((value as { principles?: unknown }).principles),
    docSteps: normalizeDocSteps((value as { docSteps?: unknown }).docSteps),
    tools: normalizeTools((value as { tools?: unknown }).tools),
    originParagraphOne: ensureString(
      (value as { originParagraphOne?: unknown }).originParagraphOne,
      DEFAULT_ABOUT_PAGE_CONTENT.originParagraphOne
    ),
    originParagraphTwo: ensureString(
      (value as { originParagraphTwo?: unknown }).originParagraphTwo,
      DEFAULT_ABOUT_PAGE_CONTENT.originParagraphTwo
    ),
    createdAt: row.createdAt?.toISOString() ?? FALLBACK_CREATED_AT,
    updatedAt: row.updatedAt?.toISOString() ?? new Date().toISOString(),
  };
}

export async function getHomePageContent(): Promise<HomePageContentDocument> {
  const row = await prisma.homePageContent.findUnique({ where: { id: DEFAULT_ID } });
  if (!row) {
    return normalizeHomeContent({
      content: DEFAULT_HOME_PAGE_CONTENT,
    });
  }
  return normalizeHomeContent(row);
}

export async function saveHomePageContent(
  content: Omit<HomePageContentDocument, 'createdAt' | 'updatedAt'>,
  actorId?: string
): Promise<HomePageContentDocument> {
  const upserted = await prisma.homePageContent.upsert({
    where: { id: DEFAULT_ID },
    create: {
      id: DEFAULT_ID,
      content: asPrismaJson(content),
      updatedById: actorId,
    },
    update: {
      content: asPrismaJson(content),
      updatedById: actorId,
    },
  });
  return normalizeHomeContent(upserted);
}

export async function getAboutPageContent(): Promise<AboutPageContentDocument> {
  const row = await prisma.aboutPageContent.findUnique({ where: { id: DEFAULT_ID } });
  if (!row) {
    return normalizeAboutContent({
      content: DEFAULT_ABOUT_PAGE_CONTENT,
    });
  }
  return normalizeAboutContent(row);
}

export async function saveAboutPageContent(
  content: Omit<AboutPageContentDocument, 'createdAt' | 'updatedAt'>,
  actorId?: string
): Promise<AboutPageContentDocument> {
  const upserted = await prisma.aboutPageContent.upsert({
    where: { id: DEFAULT_ID },
    create: {
      id: DEFAULT_ID,
      content: asPrismaJson(content),
      updatedById: actorId,
    },
    update: {
      content: asPrismaJson(content),
      updatedById: actorId,
    },
  });
  return normalizeAboutContent(upserted);
}
