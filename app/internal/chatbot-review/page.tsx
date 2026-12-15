import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { reviewAuthorized, reviewConfigured } from '@/lib/chatbot/review-auth';
import { chatStorage } from '@/lib/chatbot/storage-server';
import { mockReview } from '@/lib/chatbot/runtime';
import { reviewSummary, type ReviewRow } from '@/lib/chatbot/review-summary';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Private chatbot review',
  robots: { index: false, follow: false },
};
export default async function Review({
  searchParams,
}: {
  searchParams: Promise<{ bot?: string }>;
}) {
  if (!reviewConfigured()) notFound();
  if (!reviewAuthorized((await cookies()).get('ycna_review')?.value))
    return (
      <main className="chat-review">
        <h1>Chatbot review</h1>
        <form action="/api/internal/chatbot-review-login/" method="post">
          <label htmlFor="review-password">Review password</label>
          <input
            id="review-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={200}
          />
          <button>Sign in</button>
        </form>
      </main>
    );
  const query = await searchParams;
  const bot = ['careerSeekers', 'employers'].includes(query.bot || '') ? query.bot : undefined;
  let rows: ReviewRow[] = [];
  let error = false;
  try {
    const storage = chatStorage();
    if (storage) rows = await storage.recentTurns();
    else if (process.env.CHAT_MOCK_TEST_MODE === 'true' && process.env.VERCEL_ENV !== 'production')
      rows = mockReview().rows;
    else error = true;
  } catch {
    error = true;
  }
  rows = rows.filter((r) => !bot || (r.bot || 'careerSeekers') === bot);
  const summary = reviewSummary(rows);
  return (
    <main className="chat-review">
      <h1>Chatbot review</h1>
      <form action="/api/internal/chatbot-review-logout/" method="post">
        <button>Sign out</button>
      </form>
      <p>
        Private, redacted conversation records. Latest 250 indexed turns; the weekly summary covers
        only these loaded records. The index begins when this feature is deployed; earlier records
        are not included automatically.
      </p>
      <form method="get">
        <label htmlFor="review-bot">Bot</label>
        <select name="bot" id="review-bot" defaultValue={bot || ''}>
          <option value="">Both bots</option>
          <option value="careerSeekers">Career Seekers</option>
          <option value="employers">Employers</option>
        </select>
        <button>Filter</button>
      </form>
      {error ? (
        <p>Review data is temporarily unavailable.</p>
      ) : (
        <>
          <h2>Last seven days in loaded records</h2>
          <p>
            {summary.turns} messages across {summary.sessions} sessions.
          </p>
          <h3>Reply outcomes</h3>
          <pre>{JSON.stringify(summary.outcomes, null, 2)}</pre>
          <h3>Languages</h3>
          <pre>{JSON.stringify(summary.languages, null, 2)}</pre>
          <h3>Topics (keyword grouping)</h3>
          <pre>{JSON.stringify(summary.topics, null, 2)}</pre>
          <p>{summary.signups}</p>
          <h2>Conversations</h2>
          {rows.map((r, i) => (
            <article key={i}>
              <h3>
                {r.bot === 'employers' ? 'Employers' : 'Career Seekers'} -{' '}
                {new Date(r.at).toISOString()}
              </h3>
              <p>
                {r.page} - {r.locale} - {r.outcome}
              </p>
              <p>
                <strong>Visitor:</strong> {r.question}
              </p>
              <p>
                <strong>Assistant:</strong> {r.answer}
              </p>
            </article>
          ))}
        </>
      )}
    </main>
  );
}
