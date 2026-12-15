'use client';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { common } from '@/i18n/common';
import { listing } from '@/i18n/listing';
import { thumb } from '@/lib/api';
import { useLocale } from '../link';
import { Panes } from '../listing-card';

const arrow = 'absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-control bg-facade text-on-facade transition-colors duration-150 hover:bg-window-off disabled:opacity-40 focus-visible:outline-on-facade md:grid';
const icon = { size: 20, strokeWidth: 1.75 } as const;

/** To'liq ekranli ko'ruvchi: surish — brauzerning scroll-snap'i, Esc va fokus qaytishi — <dialog>. */
function Viewer({ photos, title, at, onClose }: { photos: string[]; title: string; at: number | null; onClose: () => void }) {
  const t = listing[useLocale()].gallery, c = common[useLocale()].action;
  const dialog = useRef<HTMLDialogElement>(null), strip = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (at === null) return;
    dialog.current!.showModal();
    strip.current!.scrollLeft = at * strip.current!.clientWidth;
    strip.current!.focus();
    setNow(at);
  }, [at]);
  const go = (step: number) => strip.current?.scrollTo({ left: (now + step) * strip.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  const onKey = (e: KeyboardEvent) => { const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (step) { e.preventDefault(); go(step); } };
  return (
    <dialog ref={dialog} onClose={onClose} onKeyDown={onKey} aria-label={`${t.title}: ${title}`} className="m-0 h-dvh max-h-none w-full max-w-none bg-facade-deep p-0 text-on-facade">
      {at !== null && (
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-2"><p role="status">{t.photo(now + 1, photos.length)}</p><button type="button" onClick={() => dialog.current?.close()} aria-label={c.close} title={c.close} className="grid size-11 place-items-center rounded-control transition-colors duration-150 hover:bg-window-off focus-visible:outline-on-facade"><X {...icon} /></button></div>
          <div ref={strip} tabIndex={0} role="group" aria-label={t.title} onScroll={(e) => setNow(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-contain focus-visible:-outline-offset-4 focus-visible:outline-on-facade">
            {photos.map((src, i) => <div key={src} className="grid h-full w-full shrink-0 snap-center snap-always place-items-center p-2 md:px-20 md:pb-8"><img src={src} alt={`${title}, ${t.photo(i + 1, photos.length)}`} loading="lazy" decoding="async" className="max-h-full min-h-0 max-w-full rounded-pane object-contain" /></div>)}
          </div>
          <button type="button" aria-label={t.prev} title={t.prev} disabled={now <= 0} onClick={() => go(-1)} className={`${arrow} left-4`}><ChevronLeft {...icon} /></button>
          <button type="button" aria-label={t.next} title={t.next} disabled={now >= photos.length - 1} onClick={() => go(1)} className={`${arrow} right-4`}><ChevronRight {...icon} /></button>
        </div>
      )}
    </dialog>
  );
}

/** Suratlar deraza oynalari bo'lib turadi: telefonda 3 tagacha, kengroq ekranda 5 tagacha. Har biri o'z suratini ochadi. */
export function Gallery({ photos, title }: { photos: string[]; title: string }) {
  const t = listing[useLocale()].gallery, [at, setAt] = useState<number | null>(null), n = photos.length;
  if (!n) return <figure className="relative"><Panes photos={[]} alt="" className="aspect-[4/3] rounded-frame md:aspect-[3/1]" /><figcaption className="absolute inset-x-0 bottom-4 text-center text-ink-3">{t.none}</figcaption></figure>;
  return (
    <div className="relative">
      <div className={`grid aspect-[4/3] gap-[3px] overflow-hidden rounded-frame sm:aspect-[2/1] lg:aspect-[5/2] ${n > 1 ? 'grid-cols-[2.1fr_1fr]' : ''} ${n > 2 ? 'grid-rows-2' : ''} ${n > 4 ? 'md:grid-cols-[2fr_1fr_1fr]' : ''}`}>
        {photos.slice(0, n > 4 ? 5 : 3).map((src, i) => (
          <button key={src} type="button" onClick={() => setAt(i)} aria-label={t.photo(i + 1, n)} className={`group relative min-h-0 min-w-0 overflow-hidden rounded-pane bg-sunken focus-visible:z-10 focus-visible:-outline-offset-4 ${i === 0 && n > 2 ? 'row-span-2' : ''} ${i > 2 ? 'hidden md:block' : ''}`}>
            <img src={i === 0 ? src : thumb(src)} alt={i === 0 ? title : ''} fetchPriority={i === 0 ? 'high' : undefined} decoding="async" className="absolute inset-0 size-full object-cover transition-opacity duration-200 group-hover:opacity-90" />
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setAt(0)} className="absolute bottom-3 right-3 flex h-11 items-center gap-2 rounded-control bg-surface px-4 font-medium text-ink shadow-float transition-colors duration-150 hover:bg-sunken"><Images {...icon} aria-hidden />{t.open(n)}</button>
      <Viewer photos={photos} title={title} at={at} onClose={() => setAt(null)} />
    </div>
  );
}
