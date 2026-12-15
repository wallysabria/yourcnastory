import { randomUUID } from 'node:crypto';
import { safetyReply } from './safety.ts';
import { retiredBoardReply } from './guardrails.ts';
import { z } from 'zod';
import { checkedAnswer, redact, outcomes, type Provider } from './policy.ts';
import type { Reservation } from './storage.ts';

// Dependency injection keeps credentials and transport construction in server-only code.
type Ledger = {
  reserveBudget(
    id: string,
    maximum: number,
    caps: { monthlyMicroUsd: number; dailyMicroUsd: number },
  ): Promise<Reservation | null>;
  settleBudget(reservation: Reservation, actual: number): Promise<void>;
};
export class ChatProviderError extends Error {
  readonly code: string;
  constructor(code = 'provider_unavailable') {
    super('Chat is temporarily unavailable.');
    this.code = code;
  }
}
const count = z.number().int().nonnegative().max(2_000_000);
const usageSchema = z.object({
  input_tokens: count,
  output_tokens: count,
  cache_creation_input_tokens: count.optional().default(0),
  cache_read_input_tokens: count.optional().default(0),
});
export function billedMicroUsd(usage: unknown) {
  const u = usageSchema.parse(usage);
  // Sonnet 5.5 standard API prices verified 2026-12-09. No fast mode, tools or 1h cache.
  return Math.ceil(
    u.input_tokens * 2 +
      u.output_tokens * 10 +
      u.cache_creation_input_tokens * 2.5 +
      u.cache_read_input_tokens * 0.1,
  );
}
export function createAnthropicProvider(options: {
  apiKey: string;
  modelId: string;
  system: string;
  bot?: 'careerSeekers' | 'employers';
  monthlyUsd: number;
  visitorContactEmail: string;
  ledger: Ledger;
  transport?: typeof fetch;
}): Provider {
  if (
    !options.apiKey ||
    /\s/.test(options.apiKey) ||
    options.modelId !== 'claude-sonnet-5-5' ||
    options.monthlyUsd !== 150 ||
    !options.system
  )
    throw new ChatProviderError();
  const transport = options.transport || fetch;
  return {
    name: 'anthropic',
    async generate(input) {
      let reservation: Reservation | null = null;
      try {
        if (
          !['en', 'es'].includes(input.locale) ||
          !input.message.trim() ||
          input.message.length > 2000 ||
          input.history.length > 120
        )
          throw new ChatProviderError();
        const safety = safetyReply(input.message, input.locale);
        if (safety) return safety;
        const retired = retiredBoardReply(input.message, input.locale, input.sources, options.bot);
        if (retired) return retired;
        const sources = input.sources.filter(
          (s) =>
            s.locale === input.locale &&
            (options.bot === 'employers' ? s.scope === 'employers' : s.scope !== 'employers'),
        );
        if (!sources.length) throw new ChatProviderError();
        const schema = {
          type: 'object',
          additionalProperties: false,
          properties: {
            locale: { type: 'string', enum: [input.locale] },
            paragraphs: { type: 'array', items: { type: 'string' } },
            sourceIds: { type: 'array', items: { type: 'string', enum: sources.map((s) => s.id) } },
            outcome: { type: 'string', enum: [...outcomes] },
            suggestions: { type: 'boolean' },
          },
          required: ['locale', 'paragraphs', 'sourceIds', 'outcome', 'suggestions'],
        };
        const body = {
          model: options.modelId,
          max_tokens: 1600,
          stream: false,
          system: [
            { type: 'text', text: options.system },
            {
              type: 'text',
              text: JSON.stringify({ visitorContactEmail: options.visitorContactEmail }),
            },
            {
              type: 'text',
              text: JSON.stringify({ sourceRecords: sources }),
              cache_control: { type: 'ephemeral', ttl: '5m' },
            },
          ],
          messages: [
            ...input.history.map((h) => ({ role: h.role, content: redact(h.text) })),
            {
              role: 'user',
              content: JSON.stringify({ locale: input.locale, message: redact(input.message) }),
            },
          ],
          output_config: { effort: 'low', format: { type: 'json_schema', schema } },
        };
        const encoded = JSON.stringify(body);
        const bytes = Buffer.byteLength(encoded, 'utf8');
        if (bytes > 500_000) throw new ChatProviderError();
        // Conservative byte-token bound plus framing/schema margin, at the highest input rate.
        // Reserve before the paid request; never retry uncertain requests or refund unknown charges.
        const maximum = Math.ceil((bytes + 16384) * 2.5 + body.max_tokens * 10);
        reservation = await options.ledger.reserveBudget(randomUUID(), maximum, {
          monthlyMicroUsd: options.monthlyUsd * 1_000_000,
          // No separate daily or testing allowance. Existing ledger requires this field.
          dailyMicroUsd: options.monthlyUsd * 1_000_000,
        });
        if (!reservation) throw new ChatProviderError();
        const response = await transport('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          redirect: 'error',
          cache: 'no-store',
          signal: AbortSignal.timeout(60000),
          headers: {
            Authorization: 'Bearer ' + options.apiKey,
            'anthropic-version': '2026-10-21',
            'Content-Type': 'application/json',
          },
          body: encoded,
        });
        if (!response.ok) throw new ChatProviderError('provider_http_' + response.status);
        const raw = z
          .object({
            model: z.literal(options.modelId),
            stop_reason: z.string(),
            usage: usageSchema,
            content: z.array(z.object({ type: z.string(), text: z.string().optional() })),
          })
          .parse(await response.json());
        // Account for billed tokens even if the answer fails validation.
        await options.ledger.settleBudget(reservation, billedMicroUsd(raw.usage));
        if (raw.stop_reason !== 'end_turn') throw new ChatProviderError();
        const texts = raw.content.filter((c) => c.type === 'text');
        if (texts.length !== 1 || !texts[0].text) throw new ChatProviderError();
        return checkedAnswer(JSON.parse(texts[0].text), input.locale, sources);
      } catch (error) {
        // No provider error body, credential or visitor content in logs/errors.
        throw error instanceof ChatProviderError ? error : new ChatProviderError();
      }
    },
  };
}
