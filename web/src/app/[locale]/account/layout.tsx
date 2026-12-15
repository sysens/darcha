import type { ReactNode } from 'react';
import { AccountNav } from '@/components/account/nav';
import { getMe } from '@/lib/server';

export default async function AccountLayout({ children }: { children: ReactNode }) {
  // Login'ga sahifaning o'zi yo'naltiradi (requireMe): qobiq qaysi manzilga qaytish kerakligini bilmaydi.
  if (!(await getMe())) return children;
  return <div className="wrap grid content-start gap-x-12 gap-y-6 pt-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:pt-10"><AccountNav /><div className="min-w-0">{children}</div></div>;
}
