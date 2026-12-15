import { z } from 'zod';
import { redact, expiry, outcomes } from './policy.ts';

export class ChatStorageError extends Error {
  constructor() {
    super('Chat storage is temporarily unavailable.');
    this.name = 'ChatStorageError';
  }
}
export type RedisCommand = (string | number)[];
export type RedisTransport = (command: RedisCommand) => Promise<unknown>;
export function restTransport(
  url: string,
  token: string,
  transport: typeof fetch = fetch,
): RedisTransport {
  const parsed = new URL(url);
  if (
    parsed.protocol !== 'https:' ||
    !/^[a-z0-9-]+\.upstash\.io$/.test(parsed.hostname) ||
    parsed.port ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    parsed.pathname !== '/' ||
    !token ||
    /\s/.test(token)
  )
    throw new ChatStorageError();
  return async (command) => {
    try {
      const response = await transport(parsed.origin, {
        method: 'POST',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
        headers: {
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json',
          'User-Agent': 'yourcnastory-chatbot',
        },
        body: JSON.stringify(command),
      });
      if (!response.ok) throw new ChatStorageError();
      const value: unknown = await response.json();
      if (!value || typeof value !== 'object' || !('result' in value) || 'error' in value)
        throw new ChatStorageError();
      return value.result;
    } catch {
      throw new ChatStorageError();
    }
  };
}
const identifier = z.uuid();
const positive = z.number().int().positive().max(1_000_000_000_000);
const turnInput = z
  .object({
    bot: z.enum(['careerSeekers', 'employers']).optional(),
    id: identifier,
    sessionId: identifier,
    sessionStartedAt: z.number().int().positive(),
    locale: z.enum(['en', 'es']),
    page: z.string().regex(/^\/(?:[a-z0-9-]+\/)*$/),
    question: z.string().min(1).max(2000),
    answer: z.string().min(1).max(2402),
    sourceIds: z.array(z.string().regex(/^[a-f0-9]{16}$/)).max(4),
    outcome: z.enum(outcomes),
    mock: z.boolean(),
  })
  .strict();
