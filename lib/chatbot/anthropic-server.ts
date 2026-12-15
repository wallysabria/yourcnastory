import 'server-only';
import { teamTestingEnabled } from './team-config';
import { employerApproved, type BotId } from './bots';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import config from '@/content/chatbot/config.json';
import { chatStorage } from './storage-server';
import { createAnthropicProvider, ChatProviderError } from './anthropic';
/** Private evaluation only. Never selected by the public /api/chat route. */
export function anthropicEvaluationProvider(bot: BotId = 'careerSeekers') {
  if (
    bot === 'employers' &&
    !(config.bots.employers.promptApproved && config.bots.employers.testSetApproved)
  )
    throw new ChatProviderError();
  if (
    process.env.VERCEL_ENV !== 'preview' ||
    process.env.VERCEL_GIT_COMMIT_REF !==
      (bot === 'employers' ? 'phase-09-employers-chatbot' : 'phase-06-chatbot') ||
    config.provider !== 'anthropic' ||
    !process.env.ANTHROPIC_API_KEY
  )
    throw new ChatProviderError();
  const ledger = chatStorage();
  if (!ledger) throw new ChatProviderError();
  return createAnthropicProvider({
    apiKey: process.env.ANTHROPIC_API_KEY,
    modelId: config.modelId,
    monthlyUsd: config.monthlyUsd,
    visitorContactEmail: config.billing.visitorContactEmail,
    ledger,
    bot,
    system:
      bot === 'employers'
        ? readFileSync(join(process.cwd(), 'content/chatbot/employer-system.md'), 'utf8')
        : readFileSync(join(process.cwd(), 'content/chatbot/system.md'), 'utf8'),
  });
}

export function anthropicTeamProvider(bot: BotId = 'careerSeekers') {
  if (bot === 'employers' && !employerApproved()) throw new ChatProviderError();
  if (!teamTestingEnabled() || !process.env.ANTHROPIC_API_KEY) throw new ChatProviderError();
  const ledger = chatStorage();
  if (!ledger) throw new ChatProviderError();
  return createAnthropicProvider({
    apiKey: process.env.ANTHROPIC_API_KEY,
    modelId: config.modelId,
    monthlyUsd: config.monthlyUsd,
    visitorContactEmail: config.billing.visitorContactEmail,
    ledger,
    bot,
    system:
      bot === 'employers'
        ? readFileSync(join(process.cwd(), 'content/chatbot/employer-system.md'), 'utf8')
        : readFileSync(join(process.cwd(), 'content/chatbot/system.md'), 'utf8'),
  });
}
