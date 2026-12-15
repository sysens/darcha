// npm run seed -w api        — hududlar + demo ma'lumot (faqat lokal)
// node seed/run.ts geo       — faqat hududlar ma'lumotnomasi (ishlab chiqarishda ham)
// node seed/run.ts joymee N  — joymee.uz'dan N ta haqiqiy e'lon (lokal va demo rejim)
// node seed/run.ts drop-demo — demo odamlar va ularning e'lonlarini o'chiradi (ishlab chiqarishda ham)
import { createDb } from '../src/db.ts';
import { env } from '../src/env.ts';
import { renderPool } from './art.ts';
import { dropDemo, seedDemo } from './demo.ts';
import { REGIONS, seedGeo } from './geo.ts';
import { refreshJoymee, seedJoymee } from './joymee.ts';

const mode = process.argv[2];
if (env.prod && !env.demo && mode !== 'geo' && mode !== 'drop-demo') {
  console.error("Ishlab chiqarishda demo ma'lumot yozilmaydi. Faqat hududlar uchun: node seed/run.ts geo");
  process.exit(1);
}

const db = await createDb(env.databaseUrl);
try {
  await seedGeo(db);
  console.log(`Hududlar: ${REGIONS.length} ta viloyat, ${REGIONS.reduce((n, r) => n + r.districts.length, 0)} ta tuman va shahar`);
  if (mode === 'drop-demo') {
    console.log(`Demo: ${await dropDemo(db)} ta odam e'lonlari bilan o'chirildi`);
  } else if (mode === 'joymee') {
    console.log(`joymee.uz'dan ${await seedJoymee(db, Number(process.argv[3] ?? 60))} ta e'lon olindi`);
    const n = await refreshJoymee(db);
    console.log(`joymee: ${n.vip} ta VIP, ${n.top} ta TOP e'lon, ${n.agents} ta rieltor`);
  } else if (mode !== 'geo') {
    console.log(`Rasmlar: ${await renderPool(env.uploadDir)} ta yangi`);
    console.log((await seedDemo(db)) ? "Demo ma'lumot yozildi. Admin: +998900000001" : "Demo ma'lumot avvaldan bor, o'zgartirilmadi");
  }
} finally {
  await db.close();
}
