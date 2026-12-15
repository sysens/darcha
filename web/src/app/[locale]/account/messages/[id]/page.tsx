import { notFound } from 'next/navigation';
import type { Message } from '@shared';
import { type AccountProps, enter, getConversations, idOf, titled } from '@/components/account/page';
import { Thread } from '@/components/account/thread';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((_, n) => n.messages);

export default async function Conversation({ params }: AccountProps<{ id: string }>) {
  const id = idOf((await params).id);
  await enter(params, `/account/messages/${id}`);
  const [all, messages] = await Promise.all([getConversations(), sapi<Message[]>(`/conversations/${id}/messages`)]);
  const c = all.find((x) => x.id === id) ?? notFound();
  return <Thread key={id} c={c} initial={messages} />;
}
