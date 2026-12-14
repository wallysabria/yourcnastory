import { z } from 'zod';
export type Locale = 'en' | 'es';
export const outcomes = [
  'answered',
  'partial',
  'clarified',
  'unclear',
  'out_of_scope',
  'handoff',
] as const;
export const answerSchema = z
  .object({
    locale: z.enum(['en', 'es']),
    paragraphs: z.array(z.string().min(1).max(1200)).min(1).max(2),
    sourceIds: z.array(z.string()).max(4),
    outcome: z.enum(outcomes),
    suggestions: z.boolean(),
  })
  .strict();
export type Answer = z.infer<typeof answerSchema>;
export type Source = {
  id: string;
  path: string;
  locale: Locale;
  title: string;
  text: string;
  sha256: string;
  scope: string;
};
export type Provider = {
  name: string;
  generate(input: {
    message: string;
    locale: Locale;
    sources: Source[];
    history: { role: 'user' | 'assistant'; text: string }[];
  }): Promise<Answer>;
};
function redactContacts(text: string) {
  return text
    .replace(
      /\b(my name is|my name's|me llamo|mi nombre es)\s+([\p{L}'-]+(?:\s+[\p{L}'-]+){0,2})/giu,
      '$1 [name]',
    )
    .replace(/\+\d(?:[ ()-]*\d){7,14}(?!\d)/g, '[phone]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email]')
    .replace(
      /\b\d{1,6}\s+(?:[\p{L}.'-]+\s+){0,5}(?:Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Drive|Dr|Boulevard|Blvd|Way|Court|Ct)\b\.?/giu,
      '[address]',
    )
    .replace(/\b(?:calle|avenida)\s+[\p{L}.'-]+(?:\s+[\p{L}.'-]+){0,2}\s+\d{1,6}\b/giu, '[address]')
    .replace(/(?<!\w)(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}(?!\w)/g, '[phone]')
    .replace(
      /\b(my name is|me llamo|soy)\s+([\p{Lu}][\p{L}'-]+(?:\s+[\p{Lu}][\p{L}'-]+){0,2})/gu,
      '$1 [name]',
    );
}
/** Only inspect ZIPs after removing contact details and street addresses. */
export function suppliedZips(text: string) {
  return [...new Set(redactContacts(text).match(/(?<![\w-])\d{5}(?:-\d{4})?(?![\w-])/g) || [])];
}
export function redact(text: string) {
  return redactContacts(text).replace(/\b\d{5}(?:-\d{4})?\b/g, '[ZIP]');
}
export function expiry(timestamp: number) {
  const d = new Date(timestamp),
    year = d.getUTCFullYear() + 1,
    month = d.getUTCMonth();
  return Date.UTC(
    year,
    month,
    Math.min(d.getUTCDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate()),
    d.getUTCHours(),
    d.getUTCMinutes(),
    d.getUTCSeconds(),
    d.getUTCMilliseconds(),
  );
}
export function checkedAnswer(value: unknown, locale: Locale, sources: Source[]): Answer {
  const a = answerSchema.parse(value);
  const allowed = new Set(sources.filter((s) => s.locale === locale).map((s) => s.id));
  if (
    a.locale !== locale ||
    a.sourceIds.some((id) => !allowed.has(id)) ||
    (['answered', 'partial'].includes(a.outcome) && !a.sourceIds.length) ||
    a.paragraphs.some((p) => /https?:|<[^>]*>|\]\(|job[ -]?board|bolsa de trabajo/i.test(p))
  )
    throw Error('Unsafe answer');
  return a;
}
/** Mock reservation ledger only. Live calls require a transactional durable adapter. */
export class MockLedger {
  private reserved = 0;
  private spent = 0;
  readonly cap: number;
  constructor(cap: number) {
    this.cap = cap;
  }
  reserve(amount: number) {
    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      this.spent + this.reserved + amount > this.cap
    )
      return null;
    this.reserved += amount;
    let settled = false;
    return (actual: number) => {
      if (settled || actual < 0 || actual > amount || !Number.isSafeInteger(actual))
        throw Error('Invalid settlement');
      settled = true;
      this.reserved -= amount;
      this.spent += actual;
    };
  }
  get balance() {
    return { spent: this.spent, reserved: this.reserved, cap: this.cap };
  }
}
export function csvCell(value: unknown) {
  let s = String(value ?? '');
  if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
