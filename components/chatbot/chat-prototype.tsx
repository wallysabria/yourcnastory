'use client';
import { useRef, useState, useSyncExternalStore } from 'react';
import ui from '@/content/chatbot/ui.json';
import type { Locale } from '@/lib/chatbot/policy';
type Reply = {
  paragraphs: string[];
  citations: { label: string; href: string }[];
  suggestions: boolean;
  outcome?: string;
};
export function ChatPrototype({
  locale,
  page,
  standalone = true,
}: {
  locale: Locale;
  page?: string;
  standalone?: boolean;
}) {
  const t = ui[locale];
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
          page: page || (locale === 'es' ? '/es/aspirantes/' : '/career-seekers/'),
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
          ◌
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
                <p key={j}>{p}</p>
              ))}
              {r.reply.citations.map((c) => (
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
