# API shartnomasi

Hammasi `/api` ostida, JSON. Tiplar: `shared/types.ts`. Kirish — `darcha_sid` httpOnly cookie. Xato: `ApiError`
(401 `unauthorized`, 402 `insufficient_funds`, 403, 404 `not_found`, 409, 422 `invalid` + `fields`, 429 `rate_limited`).
Belgilar: 🔓 ochiq, 👤 kirgan, 🧑‍💼 rieltor/admin, 🛡 admin. Javob ko'rsatilmagan bo'lsa — `{ ok: true }`.

## auth.ts, geo.ts (tayyor)
- 🔓 `GET /health`
- 🔓 `GET /geo` → `Region[]`; `GET /rate` → `{ usd: number }` (1 USD = so'm)
- 🔓 `POST /auth/code` `{ phone }` → `{ ok, devCode? }` (devCode faqat lokalda, SMS sozlanmagan bo'lsa)
- 🔓 `POST /auth/verify` `{ phone, code, locale? }` → `{ ok: true, isNew }` yoki `{ ok: false, twoFactor: true }` (cookie hali berilmaydi)
- 🔓 `POST /auth/two-factor` `{ phone, code, password? , recovery? }` — 2-bosqich; `recovery` parolni o'chirib kiritadi
- 👤 `POST /auth/logout`; `GET /me` → `Me` (kirmagan bo'lsa 401); `PATCH /me` `{ name?, about?, avatar?, locale?, role?: 'user'|'agent' }` → `Me`
- 👤 `POST /me/two-factor` `{ password }` → `{ recovery }`; `DELETE /me/two-factor` `{ password }`
- 👤 `GET /me/sessions` → `SessionInfo[]`; `DELETE /me/sessions/:id`; `DELETE /me/sessions` (joriydan boshqa hammasi)

## listings.ts
- 🔓 `GET /listings` + `ListingQuery` → `Page<ListingCard>`. Faqat `active`. Tartib: avval amaldagi TOP, keyin `sort` (`new` = bumped_at desc).
- 🔓 `GET /listings/map` + `ListingQuery` → `{ points: MapPoint[], total }` (eng ko'pi 2000 nuqta)
- 🔓 `GET /facade` + `ListingQuery` (filtr qismi) → `Facade` (eng ko'pi 70 deraza)
- 🔓 `GET /listings/counts` `?region=` → `{ byDistrict: Record<id, n>, byRegion: Record<id, n> }`
- 🔓 `GET /listings/:id` → `Listing` (egasi/admin har qanday holatda, boshqalar faqat `active`); `POST /listings/:id/view` ko'rishni sanaydi
- 🔓 `GET /listings/:id/similar` → `ListingCard[]` (8 tagacha)
- 👤 `POST /listings/:id/phone` → `{ phone }` + `interests(phone)`; daqiqasiga 10 ta
- 👤 `POST /listings` ListingInput → `Listing` (`draft: true` → draft, aks holda `pending`); limit: tarifsiz 5 ta faol/kutilayotgan, tarif bilan `listingLimit` → 409 `listing_limit`
- 👤 `PATCH /listings/:id` ListingInput (qisman) — mazmun o'zgarsa yana `pending`; faqat narx o'zgarsa holat saqlanadi
- 👤 `POST /listings/:id/status` `{ action: 'publish'|'archive'|'renew' }`; `DELETE /listings/:id`
- 👤 `GET /me/listings` `?status=` → `Page<Listing>`; `GET /me/interested` → `InterestedPerson[]`
- 🔓 `POST /listings/:id/report` `{ reason, body? }` (mehmon ham), soatiga 5 ta
- 👤 `GET /me/favorites` → `Page<ListingCard>`; `PUT|DELETE /me/favorites/:id`
- 👤 `GET|POST /me/searches` `{ name, query, notify? }` → `SavedSearch`; `PATCH|DELETE /me/searches/:id`; `POST /me/searches/:id/seen`
- 👤 `POST /uploads` multipart `file` → `{ url }` (jpeg/png/webp/avif; HEIC emas, ≤12 MB → webp 1600 + `_s` 640, EXIF olib tashlanadi)

ListingInput: `{ deal, type, title(5..120), description(0..5000), price, currency, area?, rooms?, floor?, floors?, condition?, amenities[], mortgage, byOwner, regionId, districtId?, address?, lat?, lng?, contactPhone?, photos[](1..20), draft? }`

## social.ts
- 🔓 `GET /agents` `?q=&region=&sort=rating|reviews&page=` → `Page<AgentProfile>`; `GET /agents/:id` → `AgentProfile` (oddiy sotuvchi uchun ham)
- 🔓 `GET /agents/:id/reviews` → `Page<Review>`; 👤 `PUT /agents/:id/review` `{ rating, body }` (faqat shu sotuvchiga yozgan yoki raqamini ochgan odam → aks holda 403 `no_contact`); `DELETE /agents/:id/review`
- 👤 `GET /conversations` → `Conversation[]`; `POST /conversations` `{ listingId, body }` → `Conversation` (borini qayta ishlatadi; `interests(message)`)
- 👤 `GET /conversations/:id/messages` `?before=` → `Message[]` (50 ta, eskidan yangiga); `POST …/messages` `{ body }` → `Message`; `POST …/read`
- 👤 `GET /notifications` → `Notification[]` (50 ta); `POST /notifications/read`
- 👤 `GET /events` — SSE: `event: message` → `Message`, `event: notification` → `Notification`; har 25 s da `: ping`
  - `message` hodisasida `mine: true` va `readAt` bo'lsa, bu yangi xabar emas: suhbatdosh shu xabargacha hammasini o'qidi. Mijoz shu `id` gacha bo'lgan o'z xabarlarini "o'qildi" deb belgilaydi.
- 🧑‍💼 `GET|POST /me/clients`, `PATCH|DELETE /me/clients/:id` → `AgentClient`
- 🧑‍💼 `GET /me/leads` `?kind=&region=&page=` → `Page<Lead>` — rozilik berilgan arizalar; faol tarifsiz telefon yashirin (`+998 90 *** ** 12`)

## money.ts
- 🔓 `GET /prices` → `{ promos: PromoProduct[], plans: Plan[] }`
- 👤 `GET /me/ledger` `?page=` → `Page<LedgerEntry>`
- 👤 `POST /payments` `{ provider: 'payme'|'click'|'test', amount(1000..50_000_000) }` → `PaymentStart`; `GET /payments/:id` → `{ id, state, amount, provider }`; `GET /payments/providers` → `string[]`
- 👤 `POST /listings/:id/promote` `{ promo, useCredit? }` → `{ ok, balance }` (faqat `active`, egasi)
- 👤 `POST /me/plan` `{ code }` → `Me['plan']` (balansdan; shu tarif qayta olinsa muddat qo'shiladi, boshqa tarif darhol almashtiradi va qolgan kunlar kuyadi)
- 👤 `POST /supporters` `{ amount, anonymous }`; 🔓 `GET /supporters` → `Supporter[]`
- Server-server: `POST /payments/payme` (JSON-RPC, Basic auth), `POST /payments/click/prepare`, `POST /payments/click/complete` (md5 imzo)
- Faqat lokal: 👤 `POST /payments/:id/test-pay`

## content.ts
- 🔓 `GET /articles` `?category=&page=` → `Page<ArticleCard>`; `GET /articles/:slug` → `Article`
- 🔓 `POST /leads` LeadInput (`kind, name, phone, intent?, propertyType?, regionId?, districtId?, amount?, currency?, downPayment?, comment?, share?`), soatiga 5 ta
- 👤 `GET /me/verification` → `Verification | null`; `POST /me/verification` `{ kind, files[] }`; `POST /uploads/private` multipart `file` → `{ key }`
- 🔓 `GET /sitemap` → `{ listings: {id, updatedAt}[], articles: {slug, updatedAt}[] }`

## admin.ts (hammasi 🛡, `/admin` ostida)
- `GET /stats` → `AdminStats`; `GET /listings?status=&q=&page=` → `Page<Listing>`; `POST /listings/:id/approve` `{ updatedAt? }` (ko'rilgan nusxa eskirgan bo'lsa 409 `changed`); `POST /listings/:id/reject` `{ reason }`; `DELETE /listings/:id`
- `GET /users?q=&role=&page=` → `Page<AdminUser>`; `PATCH /users/:id` `{ role?, blocked?, verified? }`; `POST /users/:id/balance` `{ amount, note }`
- `GET /reports?status=` → `Page<AdminReport>`; `PATCH /reports/:id` `{ status, archiveListing? }`
- `GET /leads?kind=&status=` → `Page<Lead>`; `PATCH /leads/:id` `{ status }`
- `GET /verifications?status=` → `Page<Verification>`; `PATCH /verifications/:id` `{ status, note? }`; `GET /files/:key` — yopiq hujjat
- `GET|POST /articles`, `GET|PATCH|DELETE /articles/:id` (to'liq `Article` + `published: boolean`)
