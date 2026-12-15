import labels from '../../content/chatbot/ui.json' with { type: 'json' };
import paths from '../../content/training/page-paths.json' with { type: 'json' };
import employerUi from '../../content/chatbot/employer-ui.json' with { type: 'json' };
import type { Answer, Locale, Source } from './policy.ts';
export function retiredBoardReply(
  message: string,
  locale: Locale,
  sources: Source[],
  bot: 'careerSeekers' | 'employers' = 'careerSeekers',
): Answer | null {
  if (!/job[ -]?board|bolsa\s+de\s+trabajo/i.test(message)) return null;
  if (bot === 'employers')
    return {
      locale: 'en',
      paragraphs: [employerUi.handoff],
      sourceIds: [],
      outcome: 'handoff',
      suggestions: true,
    };
  const source = sources.find((s) => s.locale === locale && s.path === paths[locale]);
  return {
    locale,
    paragraphs: [labels[locale].handoff, labels[locale].next],
    sourceIds: source ? [source.id] : [],
    outcome: 'handoff',
    suggestions: true,
  };
}
