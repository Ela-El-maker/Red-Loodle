import { NextResponse, type NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

const DEFAULT_AUTH_SECRET = 'redloodle-dev-auth-secret-change-me';
const PUBLIC_ADMIN_AUTH_ROUTES = new Set([
  '/admin/login',
  '/admin/forgot-password',
  '/admin/reset-password',
]);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const noIndexHeader = 'noindex, nofollow, noarchive';

  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  if (PUBLIC_ADMIN_AUTH_ROUTES.has(pathname)) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', noIndexHeader);
    return response;
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET || DEFAULT_AUTH_SECRET,
  });

  if (!token || token.role !== 'ADMIN') {
    const loginUrl = new URL('/admin/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    const response = NextResponse.redirect(loginUrl);
    response.headers.set('X-Robots-Tag', noIndexHeader);
    return response;
  }

  const response = NextResponse.next();
  response.headers.set('X-Robots-Tag', noIndexHeader);
  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
