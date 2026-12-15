'use client';
import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { href } from '@/i18n';
import { common } from '@/i18n/common';
import { api } from '@/lib/api';
import { useLocale } from './link';
import { useMe } from './providers';
import { useToast } from './ui/toast';

export function FavoriteButton({ id, initial, className = '' }: { id: number; initial: boolean; className?: string }) {
  const [on, setOn] = useState(initial);
  const me = useMe(), locale = useLocale(), router = useRouter(), toast = useToast(), t = common[locale].action;
  async function toggle() {
    if (!me) return router.push(`${href(locale, '/login')}?next=${encodeURIComponent(location.pathname + location.search)}`);
    setOn(!on); // darhol ko'rsatamiz, xatoda qaytaramiz
    try { await api(`/me/favorites/${id}`, { method: on ? 'DELETE' : 'PUT' }); } catch (e) { setOn(on); toast.fail(e); }
  }
  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={on ? t.unfavorite : t.favorite} className={`grid size-11 place-items-center rounded-control bg-surface text-ink transition-colors duration-150 hover:bg-anor-soft hover:text-anor-ink ${className}`}>
      <Heart size={20} strokeWidth={1.75} className={on ? 'fill-anor text-anor' : ''} />
    </button>
  );
}
