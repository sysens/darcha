# Darcha

O'zbekiston uchun ko'chmas mulk platformasi: qidiruv va xarita, e'lon berish, chat, rieltorlar, ipoteka arizasi, to'lovlar, moderatsiya.
Uch tilda (uz, ru, en), yorug' va tungi ko'rinishda.

| | |
|---|---|
| `api/` | Fastify 5, PostgreSQL 18 (lokalda PGlite — Docker shart emas), zod, sharp |
| `web/` | Next.js 16, React 19, Tailwind 4, MapLibre |
| `shared/` | API va web o'rtasidagi tiplar |
| `docs/` | [API](docs/API.md), [deploy](docs/DEPLOY.md), [tahlil](docs/ANALYSIS.md); dizayn — [DESIGN.md](DESIGN.md) |

## Lokal ishga tushirish (Node 24+)

```sh
npm install
npm run seed     # demo ma'lumotlar
npm run dev      # http://localhost:3000
```

Kirish: istalgan `+998…` raqam, kod ekranda ko'rinadi (SMS sozlanmagan bo'lsa). Admin: `+998900000001`.

```sh
npm test && npm run typecheck && npm run build
docker compose up -d --build   # to'liq muhit, .env kerak
```
