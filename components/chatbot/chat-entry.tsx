'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
const Chat = dynamic(() => import('./chat-prototype').then((m) => m.ChatPrototype), { ssr: false });
export function ChatEntry({ locale, page }: { locale: 'en' | 'es'; page: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 800);
    return () => clearTimeout(timer);
  }, []);
  return ready ? <Chat locale={locale} page={page} standalone={false} /> : null;
}
