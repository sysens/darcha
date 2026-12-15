'use server';
import { revalidatePath } from 'next/cache';
import { getMe } from '@/lib/server';

/**
 * Maqola o'zgarganda sahifalar keshini tozalaydi. Vaqtni kutib bo'lmaydi: o'chirilgan maqolaga kelgan 404 eski nusxaning o'rniga
 * yozilmaydi va u saytda qolib ketaveradi.
 */
export async function refreshNews() {
  if ((await getMe())?.role !== 'admin') return;
  revalidatePath('/[locale]/news', 'layout');
  revalidatePath('/[locale]', 'page'); // bosh sahifadagi so'nggi maqolalar
}
