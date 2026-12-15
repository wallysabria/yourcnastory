import type { BotId } from './bots.ts';
import type { Answer, Locale } from './policy.ts';
import employerUi from '../../content/chatbot/employer-ui.json' with { type: 'json' };
export type ChatLink = { label: string; href: string };
export function sectionHandoff(
  bot: BotId,
  message: string,
  locale: Locale,
): { answer: Answer; links: ChatLink[] } | null {
  if (
    bot === 'employers' &&
    /how do i become|i (?:want|need) to become|find.{0,25}(?:training|school).{0,20}near|i.{0,8}looking for.{0,12}(?:cna job|a job)|quiero ser|como (?:ser|convertirme)/i.test(
      message,
    )
  )
    return {
      answer: {
        locale: 'en',
        paragraphs: [employerUi.careerHandoff],
        sourceIds: [],
        outcome: 'handoff',
        suggestions: true,
      },
      links: [
        { label: 'Career Seekers', href: '/career-seekers/' },
        { label: 'Find a Training Facility', href: '/find-a-training-facility/' },
      ],
    };
  if (
    bot === 'careerSeekers' &&
    /(?:our|my) (?:facility|snf|nursing home)|i am an? (?:employer|administrator)|awards? for (?:our|my|a) facility|employer programs?|facility awards?|CNAP awards|how do employers|facility administrators|soy (?:empleador|administrador)|nuestra (?:institucion|institución|instalación)/i.test(
      message,
    )
  )
    return {
      answer: {
        locale,
        paragraphs: [
          locale === 'es'
            ? 'Para obtener información sobre CNAP para empleadores y administradores de centros, visita la sección Employers, disponible en inglés. Para asistencia personal, escribe a info@yourcnastory.org.'
            : 'For CNAP information for employers and facility administrators, visit the Employers section. For personal assistance, contact info@yourcnastory.org.',
        ],
        sourceIds: [],
        outcome: 'handoff',
        suggestions: true,
      },
      links: [{ label: 'Employers', href: '/employers/' }],
    };
  return null;
}
export function employerLinks(bot: BotId): ChatLink[] {
  return bot === 'employers'
    ? [
        { label: employerUi.advisor, href: '/train-and-gain/#contact_form' },
        { label: employerUi.contact, href: '/contact-us/' },
      ]
    : [];
}
