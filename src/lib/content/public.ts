import {
  DEFAULT_ABOUT_PAGE_CONTENT,
  DEFAULT_HOME_PAGE_CONTENT,
} from '@/lib/content/defaults';
import { getAboutPageContent, getHomePageContent } from '@/lib/content/repository';
import type {
  AboutPageContentDocument,
  HomePageContentDocument,
} from '@/lib/content/types';

export async function getPublicHomePageContent(): Promise<HomePageContentDocument> {
  const fallback: HomePageContentDocument = {
    ...DEFAULT_HOME_PAGE_CONTENT,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (!process.env.DATABASE_URL) {
    return fallback;
  }

  try {
    return await getHomePageContent();
  } catch {
    return fallback;
  }
}

export async function getPublicAboutPageContent(): Promise<AboutPageContentDocument> {
  const fallback: AboutPageContentDocument = {
    ...DEFAULT_ABOUT_PAGE_CONTENT,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (!process.env.DATABASE_URL) {
    return fallback;
  }

  try {
    return await getAboutPageContent();
  } catch {
    return fallback;
  }
}
