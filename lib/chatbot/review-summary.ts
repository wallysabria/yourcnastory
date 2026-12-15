export type ReviewRow = {
  bot?: string;
  sessionId?: string;
  session?: string;
  at: number | string;
  locale: string;
  question: string;
  answer: string;
  outcome: string;
  page: string;
};
export function reviewSummary(rows: ReviewRow[], now = Date.now()) {
  const week = rows.filter(
    (r) => (typeof r.at === 'number' ? r.at : Date.parse(r.at)) >= now - 7 * 86400000,
  );
  const counts = (values: string[]) =>
    Object.fromEntries([...new Set(values)].map((v) => [v, values.filter((x) => x === v).length]));
  const topic = (q: string) =>
    /award|fund|reimburs/i.test(q)
      ? 'Awards/funding'
      : /cusp|upskill/i.test(q)
        ? 'CUSP'
        : /apply|application|advisor|contact/i.test(q)
          ? 'Applications/contact'
          : /earn|learn/i.test(q)
            ? 'Earn and Learn'
            : /natp|dsd/i.test(q)
              ? 'NATP/DSD'
              : 'Other';
  return {
    turns: week.length,
    sessions: new Set(week.map((r) => r.sessionId || r.session)).size,
    outcomes: counts(week.map((r) => r.outcome)),
    languages: counts(week.map((r) => r.locale)),
    topics: counts(week.map((r) => topic(r.question))),
    signups: 'Not connected; no signup events recorded by this interface.',
  };
}
