import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const fixtures: typeof import('./chatbot/regression.json') = JSON.parse(
  readFileSync('tests/chatbot/regression.json', 'utf8'),
);
test('historical evaluation keeps all failures, 100 other questions and every feedback row', () => {
  expect(fixtures.failed).toHaveLength(196);
  expect(fixtures.sampled).toHaveLength(100);
  expect(fixtures.feedback).toHaveLength(12);
  expect(new Set(fixtures.feedback.map((x) => x.origin.sheet)).size).toBe(4);
  expect(fixtures.sampled.filter((x) => x.locale === 'es')).toHaveLength(37);
  expect(
    new Set(
      [...fixtures.failed, ...fixtures.sampled, ...fixtures.feedback, ...fixtures.handwritten].map(
        (x) => x.id,
      ),
    ).size,
  ).toBe(332);
  expect(fixtures.failed.find((x) => x.id === 'failed-047')?.message).toBe(
    'so do IU have to pay in norder to get payed',
  );
});
test('historical fixtures contain no contact PII or manually identified names', () => {
  const text = JSON.stringify([fixtures.failed, fixtures.sampled, fixtures.feedback]);
  expect(text).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  expect(text).not.toMatch(/(?:\(\d{3}\)|\b\d{3})[ .-]?\d{3}[ .-]?\d{4}/);
  expect(text).not.toMatch(/Zane Hatfield|carolyn|Craig Shelly/i);
  expect(fixtures.handwritten.find((x) => x.category === 'redaction')?.message).toContain(
    'example.invalid',
  );
});
test('private evaluation endpoint rejects ordinary requests without model access', async ({
  request,
}) => {
  const response = await request.post('/api/internal/chatbot-evaluation/', {
    data: { id: 'failed-042' },
  });
  expect(response.status()).toBe(404);
});
