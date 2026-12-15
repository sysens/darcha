'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { Skeleton } from '../ui/misc';

const size = 'h-72 rounded-frame md:h-96';
const PinMap = dynamic(() => import('../map/pin-map').then((m) => m.PinMap), { ssr: false, loading: () => <Skeleton className={size} /> });

/** Xarita kutubxonasi og'ir, shuning uchun u faqat xaritaga yaqinlashilganda yuklanadi. */
export function PlaceMap({ lat, lng }: { lat: number; lng: number }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '400px' });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={box}>{near ? <PinMap lat={lat} lng={lng} className={size} /> : <Skeleton className={size} />}</div>;
}
