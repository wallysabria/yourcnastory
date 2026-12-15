export async function POST(request: Request) {
  const url = new URL(request.url);
  if (request.headers.get('origin') !== url.origin) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 303,
    headers: {
      Location: '/internal/chatbot-review/',
      'Cache-Control': 'no-store',
      'Set-Cookie': `ycna_review=; HttpOnly; SameSite=Strict; Path=/internal/chatbot-review; Max-Age=0${url.protocol === 'https:' ? '; Secure' : ''}`,
    },
  });
}
