'use client';
import { Toast as Base } from '@animate-ui/react/primitives/base-ui/toast';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { common } from '@/i18n/common';
import { serverErrors } from '@/i18n/errors';
import { ApiFail } from '@/lib/api';
import { useLocale } from '../link';

const Ctx = createContext<{ ok: (text: string) => void; fail: (e: unknown) => void }>(null!);
/** `toast.ok("Saqlandi")`, `toast.fail(error)` — ApiFail bo'lsa server xabarini, tarmoq uzilsa tushunarli matnni ko'rsatadi. */
export const useToast = () => useContext(Ctx);

const manager = Base.createToastManager();
const ok = (title: string) => void manager.add({ title, type: 'success', timeout: 3500 });
const bad = (title: string) => void manager.add({ title, type: 'error', timeout: 7000, priority: 'high' });

function List() {
  return Base.useToastManager().toasts.map((x) => (
    <Base.Root key={x.id} toast={x} className={`pointer-events-auto absolute inset-x-0 bottom-0 z-[calc(1000-var(--toast-index))] h-(--toast-frontmost-height,var(--toast-height)) rounded-control shadow-float select-none data-expanded:h-(--toast-height) ${x.type === 'error' ? 'bg-err-soft text-err' : 'bg-ink text-bg'}`}>
      <Base.Content className="flex h-full items-center gap-2.5 overflow-hidden rounded-control px-4 py-3 data-behind:opacity-0 data-expanded:opacity-100">
        <span data-slot="toast-icon" className="shrink-0">{x.type === 'error' ? <CircleAlert size={20} strokeWidth={1.75} aria-hidden /> : <CircleCheck size={20} strokeWidth={1.75} aria-hidden />}</span>
        <Base.Title className="min-w-0 font-sans text-base font-normal tracking-normal" render={<p />} />
      </Base.Content>
    </Base.Root>
  ));
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const value = useMemo(() => {
    const t = common[locale].error;
    return {
      ok,
      // Server matni o'zbekcha; rus va ingliz tilida xato kodi bo'yicha lug'atdan olinadi, lug'atda bo'lmasa umumiy matn.
      fail: (e: unknown) => {
        if (!(e instanceof ApiFail)) { console.error(e); return bad(t.generic); }
        bad(e.code === 'network' ? t.network : (locale === 'uz' ? e.message : serverErrors[locale][e.code]) || t.generic);
      },
    };
  }, [locale]);
  return (
    <Ctx value={value}>
      <Base.Provider toastManager={manager} limit={3}>
        {children}
        <Base.Portal>
          <Base.Viewport className="pointer-events-none fixed inset-x-4 bottom-20 z-70 mx-auto max-w-sm outline-none md:bottom-6"><List /></Base.Viewport>
        </Base.Portal>
      </Base.Provider>
    </Ctx>
  );
}
