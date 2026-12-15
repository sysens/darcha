'use client';
import { X } from 'lucide-react';
import { type GeoJSONSource, LngLatBounds, type MapMovementEvent, Marker } from 'maplibre-gl';
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import type { Listing, ListingQuery, MapPoint } from '@shared';
import { common } from '@/i18n/common';
import { search } from '@/i18n/search';
import { api, thumb } from '@/lib/api';
import { price, priceShort } from '@/lib/format';
import { toQuery } from '@/lib/search';
import { Link, useLocale } from '../link';
import { useFacts } from '../listing-card';
import { useGeo } from '../providers';
import { Button, IconButton } from '../ui/button';
import { Skeleton } from '../ui/misc';
import { useToast } from '../ui/toast';
import { BaseMap, type Ready } from './base-map';

type Box = NonNullable<ListingQuery['bbox']>;
type MapData = { points: MapPoint[]; total: number };
const CLUSTER_ZOOM = 17; // bundan yaqinda ham ajralmagan nuqtalar — bitta manzildagi e'lonlar

const tag = 'grid cursor-pointer place-items-center rounded-badge border px-2 font-sans text-sm font-semibold whitespace-nowrap before:absolute before:-inset-2 hover:z-10 focus-visible:z-10';
const looks = { plain: 'h-7 border-line-strong bg-surface text-ink', vip: 'h-7 border-lit-strong bg-lit text-on-lit', on: 'z-10 h-7 border-anor bg-anor text-on-anor', cluster: 'h-10 min-w-10 border-lit bg-facade text-on-facade' };
function button(text: string, look: string, label: string | undefined, onClick: (e: MouseEvent) => void) {
  const el = document.createElement('button');
  el.type = 'button'; el.className = `${tag} ${look}`; el.textContent = text;
  if (label) el.ariaLabel = label;
  el.addEventListener('click', (e) => { e.stopPropagation(); onClick(e); }); // xaritaga yetib borsa, tanlov yopilib ketadi
  return el;
}

function PeekRow({ l }: { l: Listing }) {
  const locale = useLocale(), facts = useFacts(l);
  return (
    <li className="group relative grid grid-cols-[5.5rem_1fr] items-center gap-3 border-b py-2.5 last:border-0">
      {l.photos[0] ? <img src={thumb(l.photos[0])} alt="" className="aspect-square w-full rounded-pane object-cover" /> : <span className="aspect-square rounded-pane bg-sunken" />}
      <div className="min-w-0">
        <p className="font-display text-lg font-semibold">{price(l.price, l.currency, locale, l.deal)}</p>
        <p className="truncate font-medium"><Link href={`/listing/${l.id}`} className="after:absolute after:inset-0 group-hover:text-anor-ink">{l.title}</Link></p>
        <p className="truncate text-sm text-ink-2">{facts}</p>
      </div>
    </li>
  );
}

/** Belgi bosilganda ochiladigan kartochka; bitta binodagi bir necha e'lon ro'yxat bo'lib chiqadi. */
function Peek({ ids, focus, onClose }: { ids: number[]; focus: boolean; onClose: () => void }) {
  const locale = useLocale(), toast = useToast(), box = useRef<HTMLElement>(null);
  const [homes, setHomes] = useState<Listing[] | null>(null);
  useEffect(() => {
    if (focus) box.current?.focus();
    const stop = new AbortController();
    void Promise.allSettled(ids.map((id) => api<Listing>(`/listings/${id}`, { signal: stop.signal }))).then((all) => {
      if (stop.signal.aborted) return;
      const ok = all.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
      if (ok.length) return setHomes(ok);
      toast.fail((all[0] as PromiseRejectedResult).reason); onClose();
    });
    return () => stop.abort();
  }, []);
  return (
    <section ref={box} tabIndex={-1} aria-label={search[locale].map.peek} aria-busy={!homes} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="absolute inset-x-3 bottom-14 z-20 rounded-frame bg-surface pl-3 shadow-float lg:right-auto lg:bottom-10 lg:w-96">
      <div className="absolute right-0 top-0 z-10"><IconButton label={common[locale].action.close} onClick={onClose}><X size={20} strokeWidth={1.75} /></IconButton></div>
      <ul className="max-h-64 overflow-y-auto pr-11">{homes ? homes.map((l) => <PeekRow key={l.id} l={l} />) : <li className="grid grid-cols-[5.5rem_1fr] items-center gap-3 py-2.5"><Skeleton className="aspect-square" /><div className="grid gap-2"><Skeleton className="h-5 w-28" /><Skeleton className="h-4" /></div></li>}</ul>
    </section>
  );
}

