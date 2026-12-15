'use client';
import { type MapMouseEvent, Marker } from 'maplibre-gl';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { search } from '@/i18n/search';
import { useLocale } from '../link';
import { BaseMap, type Ready } from './base-map';

/** Bitta belgili xarita. `onPick` berilsa, belgi suriladi (sichqoncha, barmoq, strelkalar) va xaritani bosib joy tanlanadi. */
export function PinMap({ lat, lng, onPick, className = 'h-80' }: { lat: number; lng: number; onPick?: (lat: number, lng: number) => void; className?: string }) {
  const t = search[useLocale()].map, editable = !!onPick;
  const [ready, setReady] = useState<Ready | null>(null);
  const marker = useRef<Marker>(null);
  const pick = useEffectEvent((at: { lat: number; lng: number }) => onPick?.(Number(at.lat.toFixed(6)), Number(at.lng.toFixed(6))));

  useEffect(() => {
    if (!ready) return;
    const m = marker.current = new Marker({ color: 'var(--anor)', draggable: editable }).setLngLat([lng, lat]).addTo(ready.map);
    const onClick = (e: MapMouseEvent) => { if (!m.getElement().contains(e.originalEvent.target as Node)) pick(e.lngLat); };
    if (editable) { m.on('dragend', () => pick(m.getLngLat())); ready.map.on('click', onClick); }
    return () => { ready.map.off('click', onClick); m.remove(); };
  }, [ready, editable]);

  useEffect(() => {
    if (!ready) return;
    marker.current?.setLngLat([lng, lat]);
    if (!ready.map.getBounds().contains([lng, lat])) ready.map.jumpTo({ center: [lng, lat] }); // boshqa tuman tanlandi
  }, [ready, lat, lng]);

  return <BaseMap className={className} onReady={setReady} options={{ center: [lng, lat], zoom: 14, cooperativeGestures: true, locale: { 'Map.Title': t.marker, ...(editable && { 'Marker.Title': t.drag }) } }} />;
}
