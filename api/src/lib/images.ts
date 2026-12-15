import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { FastifyRequest } from 'fastify';
import sharp from 'sharp';
import type { Q } from '../db.ts';
import { env } from '../env.ts';
import { HttpError } from './http.ts';

// SVG, GIF, TIFF kabi formatlar ataylab yo'q. heif — AVIF; HEVC'li HEIC'ni sharp'ning tayyor yig'masi ocholmaydi va u ham 422 oladi.
const FORMATS = ['jpeg', 'png', 'webp', 'heif'];

export async function readUpload(req: FastifyRequest): Promise<Buffer> {
  const file = req.isMultipart() ? await req.file() : undefined;
  if (!file) throw new HttpError(422, 'invalid', 'Surat tanlanmagan', { file: 'required' });
  return file.toBuffer().catch((e) => {
    throw e.statusCode === 413 ? new HttpError(413, 'too_large', 'Surat hajmi 12 MB dan oshmasin', { file: 'too_large' }) : e;
  });
}

/** Buriladi (EXIF bo'yicha), kichraytiriladi va webp'ga o'tkaziladi; metama'lumot (joylashuv ham) chiqishga yozilmaydi. */
async function toWebp(buf: Buffer, sides: number[]): Promise<Buffer[]> {
  try {
    const img = sharp(buf, { limitInputPixels: 60_000_000 });
    if (!FORMATS.includes((await img.metadata()).format)) throw new Error('format');
    return await Promise.all(sides.map((side) =>
      img.clone().autoOrient().resize({ width: side, height: side, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()));
  } catch {
    throw new HttpError(422, 'invalid', "Suratni o'qib bo'lmadi. JPEG, PNG, WebP yoki AVIF yuboring", { file: 'photo' });
  }
}

async function save(path: string, data: Buffer) {
  const full = resolve(env.uploadDir, path);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, data);
}

/** Ommaviy surat: `/uploads/yyyy/mm/<uuid>.webp` va yonida 640 pikselli `_s` nusxasi. */
export async function savePhoto(buf: Buffer): Promise<string> {
  const [large, small] = await toWebp(buf, [1600, 640]);
  const base = `${new Date().toISOString().slice(0, 7).replace('-', '/')}/${randomUUID()}`;
  await Promise.all([save(`${base}.webp`, large!), save(`${base}_s.webp`, small!)]);
  return `/uploads/${base}.webp`;
}

/** E'londan olingan suratlarni diskdan o'chiradi. Boshqa e'lon, avatar yoki maqola ishlatib turgani va demo rasmlar qoladi. */
export async function dropPhotos(q: Q, urls: string[]) {
  const { rows } = await q.query<{ url: string }>(
    `select t.url from unnest($1::text[]) t(url) where t.url ~ '^/uploads/[0-9]{4}/[0-9]{2}/'
       and not exists (select 1 from listing_photos p where p.url = t.url) and not exists (select 1 from users u where u.avatar = t.url)
       and not exists (select 1 from articles a where a.cover = t.url or strpos(a.body_uz || a.body_ru || a.body_en, t.url) > 0)`, [urls]);
  await Promise.all(rows.flatMap(({ url }) => [url, url.replace('.webp', '_s.webp')]).map((url) =>
    rm(resolve(env.uploadDir, url.slice('/uploads/'.length)), { force: true }).catch((e) => console.error('surat o\'chmadi:', url, e))));
}

/** Yopiq hujjat: `<uploadDir>/private/<uuid>.webp`. Kalit — `<uuid>.webp`; fayl faqat admin marshruti orqali beriladi. */
export async function savePrivate(buf: Buffer): Promise<string> {
  const [doc] = await toWebp(buf, [1600]);
  const key = `${randomUUID()}.webp`;
  await save(`private/${key}`, doc!);
  return key;
}
