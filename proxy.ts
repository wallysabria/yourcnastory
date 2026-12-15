import reviewVersions from './content/routing/review-versions.json' with { type: 'json' };
import { NextResponse, type NextRequest } from 'next/server';
import { redirectDestination } from './lib/redirects';
export function proxy(request: NextRequest) {
  const target = redirectDestination(request.nextUrl.pathname);
  const destination = target ? new URL(target, request.url) : null;
  // Preserve queries before the fragment; concatenation would corrupt deep-link hashes.
  if (destination) destination.search = request.nextUrl.search;
  const response = destination ? NextResponse.redirect(destination, 301) : NextResponse.next();
  if (
    reviewVersions.some(
      (version) =>
        version.path === request.nextUrl.pathname ||
        version.path.slice(0, -1) === request.nextUrl.pathname,
    ) ||
    request.nextUrl.searchParams.has('s') ||
    process.env.VERCEL_ENV !== 'production' ||
    process.env.SITE_LAUNCH_APPROVED !== 'true'
  )
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return response;
}
export const config = {
  matcher: ['/((?!api|_next|images/|fonts/|wp-content/|favicon.ico|robots.txt).*)'],
};
