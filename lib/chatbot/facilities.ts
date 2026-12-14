import data from '@/content/training/facilities.json' with { type: 'json' };
import zipAreas from '@/public/training-finder/zip-areas.json' with { type: 'json' };
import labels from '@/content/chatbot/facility-replies.json' with { type: 'json' };
import { findFacilities, type Facility } from '@/lib/training-finder';
import { checkedAnswer, suppliedZips, type Answer, type Locale, type Source } from './policy';

type History = { role: 'user' | 'assistant'; text: string }[];
const localIntent =
  /train|facilit|provider|program|near|school|centro|escuela|capacit|proveedor|cerca|codigo postal|código postal/i;
/** Raw ZIP is used only in this request; never returned, stored, or sent to the model. */
export function nearbyFacilityReply(
  message: string,
  locale: Locale,
  sources: Source[],
  history: History = [],
): Answer | null {
  const zips = [...new Set(suppliedZips(message).map((zip) => zip.slice(0, 5)))];
  if (!zips.length) return null;
  const bareZip = /^(?:zip(?: code)?|c[oó]digo postal)?[\s:]*\d{5}(?:-\d{4})?[.!?\s]*$/i.test(
    message.trim(),
  );
  const previous = history.at(-1)?.text || '';
  if (!bareZip && !localIntent.test(message) && !localIntent.test(previous)) return null;
  const source = sources.find(
    (s) =>
      s.locale === locale &&
      /\/(?:find-a-training-facility|encuentra-un-centro-de-capacitacion)\/$/.test(s.path),
  );
  if (!source) return null;
  const t = labels[locale];
  const answer = (paragraphs: string[], outcome: Answer['outcome'] = 'partial') =>
    checkedAnswer(
      {
        locale,
        paragraphs,
        sourceIds: [source.id],
        outcome,
        suggestions: false,
      },
      locale,
      sources,
    );
  if (zips.length !== 1) return answer([t.ambiguous, t.next]);
  const coordinates = (zipAreas as Record<string, number[]>)[zips[0].slice(0, 5)];
  if (!coordinates) return answer([t.unknown, t.next]);
  const earnAndLearn = /earn\s*(?:and|&)\s*learn|gan[ae]r?\s+y\s+aprend|gana\s+y\s+aprende/i.test(
    message + ' ' + previous,
  );
  const facilities = findFacilities(
    (data.facilities as Facility[]).filter(
      (f) =>
        f.address && f.location && !/^P\.?O\.?\s*Box/i.test(f.address) && !f.sourceNotes?.length,
    ),
    {
      query: '',
      city: '',
      county: '',
      radius: 50,
      origin: { lat: coordinates[0], lon: coordinates[1] },
      trainingType: earnAndLearn ? 'earn-and-learn' : '',
    },
  )
    .filter((f) => f.distance !== undefined)
    .slice(0, 3);
  if (!facilities.length) return answer([t.empty, t.next]);
  const listings = facilities.map((f) => {
    const distance = t.distance.replace('{miles}', f.distance!.toFixed(1));
    return `${f.name} — ${f.address}, ${f.city}; ${distance}${f.location?.precision === 'zip-area' ? ` (${t.zipArea})` : ''}${f.earnAndLearn === true ? `; ${t.earnAndLearn}` : ''}${f.phone ? `; ${f.phone}` : ''}.`;
  });
  return answer([t.intro + ' ' + t.next, listings.join('\n')], 'answered');
}
