import type { Notification } from '@shared';
import { NoticeList } from '@/components/account/notice-list';
import { type AccountProps, enter, titled } from '@/components/account/page';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((_, n) => n.notifications);

export default async function Notifications({ params }: AccountProps) {
  await enter(params, '/account/notifications');
  return <NoticeList initial={await sapi<Notification[]>('/notifications')} />;
}
