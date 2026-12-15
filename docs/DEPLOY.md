# Serverga qo'yish

Kerak: Ubuntu 24.04 (2 vCPU, 4 GB RAM yetadi), Docker, domenning A yozuvi serverga qaragan, 80 va 443 portlar ochiq.
AAAA (IPv6) yozuvini qo'shmang: Docker'ning odatiy tarmog'ida IPv6 mijozlar API'ga bitta ichki manzil bo'lib ko'rinadi va so'rovlar chegarasi hammasiga umumiy bo'lib qoladi.

```sh
sudo mkdir -p /opt/darcha && sudo chown $USER /opt/darcha && cd /opt/darcha
# repozitoriy fayllarini shu yerga oling, keyin:
cp .env.example .env && nano .env          # POSTGRES_PASSWORD, SECRET, DOMAIN, PUBLIC_URL, ADMIN_PHONES, ESKIZ_*
docker compose up -d --build --wait api
docker compose exec api node seed/run.ts geo   # viloyat va tumanlar ma'lumotnomasi (bir marta)
docker compose up -d --build --wait            # sayt hududlardan keyin: u ro'yxatni bir soat keshlaydi
```

Birinchi bo'lib `ADMIN_PHONES` dagi raqam bilan kiring — `/admin` ochiladi.

Qo'lda yangilash: yangi fayllarni oling, `docker compose up -d --build --wait`. `Caddyfile` o'zgargan bo'lsa, `docker compose restart caddy` ham kerak.

## Demo rejim
Eskiz, Payme va Click kalitlari hali yo'q bo'lsa, ko'rsatish uchun: `.env` ga `DEMO_MODE=1` yozing, `ESKIZ_*` ni bo'sh qoldiring, so'ng `docker compose exec api node seed/run.ts` (namuna e'lonlar bilan to'liq seed).
- Kirish kodi SMS o'rniga ekranda chiqadi; to'lov sinov sahifasi orqali "to'landi" bo'ladi.
- Har sahifa tepasida "Demo rejim" yozuvi turadi, sayt qidiruv tizimlaridan yopiq (`noindex`, `robots.txt` → `Disallow: /`).
- Haqiqiy foydalanuvchilar uchun emas: ishga tushirishdan oldin `DEMO_MODE` ni olib tashlang, bazani tozalang va kalitlarni yozing.

## GitHub orqali
`main` ga push → CI testlar → obrazlar GHCR'ga. Keyin Actions → **Deploy**. Sozlamalar:
- Secrets: `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS` (`ssh-keyscan server`), `DEPLOY_USER`, `DEPLOY_HOST`
- Variables: `PUBLIC_URL`
- Serverdagi `.env` da `IMAGE_PREFIX=ghcr.io/<egasi>/<repo>` (kichik harfda); yopiq repo bo'lsa serverda `docker login ghcr.io`.

Orqaga qaytarish: Deploy'ni oldingi commit SHA bilan ishga tushiring. Deploy'da `latest` emas, commit SHA yozing: teg serverdagi `.env` ga faqat muvaffaqiyatli deploydan keyin yoziladi, shunda deploy yiqilsa, serverda `docker compose up -d --wait` oldingi SHA ni qaytaradi. Baza migratsiyalari faqat oldinga yuradi.

## To'lov tizimlari
- **Payme**: kabinetda endpoint `https://DOMEN/api/payments/payme`, hisob maydoni `payment_id`.
- **Click**: prepare `https://DOMEN/api/payments/click/prepare`, complete `https://DOMEN/api/payments/click/complete`.

## Zaxira nusxa
Har kecha 03:00 (Toshkent) da `./backups` ga baza va suratlar yoziladi, 14 kun saqlanadi. **Shu papkani boshqa serverga ham ko'chirib turing** (fayllarni faqat root o'qiy oladi: ichida shaxsiy ma'lumotlar va hujjatlar bor). Nusxa olinmasa, xato `docker compose logs backup` da ko'rinadi, boshqa ogohlantirish yo'q.
Hozir olish: `docker compose exec backup sh /backup.sh`.

Tiklash: nusxa avval yangi bo'sh bazaga o'qiladi va faqat to'liq o'qilsa eskisining o'rniga o'tadi. Eski nusxa ham yaraydi: API ishga tushganda yetishmagan migratsiyalarni o'zi qo'shadi.

```sh
docker compose stop api web
docker compose exec -T backup sh -ec '
  dropdb --if-exists darcha_yangi
  createdb darcha_yangi
  pg_restore --exit-on-error --no-owner -d darcha_yangi /backups/darcha-SANA.dump
  dropdb darcha
  psql -d postgres -c "alter database darcha_yangi rename to darcha"'
docker compose run --rm --no-deps --user root -v ./backups:/b:ro api tar -xzf /b/darcha-uploads-SANA.tgz -C /data/uploads
docker compose up -d --wait
```

## Xavfsizlik sarlavhalari
CSP `Caddyfile` da. Sahifa boshqa domendan rasm, skript yoki so'rov olsa, o'sha domenni shu yerga qo'shing, aks holda brauzer uni bloklaydi.
Skriptlarga har so'rovda yangi nonce beriladi, shuning uchun sahifalar so'rov paytida chizilishi shart (`force-static` yoki build paytida tayyorlangan sahifada skriptlar ishlamaydi).

## Kuzatish
`docker compose ps` (healthcheck), `docker compose logs -f api`, tashqi monitoring uchun `GET /api/health`.
API bitta nusxada ishlaydi (jonli xabarlar va fon vazifalari jarayon ichida). Ko'paytirishdan oldin `api/src/lib/events.ts` dagi izohga qarang.

## Railway (demo)
Xizmatlar: `Postgres` (shablon), `api` (`api/Dockerfile`, volume `/data/uploads`), `web` (`web/Dockerfile`), `caddy` (`deploy/railway/caddy.Dockerfile`, ommaviy domen faqat shunda).
- `api`: `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `PUBLIC_URL`, `SECRET`, `DEMO_MODE=1`, `HOST=::`, `TRUST_PROXY_HOPS=2`; start: `sh -c "node seed/run.ts geo && exec node src/server.ts"`.
  Namuna e'lonlar kerak bo'lsa `geo` so'zini olib tashlang (seed takroran yozmaydi). Ularni o'chirish: bir marta `node seed/run.ts drop-demo`, keyin start'ga `geo` ni qaytaring, aks holda keyingi deploy namunalarni yana yozadi.
- `web`: `API_URL=http://api.railway.internal:4000`, `HOSTNAME=::`, `PUBLIC_URL`, `DEMO_MODE=1`.
- `caddy`: `PORT=8080`, `SITE_ADDRESS=:8080`, `API_UPSTREAM=api.railway.internal:4000`, `WEB_UPSTREAM=web.railway.internal:3000`, `TRUSTED_PROXIES=0.0.0.0/0 ::/0` (Caddy'ga faqat Railway chekka proksisi orqali kiriladi).
