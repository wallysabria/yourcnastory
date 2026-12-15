import { test, expect } from '@playwright/test';
import { botForPage, sourcesFor, employerApproved } from '../lib/chatbot/bots';
import { uiFor } from '../lib/chatbot/bot-ui';
import { sectionHandoff } from '../lib/chatbot/handoffs';
import { checkedAnswer } from '../lib/chatbot/policy';
import { correctReviewPassword, reviewToken, reviewAuthorized } from '../lib/chatbot/review-auth';
import { reviewSummary } from '../lib/chatbot/review-summary';
import { createAnthropicProvider } from '../lib/chatbot/anthropic';

test('page routing selects English Employer bot and never a Spanish Employer bot', () => {
  for (const path of ['/employers/', '/cnap-awards/', '/faqs/', '/train-and-gain/', '/contact-us/'])
    expect(botForPage(path, 'en')).toBe('employers');
  expect(botForPage('/career-seekers/', 'en')).toBe('careerSeekers');
  expect(botForPage('/es/aspirantes/', 'es')).toBe('careerSeekers');
  expect(botForPage('/es/empresarios/', 'es')).toBeNull();
  expect(botForPage('/employers/', 'es')).toBeNull();
  expect(botForPage('/not-a-page/', 'en')).toBeNull();
  expect(employerApproved()).toBe(false);
});
test('knowledge is isolated, includes still-linked PDFs and excludes removed webinars', () => {
  const sources = sourcesFor('employers');
  expect(sources.length).toBeGreaterThan(9);
  expect(sources.every((s) => s.scope === 'employers' && s.locale === 'en')).toBe(true);
  expect(
    new Set(sources.filter((s) => s.path.includes('.pdf')).map((s) => s.path.split('#')[0])).size,
  ).toBe(3);
  const text = sources.map((s) => s.text).join(' ');
  expect(text).not.toContain('This webinar is tailored for administrators');
  expect(text).not.toContain('CNAP: Who, What, Where and Why');
  expect(sourcesFor('careerSeekers').some((s) => s.scope === 'employers')).toBe(false);
  const bad = {
    locale: 'en',
    paragraphs: ['An answer.'],
    sourceIds: [sourcesFor('careerSeekers')[0].id],
    outcome: 'answered',
    suggestions: false,
  };
  expect(() => checkedAnswer(bad, 'en', sources)).toThrow();
  expect(uiFor('employers', 'en').questions).toHaveLength(5);
});
test('cross-section handoffs use fixed approved destinations, not cross-bot sources', () => {
  expect(sectionHandoff('employers', 'How do I become a CNA?', 'en')?.links[0].href).toBe(
    '/career-seekers/',
  );
  const handoff = sectionHandoff('careerSeekers', 'Our facility needs CNAP awards', 'en');
  expect(handoff?.links[0].href).toBe('/employers/');
  expect(handoff?.answer.sourceIds).toEqual([]);
  expect(sectionHandoff('employers', 'Train our facility staff', 'en')).toBeNull();
  expect(sectionHandoff('careerSeekers', 'Does my employer pay for my training?', 'en')).toBeNull();
});
test('review sessions expire, reject tampering and invalidate when password rotates', () => {
  const oldPassword = process.env.CHAT_REVIEW_PASSWORD,
    oldSecret = process.env.CHAT_SESSION_SECRET;
  try {
    process.env.CHAT_REVIEW_PASSWORD = 'synthetic-review-password-only';
    process.env.CHAT_SESSION_SECRET = 'synthetic-session-signing-key-for-tests-only-123456789';
    const now = Date.now(),
      token = reviewToken(now);
    expect(correctReviewPassword('wrong')).toBe(false);
    expect(correctReviewPassword(process.env.CHAT_REVIEW_PASSWORD)).toBe(true);
    expect(reviewAuthorized(token, now)).toBe(true);
    expect(reviewAuthorized(token, now + 9 * 3600000)).toBe(false);
    expect(reviewAuthorized(token + 'x', now)).toBe(false);
    process.env.CHAT_REVIEW_PASSWORD = 'rotated-synthetic-review-password';
    expect(reviewAuthorized(token, now)).toBe(false);
  } finally {
    if (oldPassword === undefined) delete process.env.CHAT_REVIEW_PASSWORD;
    else process.env.CHAT_REVIEW_PASSWORD = oldPassword;
    if (oldSecret === undefined) delete process.env.CHAT_SESSION_SECRET;
    else process.env.CHAT_SESSION_SECRET = oldSecret;
  }
});
test('weekly review excludes older rows and labels signup reporting honestly', () => {
  const now = Date.now();
  const r = {
    bot: 'employers',
    sessionId: 'one',
    at: now,
    locale: 'en',
    question: 'CUSP',
    answer: 'A',
    outcome: 'partial',
    page: '/employers/',
  };
  const summary = reviewSummary([r, { ...r, at: now - 8 * 86400000 }]);
  expect(summary.turns).toBe(1);
  expect(summary.topics.CUSP).toBe(1);
  expect(summary.signups).toContain('Not connected');
});
test('shared provider admits only Employer sources for Employer calls and preserves monthly cap', async () => {
  const sources = sourcesFor('employers'),
    calls: string[] = [];
  let capsSeen: unknown;
  const provider = createAnthropicProvider({
    apiKey: 'synthetic-key',
    modelId: 'claude-sonnet-5-5',
    monthlyUsd: 150,
    system: 'Draft instructions for synthetic transport only.',
    bot: 'employers',
    visitorContactEmail: 'info@yourcnastory.org',
    ledger: {
      async reserveBudget(_id, _maximum, caps) {
        capsSeen = caps;
        return null;
      },
      async settleBudget() {},
    },
    transport: async () => {
      calls.push('paid');
      throw Error();
    },
  });
  await expect(
    provider.generate({
      locale: 'en',
      message: 'What is CUSP?',
      sources: [...sources, ...sourcesFor('careerSeekers')],
      history: [],
    }),
  ).rejects.toThrow();
  expect(calls).toEqual([]);
  expect(capsSeen).toEqual({ monthlyMicroUsd: 150000000, dailyMicroUsd: 150000000 });
});

