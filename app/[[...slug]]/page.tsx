import { readFileSync } from 'node:fs';
import path from 'node:path';
/* eslint-disable @next/next/no-css-tags -- Audited route-specific CSS uses React stylesheet precedence and resource deduplication. */
import { structuredData, serializeStructuredData } from '@/lib/structured-data';
import { contentAt } from '@/lib/content-pages';
import layouts from '@/content/layout/pages.json' with { type: 'json' };
import styleBundles from '@/content/layout/style-bundles.json' with { type: 'json' };
import metrics from '@/content/layout/metrics.json' with { type: 'json' };
import { renderSourceNode, type PageLayout } from '@/components/source-content';
import type { CSSProperties } from 'react';
import type { ContentNode } from '@/lib/content-schema';
import { notFound } from 'next/navigation';
import { metadataFor } from '@/lib/metadata';
import {
  renderableRoutes,
  renderableReviewVersions,
  reviewVersionFor,
  routeAt,
  canRender,
} from '@/lib/routing';
const cuspStyles = readFileSync(path.join(process.cwd(), 'public/styles/cusp-refresh.css'), 'utf8');
const awardsStyles = readFileSync(
  path.join(process.cwd(), 'public/styles/awards-refresh.css'),
  'utf8',
);
const trainingFinderStyles = readFileSync(
  path.join(process.cwd(), 'public/styles/training-finder.css'),
  'utf8',
);
export const dynamicParams = false;
export function generateStaticParams() {
  return [...renderableRoutes(), ...renderableReviewVersions()].map((route) => ({
    slug: route.path.split('/').filter(Boolean),
  }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const route = routeAt('/' + slug.join('/'));
  if (!route) return {};
  const metadata = metadataFor(route);
  const version = reviewVersionFor(route.path);
  return version
    ? {
        ...metadata,
        robots: { index: false, follow: false },
        alternates: { canonical: version.sourcePath },
      }
    : metadata;
}
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const route = routeAt('/' + slug.join('/'));
  if (!route || !canRender(route)) notFound();
  const page = contentAt(route.path);
  if (!page) notFound();
  const version = reviewVersionFor(route.path);
  const layoutPath = version?.sourcePath || route.path;
  const layout = (layouts as unknown as Record<string, PageLayout>)[layoutPath];
  const measurement = (
    metrics as Record<string, { desktop: { headerSpace: number }; mobile: { headerSpace: number } }>
  )[layoutPath];
  const headings: Record<string, number> = {};
  let previousLevel = 0;
  const headingEntries: { key: string; level: number; text: string; tag: string; id?: string }[] =
    [];
  const nodeText = (node: ContentNode): string =>
    node.type === 'text' ? node.value : node.children.map(nodeText).join('');
  function collect(node: ContentNode, key: string) {
    if (node.type !== 'element') return;
    if ((node.source?.classes || '').split(/\s+/).includes('the7-e-tab-title')) return;
    if (/^h[1-6]$/.test(node.tag) && nodeText(node).trim()) {
      headingEntries.push({
        key,
        level: route!.path === '/cnap-awards/' && node.tag === 'h6' ? 2 : Number(node.tag[1]),
        text: nodeText(node),
        tag: node.tag,
        id: node.attrs.id,
      });
    }
    node.children.forEach((child, i) => collect(child, key + '.' + i));
  }
  page.blocks.forEach((block) => {
    if (block.type === 'document') block.nodes.forEach((node, i) => collect(node, String(i)));
  });
  const hasPrimary = headingEntries.some((entry) => entry.level === 1);
  for (const [index, entry] of headingEntries.entries()) {
    const level = index === 0 && !hasPrimary ? 1 : Math.min(entry.level, (previousLevel || 1) + 1);
    headings[entry.key] = level;
    previousLevel = level;
  }
  const toc =
    layout.template === 'privacy' ||
    route.path.includes('privacy-policy') ||
    route.path.includes('politica-de-privacidad')
      ? headingEntries
          .filter((entry) => ['h2', 'h3'].includes(entry.tag))
          .map((entry, index) => ({
            key: entry.key,
            id: entry.id || 'elementor-toc__heading-anchor-' + index,
            text: entry.text,
            level: entry.level,
          }))
      : [];
  const style = {
    '--desktop-header-space': measurement.desktop.headerSpace + 'px',
    '--mobile-header-space': measurement.mobile.headerSpace + 'px',
  } as CSSProperties;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData(route)) }}
      />
      {layout.template === 'homepage' && (
        <link
          rel="preload"
          as="image"
          href="/images/content/cna-header-fallback-32529c1e.webp"
          fetchPriority="high"
        />
      )}
      <link rel="stylesheet" href="/styles/source/fonts.css" precedence="content-fonts" />
      {(styleBundles as Record<string, string[]>)[layoutPath].map((url) => (
        <link key={url} rel="stylesheet" href={url} precedence="source-content" />
      ))}
      {route.path === '/cusp-upskilling/' && (
        <style data-cusp-refresh dangerouslySetInnerHTML={{ __html: cuspStyles }} />
      )}
      {route.path === '/cnap-awards/' && (
        <style data-awards-refresh dangerouslySetInnerHTML={{ __html: awardsStyles }} />
      )}
      {route.template === 'training-finder' && (
        <style data-training-finder dangerouslySetInnerHTML={{ __html: trainingFinderStyles }} />
      )}
      <div className="source-document">
        <div
          className={
            'page-content ' +
            layout.bodyClasses +
            (route.path === '/cusp-upskilling/'
              ? ' cusp-refresh'
              : route.path === '/cnap-awards/'
                ? ' awards-refresh'
                : '')
          }
          style={style}
          data-template={layout.template}
          data-pagefind-body={!version || undefined}
          data-pagefind-ignore={version ? 'all' : undefined}
          data-pagefind-meta={'title:' + route.metadata?.title}
        >
          <div id="page">
            {page.blocks.flatMap((block) =>
              block.type === 'document'
                ? block.nodes.map((node, i) =>
                    renderSourceNode(node, String(i), {
                      locale: route.locale,
                      awardCalculator: route.path === '/train-and-gain-alt-1/',
                      trainingProviderPage: route.id === '/cna-training-providers/',
                      layout,
                      headings,
                      toc,
                    }),
                  )
                : [],
            )}
          </div>
        </div>
      </div>
    </>
  );
}
