'use client';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { common } from '@/i18n/common';
import { serverErrors } from '@/i18n/errors';
import { ApiFail } from '@/lib/api';
import { useLocale } from '../link';

type Toast = { id: number; text: string; bad: boolean };
const Ctx = createContext<{ ok: (text: string) => void; fail: (e: unknown) => void }>(null!);
/** `toast.ok("Saqlandi")`, `toast.fail(error)` — ApiFail bo'lsa server xabarini, tarmoq uzilsa tushunarli matnni ko'rsatadi. */
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const seq = useRef(0);
  const locale = useLocale();
  const add = useCallback((text: string, bad: boolean) => {
    const id = ++seq.current;
    setList((l) => [...l.slice(-2), { id, text, bad }]);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), bad ? 7000 : 3500);
  }, []);
  const value = useMemo(() => {
    const t = common[locale].error;
    return {
      ok: (text: string) => add(text, false),
      // Server matni o'zbekcha; rus va ingliz tilida xato kodi bo'yicha lug'atdan olinadi, lug'atda bo'lmasa umumiy matn.
      fail: (e: unknown) => {
        if (!(e instanceof ApiFail)) { console.error(e); return add(t.generic, true); }
        add(e.code === 'network' ? t.network : (locale === 'uz' ? e.message : serverErrors[locale][e.code]) || t.generic, true);
      },
    };
  }, [add, locale]);
  // Xabarlar `popover` qatlamida: ochiq <dialog> ham yuqori qatlamda, oddiy z-index uning ustiga chiqolmaydi.
  // Har yangi xabarda qayta ochiladi, shunda keyin ochilgan oynadan ham yuqorida turadi.
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = layer.current;
    if (!el?.showPopover) return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (list.length) el.showPopover();
  }, [list]);
  return (
    <Ctx value={value}>
      {children}
      <div ref={layer} popover="manual" role="status" aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-auto bottom-20 m-0 grid h-auto w-auto justify-items-center gap-2 overflow-visible border-0 bg-transparent p-0 md:bottom-6">
        {list.map((x) => (
          <p key={x.id} className={`flex items-center gap-2.5 rounded-control px-4 py-3 shadow-float ${x.bad ? 'bg-err-soft text-err' : 'bg-ink text-bg'}`}>
            {x.bad ? <CircleAlert size={20} strokeWidth={1.75} aria-hidden /> : <CircleCheck size={20} strokeWidth={1.75} aria-hidden />}{x.text}
          </p>
        ))}
      </div>
    </Ctx>
  );
}
