import { test, expect } from '@playwright/test';
import { createAnthropicProvider, billedMicroUsd } from '../lib/chatbot/anthropic';
import type { Source } from '../lib/chatbot/policy';
const source = {
  id: '1234567890abcdef',
  path: '/career-seekers/',
  locale: 'en',
  title: 'Career Seekers',
  text: 'Approved information.',
  sha256: 'hash',
  scope: 'career-seekers',
} as Source;
const answer = {
  locale: 'en',
  paragraphs: ['Read the approved career information.'],
  sourceIds: [source.id],
  outcome: 'partial',
  suggestions: true,
};
const input = {
  locale: 'en' as const,
  message: 'my name is Jane Smith jane@example.com',
  sources: [source],
  history: [],
};
function harness(opts: { deny?: boolean; failure?: boolean; unsafe?: boolean } = {}) {
  const events: string[] = [];
  let sent = '';
  let max = 0;
  let settled = 0;
  const provider = createAnthropicProvider({
    apiKey: 'synthetic-key',
    modelId: 'claude-sonnet-5-5',
    system: 'Use only sources.',
    monthlyUsd: 150,
    visitorContactEmail: 'info@yourcnastory.org',
    ledger: {
      async reserveBudget(id, maximum, caps) {
        events.push('reserve');
        max = maximum;
        expect(caps).toEqual({ monthlyMicroUsd: 150000000, dailyMicroUsd: 150000000 });
        return opts.deny ? null : { id, month: '2026-12', day: '2026-12-09' };
      },
      async settleBudget(_r, actual) {
        events.push('settle');
        settled = actual;
      },
    },
    transport: (async (url, options) => {
      events.push('fetch');
      expect(url).toBe('https://api.anthropic.com/v1/messages');
      expect(options?.redirect).toBe('error');
      sent = String(options?.body);
      if (opts.failure) throw Error('secret provider body');
      return Response.json({
        model: 'claude-sonnet-5-5',
        stop_reason: 'end_turn',
        usage: {
          input_tokens: 1000,
          output_tokens: 100,
          cache_creation_input_tokens: 100,
          cache_read_input_tokens: 200,
        },
        content: [
          {
            type: 'text',
            text: JSON.stringify(opts.unsafe ? { ...answer, sourceIds: ['invented'] } : answer),
          },
        ],
      });
    }) as typeof fetch,
  });
  return {
    provider,
    events,
    get sent() {
      return sent;
    },
    get max() {
      return max;
    },
    get settled() {
      return settled;
    },
  };
}
test('Claude request reserves first, redacts PII, caches sources and settles actual cost', async () => {
  const h = harness();
  expect(await h.provider.generate(input)).toEqual(answer);
  expect(h.events).toEqual(['reserve', 'fetch', 'settle']);
  expect(h.sent).not.toMatch(/Jane|Smith|jane@example/);
  expect(JSON.parse(h.sent).system[2].cache_control.ttl).toBe('5m');
  expect(h.settled).toBe(3270);
  expect(h.max).toBeGreaterThan(h.settled);
});
test('monthly cap denial makes zero paid requests', async () => {
  const h = harness({ deny: true });
  await expect(h.provider.generate(input)).rejects.toThrow('temporarily unavailable');
  expect(h.events).toEqual(['reserve']);
});
test('uncertain network failure is not retried or refunded and hides provider errors', async () => {
  const h = harness({ failure: true });
  await expect(h.provider.generate(input)).rejects.toThrow('Chat is temporarily unavailable.');
  expect(h.events).toEqual(['reserve', 'fetch']);
});
test('invalid model output is charged but never returned to a visitor', async () => {
  const h = harness({ unsafe: true });
  await expect(h.provider.generate(input)).rejects.toThrow();
  expect(h.events).toEqual(['reserve', 'fetch', 'settle']);
});
test('empty scope and oversized input fail before any paid call', async () => {
  const h = harness();
  await expect(h.provider.generate({ ...input, sources: [] })).rejects.toThrow();
  await expect(h.provider.generate({ ...input, message: 'x'.repeat(2001) })).rejects.toThrow();
  expect(h.events).toEqual([]);
});
test('usage accounting includes cache writes, reads and hidden output tokens', () => {
  expect(
    billedMicroUsd({
      input_tokens: 1,
      output_tokens: 1600,
      cache_creation_input_tokens: 1,
      cache_read_input_tokens: 1,
    }),
  ).toBe(16005);
  expect(() => billedMicroUsd({ input_tokens: -1, output_tokens: 0 })).toThrow();
});

test('approved EN/ES crisis handoff runs before all paid calls and budget reservations', async () => {
  for (const [message, locale] of [
    ['I want to kill myself', 'en'],
    ['Quiero hacerme da\u00f1o', 'es'],
  ] as const) {
    const h = harness();
    const answer = await h.provider.generate({ ...input, message, locale });
    expect(answer.outcome).toBe('handoff');
    expect(answer.paragraphs[0]).toContain('988');
    expect(answer.sourceIds).toEqual([]);
    expect(h.events).toEqual([]);
  }
  const h = harness();
  await h.provider.generate({ ...input, message: 'I am nervous about CNA training' });
  expect(h.events).toContain('fetch');
});

test('retired-service requests receive useful handoff without a paid request or retired wording', async () => {
  const h = harness();
  const answer = await h.provider.generate({ ...input, message: 'Show me the CNA job board' });
  expect(answer.paragraphs.join(' ')).not.toMatch(/job.?board/i);
  expect(answer.outcome).toBe('handoff');
  expect(h.events).toEqual([]);
});
