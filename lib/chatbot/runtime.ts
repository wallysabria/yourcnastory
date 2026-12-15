import { chatStorage } from './storage-server';
import { z } from 'zod';
import { timingSafeEqual, createHmac, randomUUID } from 'node:crypto';
import config from '@/content/chatbot/config.json';
import knowledge from '@/content/chatbot/generated/knowledge.json';
import routes from '@/content/routing/slug-map.json';
import { checkedAnswer, csvCell, expiry, redact, type Locale } from './policy';
import { mockProvider, employerMockProvider } from './providers';
import { botForPage, sourcesFor, type BotId } from './bots';
import { sectionHandoff, employerLinks } from './handoffs';
import { safetyReply } from './safety';
import { nearbyFacilityReply } from './facilities';
export function mockAuthorized(key: string | null) {
  const expected = process.env.CHAT_MOCK_TEST_KEY;
  if (
    process.env.VERCEL_ENV === 'production' ||
    process.env.CHAT_MOCK_TEST_MODE !== 'true' ||
    !expected ||
    expected.length < 24 ||
    !key
  )
    return false;
  const a = Buffer.from(expected),
    b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function liveReadiness() {
  return {
    ready: false,
    missing: [
      'real-model evaluation approval',
      'budget alert delivery connection',
      'production storage and retention operating plan',
      'private history test fixtures and real-model evaluation',
      'review access',
      'crisis resource approval',
      'signup tag confirmation',
    ],
    provider: config.provider,
  };
}
export const requestSchema = z
  .object({
    message: z.string().trim().min(1).max(2000),
    locale: z.enum(['en', 'es']),
    page: z.string().max(300),
  })
  .strict();
type Row = {
  bot: BotId;
  session: string;
  at: string;
  expires: string;
  locale: Locale;
  page: string;
  question: string;
  answer: string;
  sourceIds: string[];
  outcome: string;
  latencyMs: number;
  mock: true;
};
type Session = {
  bot: BotId;
  startedAt: number;
  expires: number;
  turns: number;
  hour: number;
  requests: number;
  busy: boolean;
  history: { role: 'user' | 'assistant'; text: string }[];
};
const state = globalThis as typeof globalThis & {
  ycnaChatMock?: { sessions: Map<string, Session>; rows: Row[] };
};
const store: { sessions: Map<string, Session>; rows: Row[] } = (state.ycnaChatMock ||= {
  sessions: new Map<string, Session>(),
  rows: [] as Row[],
});
function prune() {
  const now = Date.now();
  for (const [id, s] of store.sessions) if (s.expires < now) store.sessions.delete(id);
  store.rows = store.rows.filter((r) => Date.parse(r.expires) > now);
}
function signature(id: string) {
  return createHmac('sha256', process.env.CHAT_MOCK_TEST_KEY!).update(id).digest('hex');
}
export function sessionFor(cookie: string | null, bot: BotId = 'careerSeekers') {
  const cookieName = bot === 'employers' ? 'ycna_chat_mock_employers' : 'ycna_chat_mock';
  prune();
  const token =
    cookie
      ?.split(';')
      .find((p) => p.trim().startsWith(cookieName + '='))
      ?.trim()
      .split('=')[1] || '';
  const [id, mac] = token.split('.');
  if (
    id &&
    /^[a-f0-9-]{36}$/.test(id) &&
    mac &&
    /^[a-f0-9]{64}$/.test(mac) &&
    timingSafeEqual(Buffer.from(mac), Buffer.from(signature(id))) &&
    store.sessions.get(id)?.bot === bot
  )
    return { id, token, cookieName };
  if (store.sessions.size >= 100) throw Error('Mock capacity');
  const next = randomUUID();
  store.sessions.set(next, {
    bot,
    startedAt: Date.now(),
    expires: Date.now() + 86400000,
    turns: 0,
    hour: Date.now(),
    requests: 0,
    busy: false,
    history: [],
  });
  return { id: next, token: next + '.' + signature(next), cookieName };
}
export async function mockChat(
  id: string,
  input: { message: string; locale: Locale; page: string },
) {
  const route = routes.find((r) => r.path === input.page);
  const bot = botForPage(input.page, input.locale);
  if (!route || !bot) throw Error('Unknown scope');
  const s = store.sessions.get(id)!;
  if (!s || s.bot !== bot) throw Error('Wrong bot session');
  if (s.busy || s.turns >= config.maxUserTurns) throw Error('Mock session limit');
  if (Date.now() - s.hour > 3600000) {
    s.hour = Date.now();
    s.requests = 0;
  }
  if (s.requests >= config.requestsPerHour) throw Error('Mock request limit');
  s.busy = true;
  s.requests++;
  s.turns++;
  const at = Date.now();
  try {
    const durable = chatStorage();
    if (durable) {
      const limit = await durable.consumeRateLimit(signature(id), config.requestsPerHour);
      if (!limit.allowed) throw Error('Mock request limit');
    }
    const question = redact(input.message);
    const sources = sourcesFor(bot);
    const safety = safetyReply(input.message, input.locale);
    const handoff = safety ? null : sectionHandoff(bot, question, input.locale);
    const reply = checkedAnswer(
      safety ||
        handoff?.answer ||
        (bot === 'careerSeekers'
          ? nearbyFacilityReply(input.message, input.locale, sources, s.history)
          : null) ||
        (await (bot === 'employers' ? employerMockProvider : mockProvider).generate({
          message: question,
          locale: input.locale,
          sources,
          history: s.history,
        })),
      input.locale,
      sources,
    );
    if (durable)
      await durable.saveTurn({
        bot,
        id: randomUUID(),
        sessionId: id,
        sessionStartedAt: s.startedAt,
        locale: input.locale,
        page: route.path,
        question,
        answer: reply.paragraphs.join('\n\n'),
        sourceIds: reply.sourceIds,
        outcome: reply.outcome,
        mock: true,
      });
    s.history.push(
      { role: 'user', text: question },
      { role: 'assistant', text: redact(reply.paragraphs.join('\n\n')) },
    );
    if (store.rows.length >= 6000) throw Error('Mock log capacity');
    store.rows.push({
      bot,
      session: id,
      at: new Date(at).toISOString(),
      expires: new Date(expiry(at)).toISOString(),
      locale: input.locale,
      page: route.path,
      question,
      answer: redact(reply.paragraphs.join('\n\n')),
      sourceIds: reply.sourceIds,
      outcome: reply.outcome,
      latencyMs: Date.now() - at,
      mock: true,
    });
    return {
      ...reply,
      links: safety ? [] : handoff?.links || employerLinks(bot),
      citations: reply.sourceIds.map((id) => {
        const source = sources.find((s) => s.id === id)!;
        return { label: source.title, href: source.path };
      }),
      mock: true,
      knowledgeVersion: knowledge.version,
    };
  } finally {
    s.busy = false;
  }
}
export function mockReview(query = '', bot?: BotId) {
  prune();
  const term = query.slice(0, 200).toLowerCase();
  const rows = store.rows
    .filter(
      (r) =>
        (!bot || r.bot === bot) &&
        (!term || r.question.toLowerCase().includes(term) || r.outcome.includes(term)),
    )
    .slice(-200);
  const outcomes: Record<string, number> = {};
  for (const r of rows) outcomes[r.outcome] = (outcomes[r.outcome] || 0) + 1;
  return {
    mock: true,
    rows,
    summary: {
      sessions: new Set(rows.map((r) => r.session)).size,
      messages: rows.length,
      outcomes,
    },
    limitations: [
      'Ephemeral mock storage only; no production durability, authentication provisioning, scheduled deletion or billing enforcement claimed.',
    ],
  };
}
export function mockCsv(query = '') {
  return [
    ['at', 'locale', 'page', 'outcome', 'question', 'answer'],
    ...mockReview(query).rows.map((r) => [r.at, r.locale, r.page, r.outcome, r.question, r.answer]),
  ]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n');
}
