import type { ReactNode } from 'react';
import { ChatEntry } from '@/components/chatbot/chat-entry';
import { teamTestingEnabled } from '@/lib/chatbot/team-config';
import { employerApproved } from '@/lib/chatbot/bots';
import '../chatbot.css';
import localFont from 'next/font/local';
import { globalContent } from '@/lib/global-content';
import {
  employersEnabled,
  counterpartFor,
  routeAt,
  routeFor,
  reviewVersionFor,
} from '@/lib/routing';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import '../globals.css';
import '../content.css';
import '../privacy.css';
import { PrivacyCenter } from '@/components/privacy-center';
import { trackingConfig } from '@/lib/tracking-config';
const manrope = localFont({
  src: '../../public/fonts/manrope-variable.woff2',
  weight: '200 800',
  display: 'swap',
  variable: '--font-manrope',
});
export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const locale = slug[0] === 'es' ? 'es' : 'en';
  const route = routeAt('/' + slug.join('/'));
  const content = globalContent(locale);
  const counterpart = route ? counterpartFor(route) : undefined;
  const home = routeFor('/', locale);
  return (
    <html lang={locale} className={manrope.variable}>
      <body
        className={route?.template === 'training-finder' ? 'has-training-finder-hero' : undefined}
      >
        <a className="skip-link" href="#content">
          {content.ui.skip}
        </a>
        <SiteHeader
          content={content}
          enabled={employersEnabled}
          homeHref={home?.path || '/'}
          showLanguageMenu={route?.section !== 'employers'}
          counterpartHref={counterpart?.section === 'employers' ? null : counterpart?.path || null}
          transparent={true}
        />
        {children}
        <div id="chat-root">
          {route &&
            (route.section !== 'employers' || employerApproved()) &&
            teamTestingEnabled() && (
              <ChatEntry
                locale={locale}
                page={reviewVersionFor(route.path)?.sourcePath || route.path}
                bot={route.section === 'employers' ? 'employers' : 'careerSeekers'}
              />
            )}
        </div>
        <SiteFooter content={content} />
        <PrivacyCenter locale={locale} tracking={trackingConfig()} />
      </body>
    </html>
  );
}
