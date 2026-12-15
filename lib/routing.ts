import reviewVersions from '@/content/routing/review-versions.json' with { type: 'json' };
import employerRelease from '@/content/routing/employer-release.json' with { type: 'json' };
import source from '@/content/routing/slug-map.json' with { type: 'json' };
import reserved from '@/content/routing/reserved-routes.json' with { type: 'json' };
import { routeSchema, type Locale, type RouteRecord } from './content-schema';
export const routes: RouteRecord[] = source.map((record) => routeSchema.parse(record));
export const reservedRoutes = reserved;
export const employersEnabled =
  employerRelease.enabled && process.env.EMPLOYERS_ENABLED !== 'false';
export function normalizePath(path: string): string {
  return path === '/' ? '/' : path.replace(/\/$/, '') + '/';
}
export function reviewVersionFor(path: string) {
  return reviewVersions.find((version) => version.path === normalizePath(path));
}
export function routeAt(path: string): RouteRecord | undefined {
  const normalized = normalizePath(path);
  const version = reviewVersionFor(normalized);
  const route = routes.find((route) => route.path === (version?.sourcePath || normalized));
  if (!version || !route) return route;
  return {
    ...route,
    id: version.path,
    path: version.path,
    counterpart: null,
    metadata: route.metadata
      ? {
          ...route.metadata,
          title: route.metadata.title + ' — ' + version.label,
          robots: 'noindex, nofollow',
        }
      : null,
  };
}
export function renderableReviewVersions(): RouteRecord[] {
  return reviewVersions
    .map((version) => routeAt(version.path)!)
    .filter((route) => canRender(route));
}
export function routeFor(id: string, locale: Locale): RouteRecord | undefined {
  return routes.find((route) => route.id === id && route.locale === locale);
}
export function counterpartFor(route: RouteRecord): RouteRecord | undefined {
  return route.counterpart ? routeAt(route.counterpart) : undefined;
}
export function canRender(route: RouteRecord, enabled = employersEnabled): boolean {
  return (
    route.section !== 'employers' ||
    (enabled &&
      route.locale === 'en' &&
      employerRelease.approved.includes(reviewVersionFor(route.path)?.sourcePath || route.path))
  );
}
export function renderableRoutes(): RouteRecord[] {
  return routes.filter((route) => canRender(route));
}
export function hrefFor(href: string): string {
  if (!href.startsWith('/')) return href;
  const [path, anchor] = href.split('#');
  return normalizePath(path) + (anchor ? '#' + anchor : '');
}

export function isLinkDisabled(href: string, employer: boolean, enabled: boolean): boolean {
  const route = href.startsWith('/') ? routeAt(href.split('#')[0]) : undefined;
  const path = href.startsWith('/') ? normalizePath(href.split(/[?#]/)[0]) : '';
  if ((employerRelease.held as string[]).includes(path)) return true;
  if (employer || route?.section === 'employers')
    return !enabled || !employerRelease.approved.includes(path);
  return false;
}
