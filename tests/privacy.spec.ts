import { test, expect } from '@playwright/test';
import {
  makeChoice,
  parseChoice,
  detectSignal,
  consentSignals,
  resolveTrackingMode,
  CHOICE_LIFETIME,
} from '../lib/privacy-policy';
test('consent validation rejects corrupt, expired, future and unexpected-version records', () => {
  const now = 1900000000000;
  const choice = makeChoice({ analytics: true, advertising: false }, now);
  expect(parseChoice(JSON.stringify(choice), now)).toEqual(choice);
  for (const raw of [
    '{}',
    'null',
    'bad',
    JSON.stringify({ ...choice, version: 2 }),
    JSON.stringify({ ...choice, analytics: 'true' }),
    JSON.stringify({
      ...choice,
      updatedAt: now + 600000,
      expiresAt: now + 600000 + CHOICE_LIFETIME,
    }),
  ])
    expect(parseChoice(raw, now)).toBeNull();
  expect(parseChoice(JSON.stringify(choice), now + CHOICE_LIFETIME)).toBeNull();
});
test('GPC takes precedence over DNT and categories map independently', () => {
  expect(detectSignal({ globalPrivacyControl: true, doNotTrack: '1' })).toBe('gpc');
  expect(detectSignal({ doNotTrack: '1' })).toBe('dnt');
  expect(detectSignal({ doNotTrack: '0' })).toBeNull();
  expect(consentSignals({ analytics: true, advertising: false })).toEqual({
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  expect(consentSignals({ analytics: false, advertising: true }).analytics_storage).toBe('denied');
});
test('live mode requires every gate and never enables in previews', () => {
  const all = {
    requested: 'production',
    environment: 'production',
    launch: 'true',
    verified: 'true',
    liveApproved: 'true',
  };
  expect(resolveTrackingMode(all)).toBe('production');
  for (const field of ['environment', 'launch', 'verified', 'liveApproved'] as const)
    expect(resolveTrackingMode({ ...all, [field]: undefined })).toBe('off');
  expect(resolveTrackingMode({ ...all, environment: 'preview' })).toBe('off');
  expect(resolveTrackingMode({})).toBe('mock');
  expect(resolveTrackingMode({ requested: 'off' })).toBe('off');
});

test('GTM draft gates every trigger and tag and preserves export-backed campaigns', async () => {
  const { readFile } = await import('node:fs/promises');
  const draft = JSON.parse(await readFile('docs/integrations/gtm-siteground-draft.json', 'utf8'));
  const mappings = JSON.parse(
    await readFile('content/integrations/campaign-mappings.json', 'utf8'),
  );
  const container = draft.containerVersion;
  expect(container.container.publicId).toBe('GTM-TLC2T6FQ');
  expect(container.tag).toHaveLength(13);
  expect(container.trigger).toHaveLength(6);
  for (const trigger of container.trigger) {
    expect(trigger.type).toBe('CUSTOM_EVENT');
    expect(trigger.filter).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'MATCH_REGEX',
          parameter: expect.arrayContaining([
            expect.objectContaining({ key: 'arg0', value: '{{Page Hostname}}' }),
            expect.objectContaining({ key: 'arg1', value: '^(www[.])?yourcnastory[.]org$' }),
          ]),
        }),
        expect.objectContaining({
          type: 'EQUALS',
          parameter: expect.arrayContaining([
            expect.objectContaining({ key: 'arg0', value: '{{Migration — site_platform}}' }),
            expect.objectContaining({ key: 'arg1', value: 'nextjs' }),
          ]),
        }),
      ]),
    );
  }
  const triggers = new Set(container.trigger.map((t: { triggerId: string }) => t.triggerId));
  for (const tag of container.tag) {
    expect(tag.firingTriggerId.every((id: string) => triggers.has(id))).toBe(true);
    expect(tag.consentSettings.consentStatus).toBe('NEEDED');
    const categories = tag.consentSettings.consentType.list.map((p: { value: string }) => p.value);
    expect(categories).toEqual(
      tag.name.startsWith('Migration —')
        ? ['analytics_storage']
        : ['ad_storage', 'ad_user_data', 'ad_personalization'],
    );
  }
  for (const mapping of mappings.conversions) {
    const matching = container.tag.find((tag: { parameter: { key: string; value: string }[] }) => {
      const params = Object.fromEntries(tag.parameter.map((p) => [p.key, p.value]));
      return mapping.vendor === 'google_ads'
        ? params.conversionId === mapping.destination.replace('AW-', '') &&
            params.conversionLabel === mapping.conversionLabel
        : params.advertiserId === mapping.destination.replace('DC-', '') &&
            params.groupTag === mapping.group &&
            params.activityTag === mapping.activity &&
            params.ordinalType === mapping.counting;
    });
    expect(matching).toBeTruthy();
  }
  const pattern = new RegExp(mappings.conversions[0].pathPattern);
  for (const path of [
    '/career-seekers/',
    '/purpose/',
    '/es/aspirantes/',
    '/es/avance-profesional/',
    '/es/earn-and-learn/',
    '/es/carreras-en-demanda/',
    '/es/vocacion/',
  ])
    expect(pattern.test(path)).toBe(true);
  for (const path of ['/', '/employers/', '/train-and-gain/', '/privacy-policy/'])
    expect(pattern.test(path)).toBe(false);
});

test('MNTN loader uses the supplied account and sanitized fields without network execution', async () => {
  const { readFile } = await import('node:fs/promises');
  const { runInNewContext } = await import('node:vm');
  const { containerVersion: c } = JSON.parse(
    await readFile('docs/integrations/gtm-siteground-draft.json', 'utf8'),
  );
  const tag = c.tag.find((t: { name: string }) => t.name === 'MNTN — All advertising page views');
  const html = tag.parameter.find((p: { key: string }) => p.key === 'html').value;
  expect(html).not.toMatch(/document[.]referrer|location[.]href|term=value|top[.]|parent[.]/);
  const source = html
    .replace('<script>', '')
    .replace('</script>', '')
    .replace('{{Migration — page_location}}', 'https://yourcnastory.org/es/aspirantes/')
    .replace('{{Migration — page_referrer}}', 'https://example.org');
  const scripts: { src: string }[] = [];
  runInNewContext(source, {
    document: {
      createElement: () => ({}),
      head: { appendChild: (s: { src: string }) => scripts.push(s) },
    },
    encodeURIComponent,
    Math,
  });
  expect(scripts).toHaveLength(1);
  const url = new URL(scripts[0].src);
  expect(url.origin + url.pathname).toBe('https://dx.mountain.com/spx');
  expect(url.searchParams.get('shaid')).toBe('37458');
  expect(url.searchParams.get('dxver')).toBe('4.0.0');
  expect(url.searchParams.get('plh')).toBe('https://yourcnastory.org/es/aspirantes/');
  expect(url.searchParams.get('tdr')).toBe('https://example.org');
  expect(url.searchParams.get('cb')).toMatch(/^[0-9]+$/);
  const trigger = c.trigger.find((t: { triggerId: string }) =>
    tag.firingTriggerId.includes(t.triggerId),
  );
  expect(trigger.customEventFilter[0].parameter[1].value).toBe('ycna_ad_page_view');
});