export type StoredTurnInput = z.infer<typeof turnInput>;
const storedTurn = turnInput.extend({ at: z.number().int(), expiresAt: z.number().int() });
export const storageScripts = {
  save: `local now = redis.call('TIME'); local ms = tonumber(now[1])*1000+math.floor(tonumber(now[2])/1000)
if tonumber(ARGV[2]) <= ms then return 0 end
local old = redis.call('GET', KEYS[1]); if old then if old == ARGV[1] then return 2 else return 0 end end
redis.call('SET', KEYS[1], ARGV[1], 'PXAT', ARGV[2])
redis.call('ZADD', KEYS[2], ARGV[3], ARGV[4]); redis.call('PEXPIREAT', KEYS[2], ARGV[2]);
redis.call('ZADD', KEYS[3], ARGV[3], ARGV[4]);
redis.call('ZREMRANGEBYSCORE',KEYS[3],'-inf',ms-31622400000)
local ttl=redis.call('PTTL',KEYS[3]); if ttl < 0 or ms+ttl < tonumber(ARGV[2]) then redis.call('PEXPIREAT', KEYS[3], ARGV[2]) end; return 1`,
  rate: `local current = tonumber(redis.call('GET', KEYS[1]) or '0')
if current >= tonumber(ARGV[1]) then return {0,current,redis.call('TTL',KEYS[1])} end
local count=redis.call('INCR',KEYS[1]); if count == 1 then redis.call('EXPIRE',KEYS[1],ARGV[2]) end
return {1,count,redis.call('TTL',KEYS[1])}`,
  reserve: `if redis.call('EXISTS',KEYS[3]) == 1 then return 0 end
local month=tonumber(redis.call('GET',KEYS[1]) or '0'); local day=tonumber(redis.call('GET',KEYS[2]) or '0')
local amount=tonumber(ARGV[1]); if month+amount > tonumber(ARGV[2]) or day+amount > tonumber(ARGV[3]) then return 0 end
redis.call('INCRBY',KEYS[1],amount); redis.call('INCRBY',KEYS[2],amount)
redis.call('PEXPIREAT',KEYS[1],ARGV[4]); redis.call('PEXPIREAT',KEYS[2],ARGV[4])
redis.call('HSET',KEYS[3],'amount',ARGV[1],'state','reserved','month',KEYS[1],'day',KEYS[2])
redis.call('PEXPIREAT',KEYS[3],ARGV[4]); return 1`,
  settle: `if redis.call('HGET',KEYS[3],'state') ~= 'reserved' then return 0 end
if redis.call('HGET',KEYS[3],'month') ~= KEYS[1] or redis.call('HGET',KEYS[3],'day') ~= KEYS[2] then return 0 end
local amount=tonumber(redis.call('HGET',KEYS[3],'amount')); local actual=tonumber(ARGV[1])
if actual < 0 or actual > amount then return 0 end
redis.call('DECRBY',KEYS[1],amount-actual); redis.call('DECRBY',KEYS[2],amount-actual)
redis.call('HSET',KEYS[3],'state','settled','actual',ARGV[1]); return 1`,
};
export type Reservation = { id: string; month: string; day: string };
export class UpstashChatStorage {
  readonly namespace: string;
  private readonly send: RedisTransport;
  constructor(namespace: string, send: RedisTransport) {
    if (!/^ycna:chat:(preview|production):[a-z0-9-]{1,80}$/.test(namespace))
      throw new ChatStorageError();
    this.namespace = namespace;
    this.send = send;
  }
  private key(kind: string, id: string) {
    return this.namespace + ':' + kind + ':' + id;
  }
  private eval(script: string, keys: string[], args: (string | number)[]) {
    return this.send(['EVAL', script, keys.length, ...keys, ...args]);
  }
  async ping() {
    if ((await this.send(['PING'])) !== 'PONG') throw new ChatStorageError();
  }
  async saveTurn(input: StoredTurnInput, now = Date.now()) {
    const parsed = turnInput.parse(input);
    const expiresAt = expiry(parsed.sessionStartedAt);
    if (parsed.sessionStartedAt > now || expiresAt <= now) throw new ChatStorageError();
    const record = {
      ...parsed,
      bot: parsed.bot || 'careerSeekers',
      question: redact(parsed.question),
      answer: redact(parsed.answer),
      at: now,
      expiresAt,
    };
    const result = await this.eval(
      storageScripts.save,
      [
        this.key('turn', parsed.id),
        this.key('session', parsed.sessionId),
        this.key('review', 'turns'),
      ],
      [JSON.stringify(record), expiresAt, now, parsed.id],
    );
    if (result !== 1 && result !== 2) throw new ChatStorageError();
    return record;
  }
  async readTurn(id: string, now = Date.now()) {
    identifier.parse(id);
    const raw = await this.send(['GET', this.key('turn', id)]);
    if (raw === null) return null;
    try {
      const record = storedTurn.parse(JSON.parse(String(raw)));
      if (record.id !== id || record.expiresAt !== expiry(record.sessionStartedAt))
        throw new ChatStorageError();
      return record.expiresAt <= now ? null : record;
    } catch {
      throw new ChatStorageError();
    }
  }
  async recentTurns(limit = 250) {
    z.number().int().min(1).max(250).parse(limit);
    const ids = z
      .array(identifier)
      .max(250)
      .parse(await this.send(['ZREVRANGE', this.key('review', 'turns'), 0, limit - 1]));
    const rows = [];
    for (let i = 0; i < ids.length; i += 10) {
      rows.push(...(await Promise.all(ids.slice(i, i + 10).map((id) => this.readTurn(id)))));
    }
    return rows.filter((r) => r !== null);
  }
  async timeToLive(id: string) {
    identifier.parse(id);
    const result = await this.send(['PTTL', this.key('turn', id)]);
    if (typeof result !== 'number' || !Number.isSafeInteger(result)) throw new ChatStorageError();
    return result;
  }
  async consumeRateLimit(visitorHash: string, limit = 120, windowSeconds = 3600) {
    z.string()
      .regex(/^[a-f0-9]{64}$/)
      .parse(visitorHash);
    positive.parse(limit);
    positive.max(86400).parse(windowSeconds);
    const result = await this.eval(
      storageScripts.rate,
      [this.key('rate', visitorHash)],
      [limit, windowSeconds],
    );
    const [allowed, count, retryAfter] = z
      .tuple([
        z.union([z.literal(0), z.literal(1)]),
        z.number().int().nonnegative(),
        z.number().int().nonnegative(),
      ])
      .parse(result);
    return { allowed: allowed === 1, count, retryAfter: Math.max(1, retryAfter) };
  }
  async reserveBudget(
    id: string,
    maximumMicroUsd: number,
    caps: { monthlyMicroUsd: number; dailyMicroUsd: number },
    now = Date.now(),
  ): Promise<Reservation | null> {
    identifier.parse(id);
    positive.parse(maximumMicroUsd);
    positive.parse(caps.monthlyMicroUsd);
    positive.parse(caps.dailyMicroUsd);
    const day = new Date(now).toISOString().slice(0, 10),
      month = day.slice(0, 7);
    const reservation = { id, month, day };
    const result = await this.eval(storageScripts.reserve, this.budgetKeys(reservation), [
      maximumMicroUsd,
      caps.monthlyMicroUsd,
      caps.dailyMicroUsd,
      expiry(now),
    ]);
    if (result !== 0 && result !== 1) throw new ChatStorageError();
    return result === 1 ? reservation : null;
  }
  private budgetKeys(reservation: Reservation) {
    identifier.parse(reservation.id);
    z.string()
      .regex(/^\d{4}-\d{2}$/)
      .parse(reservation.month);
    z.string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .parse(reservation.day);
    if (!reservation.day.startsWith(reservation.month + '-')) throw new ChatStorageError();
    return [
      this.key('month', reservation.month),
      this.key('day', reservation.day),
      this.key('reservation', reservation.id),
    ];
  }
  async settleBudget(reservation: Reservation, actualMicroUsd: number) {
    z.number().int().min(0).max(1_000_000_000_000).parse(actualMicroUsd);
    const result = await this.eval(storageScripts.settle, this.budgetKeys(reservation), [
      actualMicroUsd,
    ]);
    if (result !== 1) throw new ChatStorageError();
  }
}
