# Davom ettirish

Holat (2026-12-15): backend, frontend va DevOps tayyor, `main`'da. Polish bosqichi tugadi va birlashtirildi (PR #1, #2, #3):
umumiy tuzatishlar, dizayn ko'rigi (390/820/1440px, yorug' va tungi), uch tildagi matn ko'rigi. `main`'dagi CI yashil, `api` va `web`
Docker obrazlari GHCR'ga nashr qilingan. Repo ochiq (public).

Oxirgi tekshiruv: typecheck toza, API 41/41, web 30/30, `crawl.mjs` 151 sahifa — 0 muammo, `npm run build` o'tadi.

## Muhitni ko'tarish (toza mashina yoki bulut)
**Node 24 kerak** (`engines`). Node 22 da API dev rejimi (`node --watch`) EPIPE bilan yiqiladi va bitta test fayli osilib qoladi.
```sh
npm ci
npm run seed          # demo baza va suratlar: api/.data, api/uploads (git'da yo'q)
npm run dev           # web :3000, api :4000 — seed paytida API ishlamasligi kerak (PGlite bitta jarayon)
node scripts/qa/login.mjs +998900000101 > scripts/qa/agent.ck   # rieltor
node scripts/qa/login.mjs +998900000001 > scripts/qa/admin.ck   # admin
node scripts/qa/crawl.mjs <e'lon id> <rieltorning o'z e'loni id> <suhbat id>   # hamma sahifa: status, konsol, siljish
node scripts/qa/shot.mjs http://localhost:3000/ scripts/qa/out/home.png --w 390 --h 844 [--dark] [--full] [--cookie "$(cat scripts/qa/agent.ck)"]
```
- Yangi seed'dan keyin id'lar odatda: e'lon `228`, rieltorning e'loni `249`, suhbat `2` (API'dan tekshiring: `/api/listings?limit=1`,
  `/api/me/listings`, `/api/conversations`).
- Chrome: `CHROME=/yo'l`. Root sifatida (bulut konteyner) Chrome `--no-sandbox` siz ochilmaydi — ichida
  `exec /yo'l/chrome --no-sandbox "$@"` bo'lgan kichik skriptni `CHROME` ga bering.
- Kirish kodi so'rovi: 10 daqiqada 10 ta.
- Agar crawl birdan ko'p sahifada `fetch failed` / 500 ko'rsatsa — avval API tirikligini tekshiring (`/api/health`). Dev server
  keskin o'ldirilsa, PGlite bazasi (`api/.data`) shikastlanib, `PGlite failed to initialize properly` bilan ochilmay qolishi mumkin.
  Lokal demo baza bo'lsa: serverlarni to'xtating, `api/.data` ni olib tashlang, `npm run seed`, qayta `login.mjs`.
- Tekshiruv: `npm run typecheck && npm test && npm run build` (build'ni dev server ishlayotganda yurgizmang — `.next` umumiy).

## CI va nashr
- `ci.yml`: PR'da faqat testlar; `main`'ga push bo'lganda testlar + Docker obrazlari GHCR'ga (`images (api)`, `images (web)`).
- `deploy.yml`: faqat qo'lda (`workflow_dispatch`), serverga hali sozlanmagan — `docs/DEPLOY.md`.
- Repo yopiq bo'lganida Actions hisobdagi to'lov muammosi tufayli umuman ishga tushmagan; ochiq repoda bepul ishlaydi.
- GHCR paketlarining ko'rinishi (ochiq/yopiq) bu sessiyadan tekshirilmagan — GitHub'da profil → Packages.

## Demo rejim
`DEMO_MODE=1` — production'da ham SMS/Payme/Click kalitlarisiz ishlaydi: kod ekranda, sinov to'lovi, namuna seed, banner va `noindex`. Batafsil: `docs/DEPLOY.md` → "Demo rejim".

## Polish'da nima qilindi (qisqa)
- **Umumiy:** `Button busy` bosish va Enter bilan qayta yuborishni to'xtatadi; toast `popover` qatlamida (ochiq `<dialog>` ustida);
  ru/en server xatolari kod bo'yicha (`web/src/i18n/errors.ts`); `error.tsx` Next'ning `retry` prop'ida; API testlari yopishda SSE
  ulanishlarini uzadi; `docs/API.md` da SSE `readAt`.
- **Dizayn:** tariflar jadvali 1024px da sig'adi; telefonda ro'yxat kartasi; hududlar ro'yxati 390px; admin menyusi va "Mening
  e'lonlarim" tablari; e'lon berish oldindan ko'rinishi; pastki menyu (`nav.favoritesShort`); footer telefonda ikki ustun;
  yangiliklar tablari kabinet uslubida.
- **Tungi rejim:** yangi `soft` / `soft-strong` tokenlari — tugma, tanlangan holat, hover, neytral belgi. `sunken` faqat maydon va
  quduqlar uchun (qoida `DESIGN.md` da).
- **Matn (uz/ru/en):** o'zgaruvchiga yopishgan qo'shimchalar, ko'plik shakllari, yagona atamalar (ko'tarish/продвижение/promote,
  ariza/заявка/request, surat), bajarib bo'lmaydigan va'dalar yumshatildi (qo'ng'iroq, pul qaytarish). Yordamga ipoteka kalkulyatori
  haqida savol. SMS matni o'zgartirilmagan (eskiz.uz shablonni oldindan tasdiqlashi mumkin).

## Ochiq qolgan mayda masalalar
- 60 kunlik chegaradagi e'lonni uzaytirish "uzaytirildi" deydi, sana esa o'zgarmaydi.
- Faol e'lon matni tahrirlansa, xabar e'lon qayta tekshiruvga ketganini aytmaydi.
- Shikoyat bo'yicha e'lon arxivlansa, egasiga bildirishnoma bormaydi (yangi bildirishnoma turi kerak).
- Rad etishda "eskirgan nusxa" tekshiruvi yo'q, faqat tasdiqlashda bor.
- Bir marta tarif sotib olish balans sahifasiga o'tmay qoldi, sababi topilmadi (keyingi 5 urinish to'g'ri).
- O'chirilgan yoki almashtirilgan e'lon suratlari diskda qoladi.
- 600 so'rov/daqiqa/IP umumiy chegara bir IP ortidagi ko'p odam (mobil tarmoq) uchun kamlik qilishi mumkin; ko'p skrinshot olishda
  bir marta `network` xatosi ko'rindi.
- `rate_limited` kodi ikki ma'noda (SMS kodlari soatiga va umumiy daqiqalik chegara); ru/en matni ikkalasini umumiy qamraydi.
- Sinalmagan: haqiqiy Payme/Click sandbox, haqiqiy SMS-login, real SSE ko'p instansiyada, haqiqiy Postgres'da parallel yuklama,
  Safari/Firefox, xarita plitkalari (bulut tarmog'ida `tiles.openfreemap.org` yopiq edi).

## Ishga tushirishdan oldin egasidan
Payme/Click kalitlari va ularning sandbox sinovi; eskiz.uz hisobi (usiz production'da hech kim kira olmaydi); domen; `/terms` ni yurist
ko'rigi; tasdiqlash hujjatlarini saqlash muddati; "Darcha" nomini tovar belgisi bo'yicha tekshirish.

Originallik: matn, rasm va joylashuv boshqa saytlardan ko'chirilmaydi; hammasi Darcha'ning o'ziniki.
