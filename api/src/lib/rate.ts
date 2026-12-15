import type { Q } from '../db.ts';

export async function usdRate(q: Q): Promise<number> {
  const { rows: [r] } = await q.query(`select value from settings where key = 'usd_rate'`);
  return Number(r!.value);
}

/** Markaziy bankning rasmiy kursi. Xizmat ishlamasa, oxirgi saqlangan kurs qoladi. */
export async function refreshUsdRate(q: Q) {
  const res = await fetch('https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/', { signal: AbortSignal.timeout(10_000) });
  const rate = Number(((await res.json()) as { Rate?: string }[])[0]?.Rate);
  if (!(rate > 1000 && rate < 1_000_000)) throw new Error(`kutilmagan kurs: ${rate}`);
  await q.query(`update settings set value = $1, updated_at = now() where key = 'usd_rate'`, [String(Math.round(rate))]);
}
