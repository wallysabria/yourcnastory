import { timingSafeEqual, createHash } from 'node:crypto';
import fixtures from '@/tests/chatbot/regression.json';
import employerFixtures from '@/tests/chatbot/employers-draft.json';
import employerKnowledge from '@/content/chatbot/generated/employer-knowledge.json';
import config from '@/content/chatbot/config.json';
import { safetyReply } from '@/lib/chatbot/safety';
import { sectionHandoff, employerLinks } from '@/lib/chatbot/handoffs';
import knowledge from '@/content/chatbot/generated/knowledge.json';
import { anthropicEvaluationProvider } from '@/lib/chatbot/anthropic-server';
import { restTransport } from '@/lib/chatbot/storage';
import { ChatProviderError } from '@/lib/chatbot/anthropic';
import { redact, type Source } from '@/lib/chatbot/policy';
export const runtime = 'nodejs';
export const maxDuration = 60;
const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
export async function POST(request: Request) {
  const employer = process.env.VERCEL_GIT_COMMIT_REF === 'phase-09-employers-chatbot';
  const bot = employer ? 'employers' : 'careerSeekers';
  const kb = employer ? employerKnowledge : knowledge;
  if (employer && !(config.bots.employers.promptApproved && config.bots.employers.testSetApproved))
    return new Response(null, { status: 404, headers });
  const expected = process.env.CHAT_EVALUATION_KEY;
  const given = request.headers.get('authorization')?.replace(/^Bearer /, '') || '';
  if (
    process.env.VERCEL_ENV !== 'preview' ||
    !['phase-06-chatbot', 'phase-09-employers-chatbot'].includes(
      process.env.VERCEL_GIT_COMMIT_REF || '',
    ) ||
    !expected ||
    expected.length < 40 ||
    Buffer.byteLength(given) !== Buffer.byteLength(expected) ||
    !timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  )
    return new Response(null, { status: 404, headers });
  if (Number(request.headers.get('content-length') || 0) > 512)
    return new Response(null, { status: 413, headers });
  let id: string;
  try {
    const body = await request.text();
    if (body.length > 512) throw Error();
    const parsed = JSON.parse(body);
    if (typeof parsed.id !== 'string' || Object.keys(parsed).length !== 1) throw Error();
    id = parsed.id;
  } catch {
    return new Response(null, { status: 400, headers });
  }
  if (id === 'budget-summary') {
    try {
      const url = process.env.UPSTASH_REDIS_REST_URL,
        token = process.env.UPSTASH_REDIS_REST_TOKEN;
      if (!url || !token) throw Error();
      const send = restTransport(url, token);
      const month = new Date().toISOString().slice(0, 7);
      const value = await send(['GET', 'ycna:chat:preview:career-seekers:month:' + month]);
      return Response.json(
        { month, capUsd: 150, reservedAndSpentMicroUsd: Number(value || 0) },
        { headers },
      );
    } catch {
      return new Response(null, { status: 503, headers });
    }
  }
  const cases = [
    ...fixtures.failed,
    ...fixtures.sampled,
    ...fixtures.feedback,
    ...fixtures.handwritten,
  ];
  const employerItem = employerFixtures.cases.find((c) => c.id === id);
  const item = employer
    ? employerItem
      ? { ...employerItem, kind: 'conversation' }
      : undefined
    : cases.find((c) => c.id === id);
  if (!item) return new Response(null, { status: 404, headers });
  if (item.kind !== 'conversation')
    return Response.json({ id, status: 'non-model-check-required', kind: item.kind }, { headers });
  const url = process.env.UPSTASH_REDIS_REST_URL,
    token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token)
    return Response.json({ id, status: 'storage-unavailable' }, { status: 503, headers });
  const send = restTransport(url, token);
  const version = createHash('sha256')
    .update(
      JSON.stringify(employer ? employerFixtures : fixtures) +
        kb.version +
        (process.env.VERCEL_GIT_COMMIT_SHA || ''),
    )
    .digest('hex')
    .slice(0, 24);
  const key = 'ycna:chat:preview:evaluation:' + version + ':' + id;
  try {
    const saved = await send(['GET', key + ':result']);
    if (typeof saved === 'string') return Response.json(JSON.parse(saved), { headers });
    // A failed/uncertain invocation cannot trigger another paid call on replay.
    if ((await send(['SET', key + ':claim', 'claimed', 'NX', 'EX', 31536000])) !== 'OK')
      return Response.json({ id, status: 'already-claimed' }, { status: 409, headers });
    const started = Date.now();
    let result;
    try {
      const locale = item.locale as 'en' | 'es';
      const safety = safetyReply(item.message, locale);
      const handoff = safety ? null : sectionHandoff(bot, redact(item.message), locale);
      const answer =
        safety ||
        handoff?.answer ||
        (await anthropicEvaluationProvider(bot).generate({
          message: item.message,
          locale: item.locale as 'en' | 'es',
          sources: kb.sources as Source[],
          history: employer
            ? (employerItem?.history || []).map((h) => ({
                role: h.role === 'assistant' ? ('assistant' as const) : ('user' as const),
                text: h.text,
              }))
            : [],
        }));
      result = {
        id,
        status: 'answered',
        locale: item.locale,
        answer: { ...answer, paragraphs: answer.paragraphs.map(redact) },
        latencyMs: Date.now() - started,
        links: safety ? [] : handoff?.links || employerLinks(bot),
        knowledgeVersion: kb.version,
        model: 'claude-sonnet-5-5',
        correctness: 'requires-source-review',
      };
    } catch (error) {
      result = {
        code: error instanceof ChatProviderError ? error.code : 'provider_unavailable',
        id,
        status: 'provider-unavailable',
        latencyMs: Date.now() - started,
      };
    }
    await send(['SET', key + ':result', JSON.stringify(result), 'EX', 31536000]);
    return Response.json(result, { headers });
  } catch {
    return Response.json({ id, status: 'storage-unavailable' }, { status: 503, headers });
  }
}