export function ResultsMap({ q, hot, total, onArea }: { q: ListingQuery; hot: number | null; total: number; onArea: (bbox: Box) => void }) {
  const locale = useLocale(), t = search[locale], geo = useGeo(), toast = useToast();
  const [ready, setReady] = useState<Ready | null>(null);
  const [points, setPoints] = useState<MapPoint[] | null>(null);
  const [peek, setPeek] = useState<{ ids: number[]; focus: boolean } | null>(null);
  const [auto, setAuto] = useState(true), [moved, setMoved] = useState<Box | null>(null);

  const filters = toQuery({ ...q, bbox: undefined, page: undefined, sort: undefined }), area = q.bbox?.join();
  const whole = useRef<{ filters: string; data: MapData }>(null), fitted = useRef<MapPoint[]>(null);

  // Hamma nuqta bir marta olinadi: xarita surilganda qayta so'ramaymiz. API chegarasiga (2000) sig'masa, ko'rinib turgan joy alohida so'raladi.
  useEffect(() => {
    const stop = new AbortController(), load = (extra = '') => api<MapData>(`/listings/map?${filters}${extra}`, { signal: stop.signal });
    (async () => {
      if (whole.current?.filters !== filters) whole.current = { filters, data: await load() };
      const { points, total } = whole.current.data;
      const shown = area && total > points.length ? (await load(`&bbox=${area}`)).points : points;
      if (!stop.signal.aborted) setPoints(shown);
    })().catch((e) => { if (!stop.signal.aborted) toast.fail(e); });
    return () => stop.abort();
  }, [filters, area]);

  useEffect(() => {
    if (!ready || !points) return;
    const { map } = ready, shown = new Map<string, Marker>();
    map.addSource('homes', {
      type: 'geojson', cluster: true, clusterRadius: 56, clusterMaxZoom: CLUSTER_ZOOM,
      data: { type: 'FeatureCollection', features: points.map((p) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [p.lng, p.lat] }, properties: p })) },
    });
    map.addLayer({ id: 'homes', type: 'circle', source: 'homes', paint: { 'circle-opacity': 0 } }); // qatlamsiz manba plitkalari yuklanmaydi; belgilarning o'zi — HTML tugmalar

    const open = (ids: number[], e: MouseEvent) => setPeek({ ids, focus: e.detail === 0 }); // detail = 0 — klaviatura
    async function expand(id: number, at: [number, number], e: MouseEvent) {
      const source = map.getSource<GeoJSONSource>('homes')!, zoom = await source.getClusterExpansionZoom(id);
      if (zoom <= CLUSTER_ZOOM) map.easeTo({ center: at, zoom }, { originalEvent: e });
      else open((await source.getClusterLeaves(id, 10, 0)).map((f) => f.properties!.id as number), e);
    }
    const draw = () => {
      if (!map.getSource('homes') || !map.isSourceLoaded('homes')) return;
      const keep = new Set<string>();
      for (const f of map.querySourceFeatures('homes')) {
        const p = f.properties, key = p.cluster ? `c${p.cluster_id}` : `p${p.id}`;
        keep.add(key);
        if (shown.has(key)) continue;
        const at = p.cluster ? (f.geometry as { coordinates: [number, number] }).coordinates : ([p.lng, p.lat] as [number, number]);
        const element = p.cluster ? button(String(p.point_count), looks.cluster, t.map.cluster(p.point_count), (e) => void expand(p.cluster_id, at, e).catch(() => {}))
          : button(priceShort(p.price, p.currency, locale), p.vip ? looks.vip : looks.plain, undefined, (e) => open([p.id], e));
        shown.set(key, new Marker({ element }).setLngLat(at).addTo(map));
      }
      for (const [key, m] of shown) if (!keep.has(key)) { m.remove(); shown.delete(key); }
    };
    const close = () => setPeek(null);
    map.on('render', draw); map.on('click', close);
    return () => {
      map.off('render', draw); map.off('click', close);
      shown.forEach((m) => m.remove());
      if (!map.style) return; // xarita yopilgan
      if (map.getLayer('homes')) map.removeLayer('homes');
      if (map.getSource('homes')) map.removeSource('homes');
    };
  }, [ready, points]);

  // Joy tanlanmagan bo'lsa, xarita natijalarga moslanadi. Foydalanuvchi o'zi surgan ko'rinishga tegmaymiz.
  useEffect(() => {
    if (!ready || !points || whole.current?.filters !== filters) return; // eski filtr nuqtalariga sakramaymiz
    if (area) { fitted.current = null; return; }
    if (fitted.current === points) return;
    fitted.current = points;
    setMoved(null);
    const region = geo.find((r) => r.id === q.region), place = region?.districts.find((d) => d.id === q.district) ?? region;
    if (points.length) ready.map.fitBounds(points.reduce((b, p) => b.extend([p.lng, p.lat]), new LngLatBounds()), { padding: 56, maxZoom: 14 });
    else if (place) ready.map.easeTo({ center: [place.lng, place.lat], zoom: q.district ? 12 : 9 });
  }, [ready, points, area]);

  const onMove = useEffectEvent((e: MapMovementEvent) => {
    if (!e.originalEvent) return; // dastur surgan, odam emas
    const b = e.target.getBounds(), box = [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()].map((n) => Number(n.toFixed(4))) as Box;
    if (auto) onArea(box); else setMoved(box);
  });
  useEffect(() => {
    if (!ready) return;
    const f = (e: MapMovementEvent) => onMove(e);
    ready.map.on('moveend', f);
    return () => void ready.map.off('moveend', f);
  }, [ready]);

  // Ro'yxatda ustiga kelingan yoki ochib turilgan e'lon: guruh ichida bo'lsa ham o'z joyida ko'rinadi.
  const lit = useMemo(() => points?.find((p) => p.id === (hot ?? (peek?.ids.length === 1 ? peek.ids[0] : null))), [points, hot, peek]);
  useEffect(() => {
    if (!ready || !lit) return;
    const element = document.createElement('span');
    element.className = `${tag} ${looks.on} pointer-events-none`; element.ariaHidden = 'true'; element.textContent = priceShort(lit.price, lit.currency, locale);
    const m = new Marker({ element }).setLngLat([lit.lng, lit.lat]).addTo(ready.map);
    return () => void m.remove();
  }, [ready, lit]);

  const [w, s, e, n] = q.bbox ?? [55.9, 37.1, 73.2, 45.6]; // standart: butun O'zbekiston
  return (
    <BaseMap className="size-full" onReady={setReady} options={{ bounds: [[w, s], [e, n]] }}>
      <div className="absolute left-3 top-3 grid max-w-[calc(100%-5.5rem)] justify-items-start gap-2">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control bg-surface px-3 text-sm font-medium shadow-float"><input type="checkbox" checked={auto} onChange={(ev) => { setAuto(ev.target.checked); if (ev.target.checked && moved) { onArea(moved); setMoved(null); } }} className="size-5 shrink-0 accent-(--anor)" />{t.map.auto}</label>
        {!auto && moved && <Button onClick={() => { onArea(moved); setMoved(null); }}>{t.map.here}</Button>}
        <p role="status" className="pointer-events-none rounded-control bg-surface px-3 py-1.5 text-sm font-medium shadow-float lg:hidden">{t.count(total)}</p>
      </div>
      {peek && <Peek key={peek.ids.join()} {...peek} onClose={() => setPeek(null)} />}
    </BaseMap>
  );
}
