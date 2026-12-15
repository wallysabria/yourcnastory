import { createHmac } from 'node:crypto';
import { chatStorage } from '@/lib/chatbot/storage-server';
import { correctReviewPassword, reviewConfigured, reviewToken } from '@/lib/chatbot/review-auth';
export const runtime = 'nodejs';
const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
export async function POST(request: Request) {
  if (!reviewConfigured()) return new Response(null, { status: 404, headers });
  const url = new URL(request.url);
  if (request.headers.get('origin') !== url.origin)
    return new Response(null, { status: 403, headers });
  try {
    const storage = chatStorage();
    if (storage) {
      const ip = request.headers.get('x-vercel-forwarded-for') || 'local';
      const key = createHmac('sha256', process.env.CHAT_SESSION_SECRET!)
        .update('review-login:' + ip)
        .digest('hex');
      if (!(await storage.consumeRateLimit(key, 10)).allowed)
        return new Response('Please try again later.', { status: 429, headers });
    } else if (
      process.env.CHAT_MOCK_TEST_MODE !== 'true' ||
      process.env.VERCEL_ENV === 'production'
    )
      return new Response(null, { status: 503, headers });
    if (Number(request.headers.get('content-length') || 0) > 1024)
      return new Response(null, { status: 413, headers });
    const reader = request.body?.getReader();
    if (!reader) throw Error();
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > 1024) {
        await reader.cancel();
        throw Error();
      }
      chunks.push(part.value);
    }
    const password =
      new URLSearchParams(Buffer.concat(chunks).toString('utf8')).get('password') || '';
    if (!correctReviewPassword(password))
      return new Response('Sign-in failed.', { status: 401, headers });
    return new Response(null, {
      status: 303,
      headers: {
        ...headers,
        Location: '/internal/chatbot-review/',
        'Set-Cookie': `ycna_review=${reviewToken()}; HttpOnly; SameSite=Strict; Path=/internal/chatbot-review; Max-Age=28800${url.protocol === 'https:' ? '; Secure' : ''}`,
      },
    });
  } catch {
    return new Response('Review access is temporarily unavailable.', { status: 503, headers });
  }
}
