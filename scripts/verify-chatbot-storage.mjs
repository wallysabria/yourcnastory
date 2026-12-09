import assert from 'node:assert/strict';
import { randomUUID, createHash } from 'node:crypto';
if (
  process.env.VERCEL_ENV !== 'preview' ||
  process.env.VERCEL_GIT_COMMIT_REF !== 'phase-06-chatbot'
) {
  console.log('Chatbot durable storage check skipped outside the dedicated preview branch.');
} else {
  const { UpstashChatStorage, restTransport } = await import('../lib/chatbot/storage.ts');
  const url = process.env.UPSTASH_REDIS_REST_URL,
    token = process.env.UPSTASH_REDIS_REST_TOKEN;
  assert(url && token, 'Dedicated chatbot preview requires both storage secrets.');
  assert.equal(
    new URL(url).hostname,
    'set-oriole-251102.upstash.io',
    'Unexpected database endpoint.',
  );
  const transport = restTransport(url, token);
  const namespace = 'ycna:chat:preview:verification-' + randomUUID();
  const storage = new UpstashChatStorage(namespace, transport);
  const checks = [];
  await storage.ping();
  checks.push('authenticated-ping');
  const expires = Date.now() + 90000,
    started = new Date(expires);
  started.setUTCFullYear(started.getUTCFullYear() - 1);
  const input = {
    id: randomUUID(),
    sessionId: randomUUID(),
    sessionStartedAt: started.getTime(),
    locale: 'en',
    page: '/career-seekers/',
    question:
      'my name is Sample Person email sample@example.invalid phone (916) 555-1212 at 123 Main Street 95814',
    answer: 'Use the approved contact page. sample@example.invalid',
    sourceIds: [],
    outcome: 'handoff',
    mock: true,
  };
  await storage.saveTurn(input);
  const row = await storage.readTurn(input.id);
  assert(row && row.mock && !/Sample|Person|example|555|123|95814/.test(row.question));
  assert(!row.answer.includes('example'));
  checks.push('redacted-write-and-read');
  assert.equal(row.expiresAt, expires);
  const ttl = await storage.timeToLive(input.id);
  assert(ttl > 0 && ttl <= 90000);
  const indexTtl = await transport(['PTTL', namespace + ':session:' + input.sessionId]);
  assert(indexTtl > 0 && indexTtl <= 90000);
  assert.equal(await storage.readTurn(input.id, expires + 1), null);
  checks.push('calendar-retention-and-index-expiry');
  const soon = new Date(Date.now() + 4000);
  soon.setUTCFullYear(soon.getUTCFullYear() - 1);
  const expiring = {
    ...input,
    id: randomUUID(),
    sessionId: randomUUID(),
    sessionStartedAt: soon.getTime(),
  };
  await storage.saveTurn(expiring);
  await new Promise((resolve) => setTimeout(resolve, 4500));
  assert.equal(await storage.readTurn(expiring.id), null);
  assert.equal(await storage.timeToLive(expiring.id), -2);
  checks.push('physical-expiration');
  const visitor = createHash('sha256').update(randomUUID()).digest('hex');
  const normal = await Promise.all(
    Array.from({ length: 30 }, () => storage.consumeRateLimit(visitor, 120, 60)),
  );
  assert(normal.every((r) => r.allowed));
  checks.push('thirty-normal-questions-allowed');
  const capped = createHash('sha256').update(randomUUID()).digest('hex');
  const race = await Promise.all(
    Array.from({ length: 20 }, () => storage.consumeRateLimit(capped, 5, 60)),
  );
  assert.equal(race.filter((r) => r.allowed).length, 5);
  checks.push('atomic-rate-limit');
  const caps = { monthlyMicroUsd: 100, dailyMicroUsd: 80 };
  const reserved = await Promise.all(
    Array.from({ length: 20 }, () =>
      storage.reserveBudget(randomUUID(), 10, caps, started.getTime()),
    ),
  );
  const accepted = reserved.filter(Boolean);
  assert.equal(accepted.length, 8);
  await storage.settleBudget(accepted[0], 5);
  await assert.rejects(storage.settleBudget(accepted[0], 5));
  await assert.rejects(storage.settleBudget(accepted[1], 11));
  const final = await storage.reserveBudget(randomUUID(), 5, caps, started.getTime());
  assert(final);
  assert.equal(await storage.reserveBudget(randomUUID(), 1, caps, started.getTime()), null);
  await storage.settleBudget(final, 0);
  checks.push('atomic-budget-reservation-settlement-and-no-double-refund');
  const monthlyStorage = new UpstashChatStorage(namespace + '-monthly', transport);
  const monthlyRace = await Promise.all(
    Array.from({ length: 12 }, () =>
      monthlyStorage.reserveBudget(
        randomUUID(),
        10,
        { monthlyMicroUsd: 30, dailyMicroUsd: 100 },
        started.getTime(),
      ),
    ),
  );
  assert.equal(monthlyRace.filter(Boolean).length, 3);
  checks.push('independent-atomic-monthly-cap');
  console.log(
    JSON.stringify({
      check: 'chatbot-upstash',
      passed: true,
      checks,
      syntheticDataOnly: true,
      maxTestRetentionSeconds: 90,
      modelCalls: 0,
    }),
  );
}
