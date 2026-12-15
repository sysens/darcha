'use client';
import useCarousel, { CarouselDots } from '@animate-ui/react/primitives/carousel';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { common } from '@/i18n/common';
import { useLocale } from '../link';

const icon = { size: 20, strokeWidth: 1.75 } as const;
// top — surat balandligining yarmi: karta eni min(82vw, 26rem), surat 4:3.
const arrow = 'absolute top-[min(30.75vw,9.75rem)] z-10 grid size-11 -translate-y-1/2 place-items-center rounded-control bg-surface text-ink shadow-float transition duration-150 hover:bg-soft disabled:pointer-events-none disabled:opacity-0 md:size-12';

/** Yon tomonga suriladigan kartalar qatori (Animate UI, Embla): barmoq yoki sichqoncha bilan tortiladi, tugma to'liq ko'ringan kartalar soniga suradi. */
export function Carousel({ children }: { children: ReactNode }) {
  const t = common[useLocale()].page;
  const [view, api] = useCarousel({ align: 'start', slidesToScroll: 'auto', breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } } });
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    if (!api) return;
    const see = () => setEdge({ start: !api.canScrollPrev(), end: !api.canScrollNext() });
    see();
    api.on('select', see).on('reInit', see);
    return () => void api.off('select', see).off('reInit', see);
  }, [api]);
  return (
    <div data-slot="carousel" className="relative -mx-4 md:-mx-8">
      {/* Kartalar sahifa chetigacha ko'rinadi, shuning uchun kesish ichki oynada emas, shu yerda */}
      <div className="overflow-x-clip px-4 md:px-8"><div ref={view}><div className="flex touch-pan-y gap-5">{children}</div></div></div>
      <button type="button" aria-label={t.prev} title={t.prev} disabled={edge.start} onClick={() => api?.scrollPrev()} className={`${arrow} left-2`}><ChevronLeft {...icon} /></button>
      <button type="button" aria-label={t.next} title={t.next} disabled={edge.end} onClick={() => api?.scrollNext()} className={`${arrow} right-2`}><ChevronRight {...icon} /></button>
      {/* Nuqtalarning nomi kutubxonada inglizcha: "Go to slide 2" */}
      {!(edge.start && edge.end) && <CarouselDots lang="en" className="mt-5 h-2 justify-center text-anor" />}
    </div>
  );
}
