import 'server-only';
import { safetyReply } from './safety';
import { nearbyFacilityReply } from './facilities';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import config from '@/content/chatbot/config.json';
import knowledge from '@/content/chatbot/generated/knowledge.json';
import routes from '@/content/routing/slug-map.json';
import { anthropicTeamProvider } from './anthropic-server';
import { teamTestingEnabled } from './team-config';
import { chatStorage } from './storage-server';
import { restTransport } from './storage';
import { redact, type Source } from './policy';
const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const schema = z
  .object({
    message: z.string().trim().min(1).max(2000),
    locale: z.enum(['en', 'es']),
    page: z.string().max(300),
  })
  .strict();
const historySchema = z
  .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(2402) }))
  .max(120);
export async function teamChat(request: Request) {
  if (!teamTestingEnabled())
    return Response.json({ code: 'unavailable' }, { status: 404, headers });
  const url = new URL(request.url);
  if (process.env.VERCEL_ENV === 'production' && url.hostname !== 'yourcnastory.vercel.app')
    return new Response(null, { status: 404, headers });
  if (request.headers.get('origin') && request.headers.get('origin') !== url.origin)
    return new Response(null, { status: 403, headers });
  try {
    if (Number(request.headers.get('content-length') || 0) > 16384) throw Error();
    const reader = request.body?.getReader();
    if (!reader) throw Error();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > 16384) {
        await reader.cancel();
        throw Error();
      }
      chunks.push(part.value);
    }
    const body = Buffer.concat(chunks).toString('utf8');
    const input = schema.parse(JSON.parse(body));
    const page = routes.find((r) => r.path === input.page && r.section !== 'employers');
    if (!page) throw Error();
    const secret =
      process.env.CHAT_SESSION_SECRET ||
      (process.env.VERCEL_ENV === 'preview' ? process.env.CHAT_EVALUATION_KEY : '');
    if (!secret || secret.length < 40) throw Error();
    const mac = (s: string) =>
      createHmac('sha256', secret)
        .update('chat-session:' + s)
        .digest('hex');
    const token =
      request.headers
        .get('cookie')
        ?.split(';')
        .map((s) => s.trim())
        .find((s) => s.startsWith('ycna_chat='))
        ?.slice(10) || '';
    let [id, started, signature] = token.split('.');
    const now = Date.now();
    if (
      !/^[a-f0-9-]{36}$/.test(id || '') ||
      !/^\d{13}$/.test(started || '') ||
      !/^[a-f0-9]{64}$/.test(signature || '') ||
      Number(started) > now ||
      now - Number(started) > 86400000 ||
      !timingSafeEqual(Buffer.from(signature), Buffer.from(mac(id + '.' + started)))
    ) {
      id = randomUUID();
      started = String(now);
      signature = mac(id + '.' + started);
    }
    const send = restTransport(
      process.env.UPSTASH_REDIS_REST_URL!,
      process.env.UPSTASH_REDIS_REST_TOKEN!,
    );
    const storage = chatStorage();
    if (!storage) throw Error();
    const ip =
      request.headers.get('x-vercel-forwarded-for') ||
      request.headers.get('x-forwarded-for') ||
      'local';
    if (
      !(await storage.consumeRateLimit(mac('ip:' + ip), 600)).allowed ||
      !(await storage.consumeRateLimit(mac(id), 120)).allowed
    )
      return Response.json({ code: 'unavailable' }, { status: 429, headers });
    const key = 'ycna:chat:preview:team-session:' + id;
    if ((await send(['SET', key + ':lock', 'locked', 'NX', 'EX', 90])) !== 'OK')
      return Response.json({ code: 'unavailable' }, { status: 429, headers });
    try {
      const saved = await send(['GET', key]);
      const history = historySchema.parse(typeof saved === 'string' ? JSON.parse(saved) : []);
      if (history.length >= config.maxUserTurns * 2) throw Error();
      const question = redact(input.message);
      const reply =
        safetyReply(input.message, input.locale) ||
        nearbyFacilityReply(input.message, input.locale, knowledge.sources as Source[], history) ||
        (await anthropicTeamProvider().generate({
          message: question,
          locale: input.locale,
          sources: knowledge.sources as Source[],
          history,
        }));
      await storage.saveTurn({
        id: randomUUID(),
        sessionId: id,
        sessionStartedAt: Number(started),
        locale: input.locale,
        page: input.page,
        question,
        answer: reply.paragraphs.join('\n\n'),
        sourceIds: reply.sourceIds,
        outcome: reply.outcome,
        mock: false,
      });
      history.push(
        { role: 'user', text: question },
        { role: 'assistant', text: redact(reply.paragraphs.join('\n\n')) },
      );
      await send(['SET', key, JSON.stringify(history), 'EX', 86400]);
      return Response.json(
        {
          ...reply,
          citations: reply.sourceIds.map((sourceId) => {
            const source = knowledge.sources.find((s) => s.id === sourceId)!;
            return { label: source.title, href: source.path };
          }),
        },
        {
          headers: {
            ...headers,
            'Set-Cookie': `ycna_chat=${id}.${started}.${signature}; HttpOnly; SameSite=Strict; Path=/api/chat; Max-Age=86400${url.protocol === 'https:' ? '; Secure' : ''}`,
          },
        },
      );
    } finally {
      await send(['DEL', key + ':lock']);
    }
  } catch {
    return Response.json({ code: 'unavailable' }, { status: 503, headers });
  }
}
