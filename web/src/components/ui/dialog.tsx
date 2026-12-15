'use client';
import { Dialog as Base } from '@animate-ui/react/primitives/base-ui/dialog';
import { X } from 'lucide-react';
import { memo, type ReactNode } from 'react';
import { common } from '@/i18n/common';
import { useLocale } from '../link';
import { IconButton } from './button';

/** Yopilish animatsiyasi davomida oxirgi ko'rinish turadi: sahifa yopilishi bilan ichidagi ma'lumotni tozalab yuboradi. */
const Held = memo(({ children }: { open: boolean; children: ReactNode }) => children, (_, next) => !next.open);

/** Oyna. side = o'ng tomondan panel. Telefonda ikkalasi ham pastdan chiqadi. */
export function Dialog({ open, onClose, title, children, footer, side }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; side?: boolean }) {
  const t = common[useLocale()].action;
  // Oyna faqat brauzerda ochiladi, serverda chizilmaydi
  const wide = typeof window === 'undefined' || matchMedia(side ? '(min-width: 48rem)' : '(min-width: 40rem)').matches;
  return (
    <Base.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-40 bg-[rgb(28_2_11/0.55)]" />
        <Base.Popup data-side={!wide ? 'bottom' : side ? 'right' : undefined} className={`fixed z-50 flex flex-col bg-surface text-ink shadow-float outline-none ${!wide ? 'inset-x-0 bottom-0 max-h-[92dvh] rounded-t-frame'
          : side ? 'inset-y-0 right-0 w-full max-w-md' : 'inset-0 m-auto h-fit max-h-[92dvh] w-full max-w-lg rounded-frame'}`}>
          <Held open={open}>
            <header className="flex items-center justify-between gap-4 border-b px-5 py-3"><Base.Title className="text-xl">{title}</Base.Title><IconButton label={t.close} onClick={onClose} className="-mr-2"><X size={20} strokeWidth={1.75} /></IconButton></header>
            <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
            {footer && <footer className="flex gap-3 border-t p-4">{footer}</footer>}
          </Held>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
