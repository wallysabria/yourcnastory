import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { mockAuthorized } from '@/lib/chatbot/runtime';
import { ChatPrototype } from '@/components/chatbot/chat-prototype';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Private chatbot prototype',
  robots: { index: false, follow: false },
};
export default async function Prototype({
  searchParams,
}: {
  searchParams: Promise<{ locale?: string }>;
}) {
  if (!mockAuthorized((await headers()).get('x-chat-mock-key'))) notFound();
  const locale = (await searchParams).locale === 'es' ? 'es' : 'en';
  return <ChatPrototype locale={locale} />;
}
