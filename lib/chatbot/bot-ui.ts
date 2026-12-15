import careerUi from '../../content/chatbot/ui.json' with { type: 'json' };
import employerUi from '../../content/chatbot/employer-ui.json' with { type: 'json' };
import type { BotId } from './bots';
import type { Locale } from './policy';
export function uiFor(bot: BotId, locale: Locale) {
  return bot === 'employers' ? employerUi : careerUi[locale];
}
