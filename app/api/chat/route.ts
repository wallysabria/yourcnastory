import { botForPage } from '@/lib/chatbot/bots';
import { teamTestingEnabled } from '@/lib/chatbot/team-config';
import { teamChat } from '@/lib/chatbot/team-runtime';
import {
  mockAuthorized,
  mockChat,
  mockCsv,
  mockReview,
  requestSchema,
  sessionFor,
} from '@/lib/chatbot/runtime';
const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (teamTestingEnabled()) return teamChat(request);
  if (!mockAuthorized(request.headers.get('x-chat-mock-key')))
    return Response.json({ code: 'unavailable' }, { status: 404, headers });
  const origin = request.headers.get('origin');
  if (origin && origin !== `${new URL(request.url).protocol}//${request.headers.get('host')}`)
    return Response.json({ code: 'unavailable' }, { status: 403, headers });
  if (Number(request.headers.get('content-length') || 0) > 16384)
    return Response.json({ code: 'unavailable' }, { status: 413, headers });
  try {
    const reader = request.body?.getReader();
    let size = 0;
    const chunks: Uint8Array[] = [];
    if (!reader) return Response.json({ code: 'unavailable' }, { status: 400, headers });
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16384) {
        await reader.cancel();
        return Response.json({ code: 'unavailable' }, { status: 413, headers });
      }
      chunks.push(value);
    }
    const text = Buffer.concat(chunks).toString('utf8');
    if (Buffer.byteLength(text) > 16384)
      return Response.json({ code: 'unavailable' }, { status: 413, headers });
    const parsed = requestSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return Response.json({ code: 'unavailable' }, { status: 400, headers });
    const bot = botForPage(parsed.data.page, parsed.data.locale);
    if (!bot) return Response.json({ code: 'unavailable' }, { status: 400, headers });
    const session = sessionFor(request.headers.get('cookie'), bot);
    const reply = await mockChat(session.id, parsed.data);
    return Response.json(reply, {
      headers: {
        ...headers,
        'Set-Cookie': `${session.cookieName}=${session.token}; HttpOnly; SameSite=Strict; Path=/api/chat/; Max-Age=86400${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`,
      },
    });
  } catch {
    return Response.json({ code: 'unavailable' }, { status: 429, headers });
  }
}
export async function GET(request: Request) {
  if (!mockAuthorized(request.headers.get('x-chat-mock-key')))
    return new Response(null, { status: 404, headers });
  const url = new URL(request.url);
  return url.searchParams.get('format') === 'csv'
    ? new Response(mockCsv(url.searchParams.get('q') || ''), {
        headers: {
          ...headers,
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="mock-chat-review.csv"',
        },
      })
    : Response.json(mockReview(url.searchParams.get('q') || ''), { headers });
}
