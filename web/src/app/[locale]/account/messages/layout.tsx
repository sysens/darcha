import { type ReactNode, Suspense } from 'react';
import { ConversationPanes } from '@/components/account/conversation-panes';
import { getConversations } from '@/components/account/page';
import RowsSkeleton from '@/components/account/skeleton';
import { getMe } from '@/lib/server';

async function Panes({ children }: { children: ReactNode }) {
  return <ConversationPanes initial={await getConversations()}>{children}</ConversationPanes>;
}

export default async function MessagesLayout({ children }: { children: ReactNode }) {
  if (!(await getMe())) return children; // login'ga sahifaning o'zi yo'naltiradi
  return <Suspense fallback={<RowsSkeleton />}><Panes>{children}</Panes></Suspense>;
}
