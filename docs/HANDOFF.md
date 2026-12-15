# Davom ettirish: Polish bosqichi

Holat: backend, frontend, DevOps tayyor va birlashtirilgan; uchta foydalanuvchi yo'li (uy qidirish, sotish, moderatsiya va chat)
haqiqiy brauzerda sinalgan. Qolgani — quyidagi umumiy tuzatishlar, dizayn ko'rigi, matn ko'rigi, yakuniy production tekshiruvi.

## Muhitni ko'tarish (toza mashina yoki bulut)
```sh
npm ci
npm run seed          # demo baza va suratlar: api/.data, api/uploads (git'da yo'q)
npm run dev           # web :3000, api :4000 — seed paytida API ishlamasligi kerak (PGlite bitta jarayon)
node scripts/qa/login.mjs +998900000101 > scripts/qa/agent.ck   # rieltor
node scripts/qa/login.mjs +998900000001 > scripts/qa/admin.ck   # admin
node scripts/qa/crawl.mjs <e'lon id> <rieltorning o'z e'loni id> <suhbat id>   # hamma sahifa: status, konsol, siljish
node scripts/qa/shot.mjs http://localhost:3000/ scripts/qa/out/home.png --w 390 --h 844 [--dark] [--full] [--cookie "$(cat scripts/qa/agent.ck)"]
```
Chrome kerak (`CHROME=/yo'l` bilan ko'rsatsa bo'ladi; bo'lmasa `npx playwright install --with-deps chromium`). Kirish kodi so'rovi: 10 daqiqada 10 ta.
Tekshiruv: `npm run typecheck && npm test && npm run build`.

## 1. Avval umumiy tuzatishlar (bitta odam/agent, parallel emas)
- `web/src/components/ui/button.tsx`: `busy` faqat sichqonchani to'xtatadi, Enter ikki marta bosilsa amal ikki marta ketadi. `busy` paytida
  bosishni ham to'xtating (fokus yo'qolmasin). `confirm.tsx` va `listing-form.tsx` da alohida tuzatilgan; `listing/contact.tsx`,
  `listing/actions.tsx`, `search/save-search.tsx` hali himoyasiz.
- `web/src/components/ui/toast.tsx`: xabarlar ochiq `<dialog>` ortida qoladi, telefonda umuman ko'rinmaydi. Yechim: `popover="manual"` + ro'yxat
  o'zgarganda `showPopover()`.
- `toast.tsx`: rus va ingliz tilida har qanday server xatosi umumiy matn bo'lib chiqadi — xato kodlarini lug'atga qo'shing.
- `web/src/app/[locale]/error.tsx`: `reset()` eski ma'lumotni qaytaradi; Next'ning `retry` prop'iga o'ting.
- `docs/API.md`: SSE `message` hodisasida `readAt` bo'lsa — "suhbatdosh shu xabargacha o'qidi".
- 600 so'rov/daqiqa/IP umumiy chegara: bir IP ortidagi ko'p odam (mobil tarmoq) uchun kamlik qilishi mumkin; `/account/listings` bitta ochilishda ~8 so'rov.

## 2. Polish (shundan keyin, ikkitasi parallel bo'lsa bo'ladi)
**Dizayn** (`web/src` dagi .tsx va .css, i18n'dan tashqari): `DESIGN.md` qoidalari ustun. 390, 820, 1440px da, yorug' va tungi ko'rinishda haqiqiy
skrinshotlarga qarab: bosh sahifa, qidiruv (kartalar, ro'yxat, xarita, filtr paneli), e'lon va surat ko'rgich, kirish, e'lon berish, kabinet, mening
e'lonlarim, ko'tarish, xabarlar, balans, tariflar, admin, moderatsiya, ipoteka, maslahat, yangiliklar, rieltorlar, homiylar, yordam, ilova, 404.
Iyerarxiya, ritm, bo'limlar orasidagi izchillik, kontrast, tungi mavzu, noqulay qator bo'linishi, mazmunni yopib qo'yadigan panellar, fokus.
G'oya o'zgarmaydi: yoritilgan derazali fasad, anor/o'rik/pista/siyoh ranglar, surat "oyna"lari. Ma'lum: `/ru/account/plans` 1024px da 2px siljiydi.

**Matn** (`web/src/i18n/*.ts`, `api/seed/articles.ts`, API'dagi o'zbekcha xabarlar): uch tilda ona tili muharriri kabi. Grammatika, kalka,
o'zgaruvchiga yopishgan qo'shimchalar (-ni, -dan, -ga), rus va ingliz ko'plik shakllari, bitta narsaga bitta atama, mahsulot bajara olmaydigan
va'dalar (qayta qo'ng'iroq, pul qaytarish, muddatlar). Kalitlar va tiplar o'zgarmaydi.

Originallik: matn, rasm va joylashuv boshqa saytlardan ko'chirilmaydi; hammasi Darcha'ning o'ziniki.

## 3. Yakuniy tekshiruv
Docker bilan to'liq muhit (`docs/DEPLOY.md`), `crawl.mjs` muammosiz, testlar PGlite va haqiqiy PostgreSQL'da (`TEST_DATABASE_URL`).

## Ochiq qolgan mayda masalalar
- 60 kunlik chegaradagi e'lonni uzaytirish "uzaytirildi" deydi, sana esa o'zgarmaydi.
- Faol e'lon matni tahrirlansa, xabar e'lon qayta tekshiruvga ketganini aytmaydi.
- Shikoyat bo'yicha e'lon arxivlansa, egasiga bildirishnoma bormaydi (yangi bildirishnoma turi kerak).
- Rad etishda "eskirgan nusxa" tekshiruvi yo'q, faqat tasdiqlashda bor.
- Bir marta tarif sotib olish balans sahifasiga o'tmay qoldi, sababi topilmadi (keyingi 5 urinish to'g'ri).

## Ishga tushirishdan oldin egasidan
Payme/Click kalitlari va ularning sandbox sinovi; eskiz.uz hisobi (usiz production'da hech kim kira olmaydi); domen; `/terms` ni yurist
ko'rigi; tasdiqlash hujjatlarini saqlash muddati; "Darcha" nomini tovar belgisi bo'yicha tekshirish.

## "Uy qidirish" yo'li haqida
Agent oxirgi qayta tekshiruv paytida to'xtatilgan: tuzatishlari kodda bor, tip tekshiruvi va testlar o'tgan, lekin yakuniy hisoboti yo'q.
U tekshirib bo'lgani (o'z yozuvlariga ko'ra): filtrlar, xarita, e'lon sahifasi va galereya, ipoteka hisobi, rieltorlar, til almashtirish.
Polish'dan oldin `crawl.mjs` ni bir marta yuriting va quyidagilarni qo'lda ko'ring: yordam qidiruvida "ipoteka" so'zi, telefonda ro'yxat
ko'rinishi, bosh sahifadagi hududlar ro'yxati 390px da.
