'use client';
import { sell } from '@/i18n/sell';
import { useLocale } from '../link';
import { ButtonLink } from '../ui/button';
import { Dialog } from '../ui/dialog';

/** 409 listing_limit: nima bo'lgani va ikki yo'l — joy bo'shatish yoki tarif. */
export function LimitDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = sell[useLocale()].limit;
  return (
    <Dialog open={open} onClose={onClose} title={t.title} footer={<><ButtonLink href="/account/plans" className="flex-1">{t.plans}</ButtonLink><ButtonLink href="/account/listings" kind="secondary" className="flex-1" onClick={onClose}>{t.mine}</ButtonLink></>}>
      <p className="text-ink-2">{t.text}</p>
    </Dialog>
  );
}
