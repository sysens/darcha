import type { Listing, Page } from '@shared';
import { Review } from '@/components/admin/listings';
import { type IdProps, numericId, requireAdmin, titled } from '@/components/admin/server';
import { sapi } from '@/lib/server';

export const generateMetadata = titled('listings');

export default async function ReviewPage({ params }: IdProps) {
  const id = numericId((await params).id);
  await requireAdmin(params, `/admin/listings/${id}`);
  const [l, { items, total }] = await Promise.all([sapi<Listing>(`/listings/${id}`), sapi<Page<Listing>>('/admin/listings?status=pending&limit=60')]);
  // Navbatdagi keyingi e'lon; oxirgisidan keyin yana boshidan. Navbatda bo'lmasa — birinchisi.
  const next = items[(items.findIndex((x) => x.id === id) + 1) % items.length];
  return <Review key={id} l={l} nextId={next?.id === id ? undefined : next?.id} waiting={total} />;
}
