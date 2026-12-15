import config from '../../content/chatbot/config.json' with { type: 'json' };
import routes from '../../content/routing/slug-map.json' with { type: 'json' };
import careerKnowledge from '../../content/chatbot/generated/knowledge.json' with { type: 'json' };
import employerKnowledge from '../../content/chatbot/generated/employer-knowledge.json' with { type: 'json' };
import type { Locale, Source } from './policy.ts';
export type BotId = 'careerSeekers' | 'employers';
export function botForPage(path: string, locale: Locale): BotId | null {
  const route = routes.find((r) => r.path === path && r.locale === locale);
  if (!route) return null;
  return route.section === 'employers'
    ? locale === 'en' && config.bots.employers.pages.includes(path)
      ? 'employers'
      : null
    : 'careerSeekers';
}
export function employerApproved() {
  const bot = config.bots.employers;
  return bot.enabled && bot.promptApproved && bot.testSetApproved && bot.evaluationApproved;
}
export function sourcesFor(bot: BotId): Source[] {
  return (bot === 'employers' ? employerKnowledge.sources : careerKnowledge.sources) as Source[];
}
