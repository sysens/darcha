'use client';
import type { ReactNode } from 'react';
import { common } from '@/i18n/common';
import { useLocale } from '../link';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';

/** Qaytarib bo'lmaydigan yoki pul yechiladigan amaldan oldingi savol. */
export function Confirm({ open, title, children, action, danger, busy, onConfirm, onClose }: {
  open: boolean; title: string; children: ReactNode; action: string; danger?: boolean; busy?: boolean; onConfirm: () => void; onClose: () => void;
}) {
  const t = common[useLocale()].action;
  // Band tugma faqat sichqonchadan to'silgan: Enter ikki marta bosilsa, pul ikki marta yechilmasin.
  return (
    <Dialog open={open} onClose={onClose} title={title}
      footer={<><Button kind={danger ? 'danger' : 'primary'} busy={busy} onClick={busy ? undefined : onConfirm} className="flex-1">{action}</Button><Button kind="secondary" onClick={onClose} className="flex-1">{t.cancel}</Button></>}>
      <div className="grid gap-3 text-ink-2">{children}</div>
    </Dialog>
  );
}
