'use client';
import { useRouter } from 'next/navigation';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import type { Me, Message, Notification } from '@shared';
import type { GeoItem, GeoRegion } from '@/lib/geo';
import { ToastProvider } from './ui/toast';

export type { GeoItem, GeoRegion };

const Geo = createContext<GeoRegion[]>([]);
export const useGeo = () => useContext(Geo);
/** "Chilonzor tumani, Toshkent shahri" */
export function usePlace(regionId: number, districtId: number | null) {
  const r = useGeo().find((x) => x.id === regionId), d = r?.districts.find((x) => x.id === districtId);
  return [d?.name, r?.name].filter(Boolean).join(', ');
}

const MeCtx = createContext<Me | null>(null);
/** Kirgan foydalanuvchi (yoki null). O'zgartirgandan keyin `router.refresh()` chaqiring. */
export const useMe = () => useContext(MeCtx);

type Live = { message?: (m: Message) => void; notification?: (n: Notification) => void };
const listeners = new Set<Live>();
/** Jonli hodisalar (SSE). Ulanish bitta, uzilsa o'zi qayta ulanadi. O'z xabarimiz `readAt` bilan kelsa — suhbatdosh uni o'qigan. */
export function useLive(on: Live) {
  useEffect(() => { listeners.add(on); return () => void listeners.delete(on); });
}
const Unread = createContext({ messages: 0, notifications: 0 });
export const useUnread = () => useContext(Unread);

function LiveProvider({ me, children }: { me: Me | null; children: ReactNode }) {
  const [extra, setExtra] = useState({ messages: 0, notifications: 0 });
  useEffect(() => setExtra({ messages: 0, notifications: 0 }), [me]); // serverdan yangi son keldi
  const router = useRouter();
  useEffect(() => {
    if (!me) return;
    let es: EventSource, timer: ReturnType<typeof setTimeout>, lost = false, gone = false;
    function connect() {
      es = new EventSource('/api/events');
      es.addEventListener('message', (e) => { if (!e.data) return; const m = JSON.parse(e.data) as Message; if (!m.mine) setExtra((x) => ({ ...x, messages: x.messages + 1 })); listeners.forEach((l) => l.message?.(m)); });
      es.addEventListener('notification', (e) => { const n = JSON.parse(e.data) as Notification; setExtra((x) => ({ ...x, notifications: x.notifications + 1 })); listeners.forEach((l) => l.notification?.(n)); });
      es.onopen = () => { if (lost) router.refresh(); lost = false; }; // uzilgan paytda kelganlari serverdan olinadi
      // Brauzer faqat tarmoq uzilsa o'zi qayta ulanadi; xato kod kelsa (API qayta ishga tushyapti, sessiya yopilgan) butunlay to'xtaydi.
      es.onerror = () => { lost = true; if (es.readyState === EventSource.CLOSED) timer = setTimeout(retry, 5000); };
    }
    async function retry() {
      const status = (await fetch('/api/me').catch(() => null))?.status;
      if (gone) return;
      if (status === 200) connect(); else if (status === 401) router.refresh(); else timer = setTimeout(retry, 5000);
    }
    connect();
    return () => { gone = true; clearTimeout(timer); es.close(); };
  }, [me?.id]);
  return <Unread value={{ messages: (me?.unreadMessages ?? 0) + extra.messages, notifications: (me?.unreadNotifications ?? 0) + extra.notifications }}>{children}</Unread>;
}

export function Providers({ geo, me, children }: { geo: GeoRegion[]; me: Me | null; children: ReactNode }) {
  return <Geo value={geo}><MeCtx value={me}><ToastProvider><LiveProvider me={me}>{children}</LiveProvider></ToastProvider></MeCtx></Geo>;
}
