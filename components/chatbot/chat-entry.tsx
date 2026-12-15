'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { BotId } from '@/lib/chatbot/bots';
const Chat = dynamic(() => import('./chat-prototype').then((m) => m.ChatPrototype), { ssr: false });
export function ChatEntry({
  locale,
  page,
  bot = 'careerSeekers',
}: {
  locale: 'en' | 'es';
  page: string;
  bot?: BotId;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 800);
    return () => clearTimeout(timer);
  }, []);
  return ready ? <Chat locale={locale} page={page} bot={bot} standalone={false} /> : null;
}
