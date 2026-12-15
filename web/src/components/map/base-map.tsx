'use client';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapLibreMap, type MapOptions, setWorkerUrl } from 'maplibre-gl';
import { Minus, Plus } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { common } from '@/i18n/common';
import { search } from '@/i18n/search';
import { useLocale } from '../link';
import { Button, IconButton } from '../ui/button';

// Worker alohida fayl: yig'uvchi uni o'zi joylashi uchun manzil aynan shu ko'rinishda yoziladi.
setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString());

const styleUrl = () => `https://tiles.openfreemap.org/styles/${document.documentElement.dataset.theme === 'dark' ? 'dark' : 'positron'}`;
/** Uslubi yuklangan xarita. Mavzu almashganda qatlamlar o'chib ketadi, shuning uchun har yuklanishda yangi obyekt keladi va effektlar qayta ishlaydi. */
export type Ready = { map: MapLibreMap };

/** Xaritalar uchun umumiy asos: mavzu, tarjima, kattalashtirish tugmalari, xato holati. `onReady` va `options` faqat birinchi chizishda o'qiladi. */
export function BaseMap({ className = '', options, onReady, children }: { className?: string; options: Omit<MapOptions, 'container' | 'style'>; onReady: (r: Ready | null) => void; children?: ReactNode }) {
  const locale = useLocale(), t = search[locale].map;
  const box = useRef<HTMLDivElement>(null), map = useRef<MapLibreMap>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'offline' | 'unsupported'>('loading');

  useEffect(() => {
    let m: MapLibreMap, loaded = false;
    try {
      m = new MapLibreMap({
        maxBounds: [[46, 32], [84, 50]], maxZoom: 17.9, dragRotate: false, touchPitch: false, ...options, container: box.current!, style: styleUrl(),
        locale: {
          'Map.Title': t.title, 'Marker.Title': t.marker, 'AttributionControl.ToggleAttribution': t.attribution,
          'CooperativeGesturesHandler.WindowsHelpText': t.wheel, 'CooperativeGesturesHandler.MacHelpText': t.wheelMac, 'CooperativeGesturesHandler.MobileHelpText': t.touch, ...options.locale,
        },
      });
    } catch { return setState('unsupported'); } // WebGL yo'q
    map.current = m;
    m.touchZoomRotate.disableRotation();
    m.keyboard.disableRotation();
    m.on('style.load', () => { loaded = true; setState('ready'); onReady({ map: m }); });
    m.on('error', () => { if (!loaded) setState('offline'); }); // keyingi xatolar — bitta-yarim plitka, xarita ishlayveradi
    const theme = new MutationObserver(() => { loaded = false; onReady(null); m.setStyle(styleUrl(), { diff: false }); });
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => { theme.disconnect(); onReady(null); m.remove(); };
  }, []);

  const broken = state === 'offline' || state === 'unsupported';
  return (
    <div className={`relative overflow-hidden bg-sunken [&_canvas]:focus-visible:-outline-offset-2 ${className}`}>
      <div ref={box} className="size-full" />
      {state === 'loading' && <p role="status" className="absolute inset-0 grid place-items-center text-ink-3">{t.loading}</p>}
      {broken ? (
        <div role="alert" className="absolute inset-0 z-10 grid place-content-center justify-items-center gap-2 bg-sunken p-6 text-center">
          <p className="font-display text-xl font-semibold">{t[state]}</p><p className="max-w-prose text-ink-2">{t[`${state}Hint`]}</p>
          {state === 'offline' && <Button kind="outline" className="mt-2" onClick={() => { setState('loading'); map.current?.setStyle(styleUrl(), { diff: false }); }}>{common[locale].action.retry}</Button>}
        </div>
      ) : (
        <>
          <div className="absolute right-3 top-3 grid rounded-control bg-surface shadow-float">
            <IconButton label={t.zoomIn} onClick={(e) => map.current?.zoomIn({}, { originalEvent: e.nativeEvent })}><Plus size={20} strokeWidth={1.75} /></IconButton>
            <IconButton label={t.zoomOut} onClick={(e) => map.current?.zoomOut({}, { originalEvent: e.nativeEvent })}><Minus size={20} strokeWidth={1.75} /></IconButton>
          </div>
          {children}
        </>
      )}
    </div>
  );
}
