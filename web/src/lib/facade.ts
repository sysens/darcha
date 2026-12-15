export interface Cell<T> { floor: number; col: number; item: T | null }

/**
 * E'lonlarni fasad derazalariga joylaydi: har biri o'z qavatida. Eng yuqori qator — "shu qavat va undan baland".
 * Qavati yo'q uylar (hovli, yer) pastki qatorga tushadi. Qatorda joy qolmasa, e'lon ko'rsatilmaydi (umumiy son baribir yoziladi).
 */
export function placeWindows<T extends { id: number; floor: number | null }>(items: T[], floors: number, cols: number): Cell<T>[] {
  const grid: (T | null)[][] = Array.from({ length: floors }, () => Array<T | null>(cols).fill(null));
  for (const item of items) {
    const row = grid[Math.min(Math.max(item.floor ?? 1, 1), floors) - 1]!;
    const start = (item.id * 7 + (item.floor ?? 0) * 3) % cols; // id'ga bog'liq, shuning uchun filtr o'zgarganda e'lon joyidan qo'zg'almaydi
    for (let i = 0; i < cols; i++) {
      const c = (start + i * 5) % cols;
      if (row[c] === null) { row[c] = item; break; }
    }
  }
  return grid.flatMap((row, f) => row.map((item, col) => ({ floor: f + 1, col, item }))).sort((a, b) => b.floor - a.floor || a.col - b.col);
}
