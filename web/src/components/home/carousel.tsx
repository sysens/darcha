'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { common } from '@/i18n/common';
import { useLocale } from '../link';

const icon = { size: 20, strokeWidth: 1.75 } as const;
// top — surat balandligining yarmi: karta eni min(82vw, 26rem), surat 4:3.
const arrow = 'absolute top-[min(30.75vw,9.75rem)] z-10 grid size-11 -translate-y-1/2 place-items-center rounded-control bg-surface text-ink shadow-float transition duration-150 hover:bg-soft disabled:pointer-events-none disabled:opacity-0 md:size-12';

/** Yon tomonga suriladigan kartalar qatori: surish va to'xtash — brauzerning scroll-snap'i, tugma to'liq ko'ringan kartalar soniga suradi. */
export function Carousel({ children }: { children: ReactNode }) {
  const t = common[useLocale()].page, strip = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = () => { const el = strip.current!; setEdge({ start: el.scrollLeft < 2, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 2 }); };
  useEffect(() => { const seen = new ResizeObserver(measure); seen.observe(strip.current!); return () => seen.disconnect(); }, []);
  const go = (way: 1 | -1) => {
    const el = strip.current!, [a, b] = el.children as unknown as HTMLElement[], step = b!.offsetLeft - a!.offsetLeft;
    el.scrollBy({ left: way * step * Math.max(1, Math.floor(el.clientWidth / step)) });
  };
  return (
    <div className="relative -mx-4 md:-mx-8">
      <div ref={strip} onScroll={measure} className="flex snap-x scroll-smooth scroll-px-4 gap-5 overflow-x-auto px-4 [scrollbar-width:none] md:scroll-px-8 md:px-8">{children}</div>
      <button type="button" aria-label={t.prev} title={t.prev} disabled={edge.start} onClick={() => go(-1)} className={`${arrow} left-2`}><ChevronLeft {...icon} /></button>
      <button type="button" aria-label={t.next} title={t.next} disabled={edge.end} onClick={() => go(1)} className={`${arrow} right-2`}><ChevronRight {...icon} /></button>
    </div>
  );
}
