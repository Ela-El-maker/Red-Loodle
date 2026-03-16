import { NextResponse } from 'next/server';

import { getSiteSettings } from '@/lib/settings/repository';

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({
      settings: {
        identity: settings.identity,
        socialLinks: settings.socialLinks,
        footerLinks: settings.footerLinks,
        siteInfo: settings.siteInfo,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to load settings.',
      },
      { status: 500 }
    );
  }
}