test('Employer transport receives only Employer knowledge and validates its citations', async () => {
  const sources = sourcesFor('employers');
  let paid = 0,
    settled = 0;
  const provider = createAnthropicProvider({
    apiKey: 'synthetic-key',
    modelId: 'claude-sonnet-5-5',
    monthlyUsd: 150,
    system: 'Synthetic transport only.',
    bot: 'employers',
    visitorContactEmail: 'info@yourcnastory.org',
    ledger: {
      async reserveBudget(id) {
        return { id, month: '2026-12', day: '2026-12-15' };
      },
      async settleBudget() {
        settled++;
      },
    },
    transport: async (_url, options) => {
      paid++;
      const body = JSON.parse(String(options?.body));
      const sent = JSON.parse(body.system[2].text).sourceRecords;
      expect(sent.every((s: { scope: string }) => s.scope === 'employers')).toBe(true);
      expect(sent.some((s: { path: string }) => s.path === '/career-seekers/')).toBe(false);
      return Response.json({
        model: 'claude-sonnet-5-5',
        stop_reason: 'end_turn',
        usage: { input_tokens: 10, output_tokens: 10 },
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              locale: 'en',
              paragraphs: ['Confirm the published requirements with a program advisor.'],
              sourceIds: [sources[0].id],
              outcome: 'partial',
              suggestions: false,
            }),
          },
        ],
      });
    },
  });
  await provider.generate({
    locale: 'en',
    message: 'What is CUSP?',
    sources: [...sources, ...sourcesFor('careerSeekers')],
    history: [],
  });
  expect(paid).toBe(1);
  expect(settled).toBe(1);
});

test('Employer retired-service handoff stays in Employer scope without linking the retired service', async () => {
  const { retiredBoardReply } = await import('../lib/chatbot/guardrails');
  const reply = retiredBoardReply(
    'link the old job board',
    'en',
    sourcesFor('employers'),
    'employers',
  );
  expect(reply?.outcome).toBe('handoff');
  expect(reply?.paragraphs.join(' ')).toContain('employers');
  expect(reply?.paragraphs.join(' ')).not.toMatch(/job[ -]?board/i);
});
