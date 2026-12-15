// Emoji yoki • guruhi boshlanadigan joy; guruh ichidagi ketma-ket belgilar ajratilmaydi.
const MARK = /\s*(?<![\p{Extended_Pictographic}\p{Emoji_Modifier}‍️•]\s*)(?=[\p{Extended_Pictographic}•])/gu;

/** Telegram'dan nusxalangan e'londa satrlar yo'qolib, hammasi bir qator bo'lib qoladi: har belgini yangi satrdan boshlaymiz. */
export function lines(text: string) {
  const parts = text.includes('\n') ? [] : text.split(MARK);
  return parts.length > 3 ? parts.join('\n') : text;
}
