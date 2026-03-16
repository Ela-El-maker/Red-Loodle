import { NextResponse } from 'next/server';

import { getPublicReflectionList } from '@/lib/reflections/repository';
import type {
  ReflectionTagType,
  ReflectionVisibility,
} from '@/lib/reflections/types';

const tagOptions: ReflectionTagType[] = ['project', 'category', 'topic'];
const visibilityOptions: ReflectionVisibility[] = ['Public', 'Private'];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tagTypeRaw = searchParams.get('tagType');
    const visibilityRaw = searchParams.get('visibility');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit');

    const tagType =
      tagTypeRaw && tagOptions.includes(tagTypeRaw as ReflectionTagType)
        ? (tagTypeRaw as ReflectionTagType)
        : undefined;
    const visibility =
      visibilityRaw &&
      visibilityOptions.includes(visibilityRaw as ReflectionVisibility)
        ? (visibilityRaw as ReflectionVisibility)
        : undefined;

    const reflections = await getPublicReflectionList({
      tagType,
      visibility,
      search: search ?? undefined,
      limit: limit ? Number(limit) : undefined,
    });

    return NextResponse.json({ reflections });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to load reflections.',
      },
      { status: 500 }
    );
  }
}
