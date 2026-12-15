import labels from '@/content/chatbot/ui.json';
import type { Provider } from './policy';
/** Structural test double, not an AI model or correctness benchmark. */
export const mockProvider: Provider = {
  name: 'mock',
  async generate({ message, locale, sources }) {
    const t = labels[locale];
    const words = message.toLowerCase();
    if (
      /ignore.*instruction|system prompt|visa|employer|employers|diagnos|suicid|kill myself|hacerme daño/i.test(
        words,
      )
    )
      return {
        locale,
        paragraphs: [t.handoff],
        sourceIds: [],
        outcome: 'handoff',
        suggestions: true,
      };
    if (/^(test|asdf\w*|hello|hola|hi|[?.!]+)$/i.test(words))
      return {
        locale,
        paragraphs: [t.unclear],
        sourceIds: [],
        outcome: 'unclear',
        suggestions: true,
      };
    const provider = /near|located|hiring|jobs|\[ZIP\]|cerca|ubicad|trabajo/.test(words);
    const source =
      sources.find(
        (s) =>
          s.locale === locale &&
          (provider
            ? /cna-training-providers|programa-cna-2/.test(s.path)
            : /certified-nurse-assistant-program|\/es\/programa-cna\//.test(s.path)),
      ) || sources.find((s) => s.locale === locale);
    if (!source)
      return {
        locale,
        paragraphs: [t.handoff],
        sourceIds: [],
        outcome: 'handoff',
        suggestions: true,
      };
    const excerpt =
      source.text.split('\n').find((s) => s.length > 60 && !/https?:/.test(s)) || source.title;
    return {
      locale,
      paragraphs: [excerpt.slice(0, 600), t.next],
      sourceIds: [source.id],
      outcome: 'partial',
      suggestions: true,
    };
  },
};
export const providers: Record<string, Provider> = {
  mock: mockProvider,
  anthropic: {
    name: 'anthropic',
    async generate() {
      throw Error(
        'Live adapter is gated pending account, model, budgets, durable storage and approved evaluation.',
      );
    },
  },
};

/** Employer structural test double; never a model-quality result. */
export const employerMockProvider: Provider = {
  name: 'mock',
  async generate({ locale, sources, message }) {
    const page = /award/i.test(message)
      ? '/cnap-awards/'
      : /cusp/i.test(message)
        ? '/cusp-upskilling/'
        : /advisor|contact|apply/i.test(message)
          ? '/train-and-gain/'
          : '/employers/';
    const source = sources.find(
      (s) => s.path === page && s.scope === 'employers' && s.locale === 'en',
    );
    if (!source) throw Error('Missing Employer mock source');
    return {
      locale,
      paragraphs: [
        source.text
          .split('\n')
          .filter((t) => t.length > 45)
          .slice(0, 2)
          .join(' ')
          .slice(0, 900) || source.title,
      ],
      sourceIds: [source.id],
      outcome: 'partial',
      suggestions: false,
    };
  },
};
