'use client';
import { useRef, useState, useSyncExternalStore } from 'react';
import { uiFor } from '@/lib/chatbot/bot-ui';
import type { BotId } from '@/lib/chatbot/bots';
import type { Locale } from '@/lib/chatbot/policy';
type Reply = {
  paragraphs: string[];
  citations: { label: string; href: string }[];
  suggestions: boolean;
  outcome?: string;
  links?: { label: string; href: string }[];
};
export function ChatPrototype({
  locale,
  page,
  standalone = true,
  bot = 'careerSeekers',
}: {
  locale: Locale;
  page?: string;
  standalone?: boolean;
  bot?: BotId;
}) {
  const t = uiFor(bot, locale);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const greeting = useSyncExternalStore(
    (notify) => {
      window.addEventListener('chat-greeting', notify);
      return () => window.removeEventListener('chat-greeting', notify);
    },
    () => sessionStorage.getItem('chat-greeting-dismissed') !== 'true',
    () => false,
  );
  const [input, setInput] = useState(''),
    [busy, setBusy] = useState(false),
    [replies, setReplies] = useState<{ question: string; reply: Reply }[]>([]);
  async function send(question: string) {
    if (busy || !question.trim()) return;
    setBusy(true);
    setInput('');
    let reply: Reply = { paragraphs: [t.unavailable], citations: [], suggestions: true };
    try {
      const response = await fetch('/api/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          locale,
          page:
            page ||
            (bot === 'employers'
              ? '/employers/'
              : locale === 'es'
                ? '/es/aspirantes/'
                : '/career-seekers/'),
        }),
      });
      if (response.ok) reply = await response.json();
    } catch {
    } finally {
      setReplies((r) => [...r, { question, reply }]);
      setBusy(false);
    }
  }
  function close() {
    dialog.current?.close();
    trigger.current?.focus();
  }
  return (
    <div className="chat-widget" lang={locale}>
      {standalone && (
        <>
          <h1>{t.title}</h1>
          <p>{t.mock}</p>
          <p>This isolated prototype does not activate the chatbot on the website.</p>
        </>
      )}
      <div className="chat-launcher">
        {greeting && (
          <div className="chat-greeting">
            <button onClick={() => dialog.current?.showModal()}>{t.greeting}</button>
            <button
              aria-label={t.dismiss}
              onClick={() => {
                sessionStorage.setItem('chat-greeting-dismissed', 'true');
                window.dispatchEvent(new Event('chat-greeting'));
              }}
            >
              ×
            </button>
          </div>
        )}
        <button
          ref={trigger}
          className="chat-icon"
          aria-label={t.open}
          onClick={() => {
            dialog.current?.showModal();
          }}
        >
          <svg
            className="chat-launcher-symbol"
            width="30"
            height="30"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M23 15v7a4 4 0 0 1-4 4h-8l-6 4v-7a4 4 0 0 1-2-3V10a4 4 0 0 1 4-4h11"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="9" cy="16" r="1.3" fill="currentColor" />
            <circle cx="14" cy="16" r="1.3" fill="currentColor" />
            <circle cx="19" cy="16" r="1.3" fill="currentColor" />
            <path
              className="chat-launcher-spark"
              d="m25 2 1.7 4.3L31 8l-4.3 1.7L25 14l-1.7-4.3L19 8l4.3-1.7L25 2Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="chat-title"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <header>
          <h2 id="chat-title">{t.title}</h2>
          <button aria-label={t.close} onClick={close}>
            ×
          </button>
        </header>
        {standalone && <p className="chat-note">{t.mock}</p>}
        <p className="chat-note">
          {t.notice}{' '}
          <a
            href={locale === 'es' ? '/es/politica-de-privacidad/' : '/privacy-policy/'}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.privacy}
          </a>
        </p>
        <div className="chat-messages" aria-live="polite" aria-busy={busy}>
          {replies.map((r, i) => (
            <section key={i}>
              <p className="chat-question">{r.question}</p>
              {r.reply.paragraphs.map((p, j) => (
                <p className="chat-answer" key={j}>
                  {p}
                </p>
              ))}
              {[...r.reply.citations, ...(r.reply.links || [])].map((c) => (
                <p key={c.href}>
                  <a href={c.href}>{c.label}</a>
                </p>
              ))}
            </section>
          ))}
        </div>
        {(!replies.length ||
          (replies.at(-1)?.reply.suggestions &&
            ['unclear', 'clarified'].includes(replies.at(-1)?.reply.outcome || ''))) && (
          <div className="chat-suggestions">
            {t.questions.map((q) => (
              <button key={q} disabled={busy} onClick={() => void send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void send(input);
          }}
        >
          <label htmlFor="chat-question">{t.input}</label>
          <textarea
            id="chat-question"
            value={input}
            maxLength={2000}
            onChange={(event) => setInput(event.target.value)}
            required
          />
          <button disabled={busy || !input.trim()}>{t.send}</button>
        </form>
      </dialog>
    </div>
  );
}
