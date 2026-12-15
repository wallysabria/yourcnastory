import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
export function reviewConfigured() {
  return (
    (process.env.CHAT_REVIEW_PASSWORD?.length || 0) >= 16 &&
    (process.env.CHAT_SESSION_SECRET?.length || 0) >= 40
  );
}
const digest = (s: string) => createHash('sha256').update(s).digest();
export function correctReviewPassword(value: string) {
  return (
    reviewConfigured() && timingSafeEqual(digest(value), digest(process.env.CHAT_REVIEW_PASSWORD!))
  );
}
const mac = (value: string) =>
  createHmac('sha256', process.env.CHAT_SESSION_SECRET!)
    .update('review:' + process.env.CHAT_REVIEW_PASSWORD + ':' + value)
    .digest('hex');
export function reviewToken(now = Date.now()) {
  const expires = String(now + 8 * 60 * 60 * 1000);
  return expires + '.' + mac(expires);
}
export function reviewAuthorized(value: string | undefined, now = Date.now()) {
  if (!reviewConfigured() || !value) return false;
  const parts = value.split('.');
  if (parts.length !== 2) return false;
  const [expires, signature] = parts;
  if (
    !/^\d{13}$/.test(expires) ||
    !signature ||
    !/^[a-f0-9]{64}$/.test(signature) ||
    Number(expires) <= now ||
    Number(expires) > now + 8 * 60 * 60 * 1000
  )
    return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(mac(expires)));
}
