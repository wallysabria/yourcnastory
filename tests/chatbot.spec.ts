import { test, expect } from '@playwright/test';
import {
  redact,
  expiry,
  checkedAnswer,
  MockLedger,
  csvCell,
  type Source,
} from '../lib/chatbot/policy';
import fs from 'node:fs';
test('chat redacts contact details before mock storage', () => {
  const result = redact(
    'my name is Jane Smith email jane@example.com phone (916) 555-1212 at 123 Main Street 95814',
  );
  expect(result).not.toMatch(/Jane|Smith|example|555|123|95814/);
  expect(result).toContain('[email]');
  expect(result).toContain('[phone]');
  expect(result).toContain('[address]');
});
test('retention uses twelve calendar months, including leap day', () => {
  expect(new Date(expiry(Date.parse('2024-02-29T12:00:00Z'))).toISOString()).toBe(
    '2025-02-28T12:00:00.000Z',
  );
});
test('answer gate rejects invented citations, cross-language citations and retired links', () => {
  const source = {
    id: 'known',
    locale: 'en',
    path: '/cna-program/',
    title: 'CNA',
    text: 'Source',
    sha256: 'hash',
    scope: 'career-seekers',
  } as Source;
  const answer = {
    locale: 'en',
    paragraphs: ['Read the source.'],
    sourceIds: ['known'],
    outcome: 'partial',
    suggestions: true,
  };
  expect(checkedAnswer(answer, 'en', [source])).toEqual(answer);
  expect(() => checkedAnswer({ ...answer, sourceIds: ['invented'] }, 'en', [source])).toThrow();
  expect(() => checkedAnswer({ ...answer, locale: 'es' }, 'es', [source])).toThrow();
  for (const text of ['https://invented.example', '<script>bad</script>', 'Visit the job board'])
    expect(() => checkedAnswer({ ...answer, paragraphs: [text] }, 'en', [source])).toThrow();
});
test('mock cap reserves before work and cannot double settle', async () => {
  const ledger = new MockLedger(100);
  const reservations = await Promise.all(
    Array.from({ length: 20 }, async () => ledger.reserve(10)),
  );
  expect(reservations.filter(Boolean)).toHaveLength(10);
  expect(ledger.balance.reserved).toBe(100);
  const settle = reservations.find(Boolean)!;
  settle(5);
  expect(() => settle(5)).toThrow();
  expect(ledger.balance.spent).toBe(5);
});
test('review CSV escapes formulas', () => {
  expect(csvCell('=IMPORTXML()')).toBe('"\'=IMPORTXML()"');
});
test('knowledge excludes Employers and has both languages', () => {
  const kb = JSON.parse(fs.readFileSync('content/chatbot/generated/knowledge.json', 'utf8'));
  expect(kb.sources.length).toBeGreaterThan(30);
  expect(kb.sources.some((s: Source) => s.path === '/find-a-training-facility/')).toBe(true);
  expect(
    kb.sources.some((s: Source) => s.path === '/es/encuentra-un-centro-de-capacitacion/'),
  ).toBe(true);
  expect(kb.employers).toEqual([]);
  expect(new Set(kb.sources.map((s: Source) => s.locale))).toEqual(new Set(['en', 'es']));
  expect(new Set(kb.sources.map((s: Source) => s.id)).size).toBe(kb.sources.length);
});
test('chat endpoint is unavailable to ordinary visitors', async ({ request }) => {
  expect(
    (
      await request.post('/api/chat/', {
        data: { message: 'cost', locale: 'en', page: '/career-seekers/' },
      })
    ).status(),
  ).toBe(404);
  expect((await request.get('/api/chat/')).status()).toBe(404);
});

test('site-only knowledge covers every Career Seekers page and the public finder dataset', () => {
  const artifact = JSON.parse(fs.readFileSync('content/chatbot/generated/knowledge.json', 'utf8'));
  const facilities = JSON.parse(
    fs.readFileSync('content/training/facilities.json', 'utf8'),
  ).facilities;
  const paths = JSON.parse(fs.readFileSync('content/training/page-paths.json', 'utf8'));
  expect(artifact.coverage.externalFetches).toBe(0);
  for (const path of artifact.coverage.careerSeekerPages)
    expect(artifact.sources.some((s: Source) => s.path === path)).toBe(true);
  for (const locale of ['en', 'es']) {
    const source = artifact.sources.find((s: Source) => s.path === paths[locale]);
    for (const facility of facilities) expect(source.text).toContain(facility.name);
  }
  const build = fs.readFileSync('scripts/build-chatbot-knowledge.mjs', 'utf8');
  expect(build).not.toMatch(/fetch\s*\(|https?\.get\s*\(/);
});

test('redaction handles mixed-case and Spanish introductions and international phones', () => {
  for (const text of ['My NAME IS Ana Maria Gomez', 'Mi nombre es ana lopez', 'Me llamo Ana Maria'])
    expect(redact(text)).not.toMatch(/Ana|Maria|Gomez|Lopez/i);
  expect(redact('call +52 55 1234 5678')).not.toMatch(/1234|5678/);
  expect(redact('I live in Salinas 93901')).toBe('I live in Salinas [ZIP]');
});
