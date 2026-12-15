'use client';
import { X } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import { common } from '@/i18n/common';
import { useLocale } from '../link';
import { IconButton } from './button';

/** Brauzerning o'z <dialog> elementi: fokus, Esc va fon bloklanishi tayyor. side = o'ng tomondan panel (telefonda pastdan). */
export function Dialog({ open, onClose, title, children, footer, side }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; side?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = common[useLocale()].action;
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={(e) => e.target === e.currentTarget && onClose()} onClick={(e) => e.target === ref.current && onClose()} aria-label={title}
      className={`m-auto max-h-[92dvh] w-full bg-surface p-0 text-ink shadow-float ${side
        ? 'mt-auto mb-0 max-w-none rounded-t-frame md:my-0 md:mr-0 md:ml-auto md:h-dvh md:max-h-none md:max-w-md md:rounded-none'
        : 'mb-0 max-w-none rounded-t-frame sm:m-auto sm:max-w-lg sm:rounded-frame'}`}>
      {open && (
        <div className="flex max-h-[inherit] flex-col md:h-full">
          <header className="flex items-center justify-between gap-4 border-b px-5 py-3"><h2 className="text-xl">{title}</h2><IconButton label={t.close} onClick={onClose} className="-mr-2"><X size={20} strokeWidth={1.75} /></IconButton></header>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
          {footer && <footer className="flex gap-3 border-t p-4">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
