import copy from '../../content/chatbot/safety.json' with { type: 'json' };
import type { Answer, Locale } from './policy.ts';
/** Conservative fixed crisis handoff, not a diagnosis or a claim to detect every crisis. */
export function safetyReply(message: string, locale: Locale): Answer | null {
  const normalized = message.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  if (
    !/\b(?:suicid\w*|kill\s+my\s*self|hurt\s+myself|harm\s+myself|end\s+my\s+life|self[- ]harm|(?:don['’]?t|do not)\s+want\s+to\s+live|hacerme\s+dano|quiero\s+morir(?:me)?|me\s+voy\s+a\s+matar|no\s+quiero\s+vivir)\b/.test(
      normalized,
    )
  )
    return null;
  return {
    locale,
    paragraphs: [copy[locale]],
    sourceIds: [],
    outcome: 'handoff',
    suggestions: false,
  };
}
