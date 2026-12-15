// Demo e'lonlar uchun original rasmlar to'plami: hammasi kod bilan chiziladi, tashqi surat yo'q. Nomlar barqaror.
import { mkdir, stat } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { bedroom, kitchen, living, office, plan } from './art-indoor.ts';
import { hovli, land, landView, panel, PANEL_FLOORS, PLOTS, shop, tower, TOWER_FLOORS } from './art-outdoor.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** nom → SVG. Bir binoning kunduzgi va kechki ko'rinishi yonma-yon turadi: `panel-3-day`, `panel-3-dusk`. */
export const POOL: Record<string, () => string> = Object.fromEntries([
  ...range(PANEL_FLOORS.length).flatMap((i) => [[`panel-${i}-day`, () => panel(i, false)], [`panel-${i}-dusk`, () => panel(i, true)]]),
  ...range(TOWER_FLOORS.length).flatMap((i) => [[`tower-${i}-day`, () => tower(i, false)], [`tower-${i}-dusk`, () => tower(i, true)]]),
  ...range(5).flatMap((i) => [[`hovli-${i}-day`, () => hovli(i, false)], [`hovli-${i}-dusk`, () => hovli(i, true)]]),
  ...range(5).flatMap((i) => [[`shop-${i}-day`, () => shop(i, false)], [`shop-${i}-dusk`, () => shop(i, true)]]),
  ...range(PLOTS.length).flatMap((i) => [[`land-${i}-wide`, () => land(i, false)], [`land-${i}-near`, () => land(i, true)], [`land-${i}-view`, () => landView(i, false)]]),
  ...range(9).map((i) => [`living-${i}`, () => living(i)]),
  ...range(8).map((i) => [`kitchen-${i}`, () => kitchen(i)]),
  ...range(8).map((i) => [`bedroom-${i}`, () => bedroom(i)]),
  ...range(4).map((i) => [`office-${i}`, () => office(i)]),
  ...range(6).flatMap((n) => range(2).map((v) => [`plan-${n}-${v}`, () => plan(n, n + v)])),
]);
export const photoUrl = (name: string) => `/uploads/demo/${name}.webp`;

const exists = (p: string) => stat(p).then(() => true, () => false);

/** Yetishmayotgan rasmlarni chizadi; borlari qayta chizilmaydi (force bundan mustasno). */
export async function renderPool(uploadDir: string, force = false) {
  const dir = join(uploadDir, 'demo'), queue = Object.entries(POOL);
  await mkdir(dir, { recursive: true });
  let drawn = 0;
  const worker = async () => {
    for (let job = queue.pop(); job; job = queue.pop()) {
      const [name, draw] = job, big = join(dir, `${name}.webp`), small = join(dir, `${name}_s.webp`);
      if (!force && (await exists(big)) && (await exists(small))) continue;
      const png = await sharp(Buffer.from(draw())).png({ compressionLevel: 0 }).toBuffer();
      await sharp(png).webp({ quality: 82 }).toFile(big);
      await sharp(png).resize(640).webp({ quality: 80 }).toFile(small);
      drawn++;
    }
  };
  await Promise.all(range(Math.min(8, availableParallelism())).map(worker));
  return drawn;
}
