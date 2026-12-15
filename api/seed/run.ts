// npm run seed -w api        — hududlar + demo ma'lumot (faqat lokal)
// node seed/run.ts geo       — faqat hududlar ma'lumotnomasi (ishlab chiqarishda ham)
// node seed/run.ts joymee N  — joymee.uz'dan N ta haqiqiy e'lon (faqat lokal)
import { createDb } from '../src/db.ts';
import { env } from '../src/env.ts';
import { renderPool } from './art.ts';
import { seedDemo } from './demo.ts';
import { REGIONS, seedGeo } from './geo.ts';
import { seedJoymee } from './joymee.ts';

const geoOnly = process.argv[2] === 'geo';
const joymee = process.argv[2] === 'joymee';
if (env.prod && !env.demo && !geoOnly) {
  console.error("Ishlab chiqarishda demo ma'lumot yozilmaydi. Faqat hududlar uchun: node seed/run.ts geo");
  process.exit(1);
}

const db = await createDb(env.databaseUrl);
try {
  await seedGeo(db);
  console.log(`Hududlar: ${REGIONS.length} ta viloyat, ${REGIONS.reduce((n, r) => n + r.districts.length, 0)} ta tuman va shahar`);
  if (joymee) {
    const n = await seedJoymee(db, Number(process.argv[3]) || 60);
    console.log(`joymee.uz'dan ${n} ta e'lon olindi`);
  } else if (!geoOnly) {
    console.log(`Rasmlar: ${await renderPool(env.uploadDir)} ta yangi`);
    console.log((await seedDemo(db)) ? "Demo ma'lumot yozildi. Admin: +998900000001" : "Demo ma'lumot avvaldan bor, o'zgartirilmadi");
  }
} finally {
  await db.close();
}
