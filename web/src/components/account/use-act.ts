'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { ApiFail } from '@/lib/api';
import { useToast } from '../ui/toast';

/**
 * Serverdagi ma'lumotni o'zgartiradigan amal: band holati, 422 maydon xatolari, toast va sahifani yangilash. Muvaffaqiyatda true.
 * `refresh: false` — sahifadan chiqib ketilayotganda: yarim yo'lda uzilgan yangilash Next'ni joriy manzilga qaytarib yuborishi mumkin.
 */
export function useAct() {
  const [busy, setBusy] = useState(false), [fields, setFields] = useState<Record<string, string>>({});
  const lock = useRef(false), toast = useToast(), router = useRouter();
  async function act(run: () => Promise<unknown>, done?: string, refresh = true) {
    if (lock.current) return false; // Enter tez-tez bosilsa ham bitta so'rov ketadi
    lock.current = true; setBusy(true); setFields({});
    try {
      await run();
      if (done) toast.ok(done);
      if (refresh) router.refresh();
      return true;
    } catch (e) {
      if (e instanceof ApiFail) setFields(e.fields);
      toast.fail(e);
      return false;
    } finally { lock.current = false; setBusy(false); }
  }
  return { busy, fields, act };
}
