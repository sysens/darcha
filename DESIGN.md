# Darcha dizayn tizimi

## G'oya
Kechki shahar. Ko'p qavatli uy fasadi, yoritilgan derazalar ortida hayot bor. **Yoritilgan deraza = haqiqiy e'lon, o'z qavatida.**
Jasorat faqat shu yerda (bosh sahifa fasadi); qolgan hamma narsa sokin va aniq.

## Rang (primitivlar: OKLCH shkala, `web/src/app/globals.css`)
- **anor** `#a3123f` — asosiy harakat, tanlangan holat. Oq matn bilan 7.7:1.
- **fasad** `#4e000d`/`#2f0002` — bosh sahifa fasadi, qorong'i bloklar.
- **o'rik** `#ffc294` `#ff9e66` — yoqilgan chiroq: VIP, jonli holat. Matn rangi sifatida ishlatilmaydi.
- **pista** `#c9e497` `#4f6800` — ijobiy holat: tasdiqlangan, ipotekaga mumkin, muvaffaqiyat.
- **siyoh** `#231c26` … `#f7eefb` — matn va neytral sirtlar (binafsha tusli).
Faqat semantik tokenlar ishlatiladi: `bg-bg bg-surface bg-sunken border-line text-ink text-ink-2 text-ink-3 bg-anor text-on-anor
text-anor-ink bg-lit bg-ok text-ok-ink bg-facade`. Hex yozilmaydi. Mavzu `html[data-theme]` bilan almashadi.
`bg-sunken` — maydon va quduq (panel ichidagi chuqur joy); tugma, tanlangan holat va hover uchun `bg-soft` / `bg-soft-strong`:
tungi rejimda ular paneldan ochroq, shuning uchun tugma cho'kib ko'rinmaydi.

## Shrift
- **Geologica** (`font-display`) — sarlavha va narx, 600. Kattaligi bilan ta'kidlanadi.
- **Golos Text** (`font-sans`) — qolgan hammasi. Kirill va lotinda bir xil sifat. Raqamlar `tabular-nums`.

## Shakl
- **Rom va oyna:** surat bir necha "oyna"ga (pane) bo'linadi, orasida 3px rom. Oyna radiusi 3px, tashqi rom 12px.
- Boshqaruvlar (tugma, maydon) 10px. Kichik belgi (badge) 6px. Hamma narsaga bitta radius berilmaydi.
- Soya faqat suzuvchi narsada (menyu, dialog). Kartalar soyasiz va ramkasiz — surat + matn.
- Qatorlar (kabinet, admin) karta emas, chiziq bilan ajratilgan ro'yxat.

## Harakat
Bitta sahnalashtirilgan lahza: bosh sahifada derazalar yonishi. Qolgani — foydalanuvchi harakatiga javob, 150–250ms.
`prefers-reduced-motion` da darhol yakuniy holat.

Boshqaruvlar — Animate UI (`@animate-ui/react`, Base UI asosida), harakati o'zinikicha qoladi. Sahifada to'g'ridan-to'g'ri emas, `components/ui/`
orqali ishlatiladi: `Select`, `Checkbox`, `Choice`, `Slider`, `Dialog`, `Button`, `useToast`. Ranglar — yuqoridagi tokenlar.

## Taqiqlar
Sarlavha ustidagi kichik yorliq (eyebrow), KATTA HARFLI yorliqlar, gradient matn, emoji ikonka, bezak uchun shisha effekti,
"katta raqam + kichik yozuv" bloklari, karta ichida karta, tugma matnida "→", nuqta bilan ulangan meta satrlar.
Ikonkalar — faqat `lucide-react`, `size={20} strokeWidth={1.75}`.
