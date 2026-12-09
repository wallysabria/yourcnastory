import { execFileSync } from 'node:child_process';
import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  restTransport,
  UpstashChatStorage,
  ChatStorageError,
  type RedisCommand,
} from '../lib/chatbot/storage';
const token = 'synthetic-test-token-never-a-real-secret';
test('storage transport rejects insecure or redirected credential destinations', async () => {
  for (const url of [
    'http://example.upstash.io',
    'https://evil.example',
    'https://a.upstash.io.evil.example',
    'https://user:pass@a.upstash.io',
    'https://a.upstash.io/path',
    'https://a.upstash.io?token=x',
  ])
    expect(() => restTransport(url, token)).toThrow(ChatStorageError);
  const send = restTransport('https://a.upstash.io', token, async () => {
    throw Error('Bearer ' + token);
  });
  await expect(send(['PING'])).rejects.toThrow('Chat storage is temporarily unavailable.');
});
test('storage transport disables redirects, caching and unsafe retries; errors never include credentials', async () => {
  let calls = 0;
  const send = restTransport('https://a.upstash.io', token, async (url, options) => {
    calls++;
    expect(url).toBe('https://a.upstash.io');
    expect(options?.redirect).toBe('error');
    expect(options?.cache).toBe('no-store');
    expect(options?.headers).toMatchObject({ Authorization: 'Bearer ' + token });
    return Response.json({ error: 'internal error ' + token });
  });
  await expect(send(['PING'])).rejects.toThrow('Chat storage is temporarily unavailable.');
  expect(calls).toBe(1);
});
test('storage failures and corrupt responses fail closed', async () => {
  for (const response of [
    () => new Response('', { status: 429 }),
    () => Response.json({ unexpected: true }),
    () => new Response('invalid json'),
  ]) {
    const send = restTransport('https://a.upstash.io', token, async () => response());
    await expect(send(['PING'])).rejects.toThrow(ChatStorageError);
  }
  await expect(
    new UpstashChatStorage('ycna:chat:preview:test', async () => null).ping(),
  ).rejects.toThrow(ChatStorageError);
});
test('turn storage redacts both sides and applies identical absolute expiration to index and record', async () => {
  const commands: RedisCommand[] = [];
  const storage = new UpstashChatStorage('ycna:chat:preview:test', async (c) => {
    commands.push(c);
    return 1;
  });
  const started = Date.parse('2024-02-29T12:00:00Z'),
    now = Date.parse('2024-03-01T12:00:00Z');
  const input = {
    id: randomUUID(),
    sessionId: randomUUID(),
    sessionStartedAt: started,
    locale: 'es' as const,
    page: '/es/aspirantes/',
    question: 'me llamo Maria Smith email reader@example.invalid phone (916) 555-1212 ZIP 95814',
    answer: 'Contact reader@example.invalid',
    sourceIds: [],
    outcome: 'handoff' as const,
    mock: true,
  };
  const row = await storage.saveTurn(input, now);
  expect(row.question + row.answer).not.toMatch(/Maria|Smith|example|555|95814/);
  expect(row.expiresAt).toBe(Date.parse('2025-02-28T12:00:00Z'));
  expect(commands).toHaveLength(1);
  expect(commands[0][0]).toBe('EVAL');
  expect(String(commands[0][1])).toContain('PEXPIREAT');
  expect(String(commands[0][1])).toContain('PXAT');
  await expect(storage.saveTurn(input, row.expiresAt + 1)).rejects.toThrow(ChatStorageError);
  await expect(storage.saveTurn({ ...input, sessionStartedAt: now + 1 }, now)).rejects.toThrow(
    ChatStorageError,
  );
});
test('expired records are not returned even before physical cleanup', async () => {
  const started = Date.parse('2024-01-01T00:00:00Z'),
    id = randomUUID();
  const storage = new UpstashChatStorage('ycna:chat:preview:test', async () =>
    JSON.stringify({
      id,
      sessionId: randomUUID(),
      sessionStartedAt: started,
      locale: 'en',
      page: '/',
      question: 'cost',
      answer: 'contact',
      sourceIds: [],
      outcome: 'handoff',
      mock: true,
      at: started,
      expiresAt: Date.parse('2025-01-01T00:00:00Z'),
    }),
  );
  expect(await storage.readTurn(id, Date.parse('2025-01-02T00:00:00Z'))).toBeNull();
});
test('budget calls reject invalid amounts before storage access and do not automatically release uncertain charges', async () => {
  const commands: RedisCommand[] = [];
  const storage = new UpstashChatStorage('ycna:chat:preview:test', async (c) => {
    commands.push(c);
    return 1;
  });
  for (const amount of [-1, 0, 1.5, NaN])
    await expect(
      storage.reserveBudget(randomUUID(), amount, { monthlyMicroUsd: 100, dailyMicroUsd: 50 }),
    ).rejects.toThrow();
  expect(commands).toHaveLength(0);
  const reservation = await storage.reserveBudget(randomUUID(), 10, {
    monthlyMicroUsd: 100,
    dailyMicroUsd: 50,
  });
  expect(reservation).toBeTruthy();
  expect(commands).toHaveLength(1);
  expect(String(commands[0][1])).not.toContain('DECR');
});

test('deployment build can import storage through native Node TypeScript stripping', () => {
  expect(() =>
    execFileSync(
      process.execPath,
      ['--input-type=module', '-e', "await import('./lib/chatbot/storage.ts')"],
      { windowsHide: true, timeout: 15000, stdio: 'pipe' },
    ),
  ).not.toThrow();
});
