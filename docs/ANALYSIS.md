# Bozor tahlili: ko'chmas mulk e'lonlari platformasi

Manba: joymee.uz ning ochiq sahifalari (2026-12-15), REA (`rea-agents` 7.1.0) `analyze-web-bundle` hisoboti va oddiy
tashrifchi sifatida ko'rib chiqish. Ro'yxatdan o'tilmagan, yopiq API'larga murojaat qilinmagan. Kod, matn, rasm, logotip va
foydalanuvchi e'lonlari **ko'chirilmagan** — faqat funksiyalar ro'yxati olingan.

| Yo'nalish | Nima bor | Darcha'da |
|---|---|---|
| Katalog | sotuv / ijara / kunlik, tur, narx, egasi, ipoteka, muddat, viloyat, tuman, ta'mir, maydon, 3 xil ko'rinish, saralash | `/search` |
| Xarita | e'lonlar xaritada | `/search?view=map` |
| E'lon | galereya, xususiyatlar, joylashuv, qo'ng'iroq, yozish, ulashish, shikoyat, o'xshashlar | `/listing/[id]` |
| Ko'tarish | VIP, TOP, yangilash | `/account/listings/[id]/promote` |
| Kirish | telefon + kod, parol, ikki bosqichli himoya | `/login` |
| Kabinet | e'lonlar, balans, paketlar/tarif, xabarlar, qiziqqanlar, arizalar, mijozlar, sessiyalar, tasdiqlash | `/account/*` |
| Rieltorlar | qidiruv, reyting, sharhlar, profil | `/agents`, `/agents/[id]` |
| Xizmatlar | ipoteka arizasi, bepul maslahat | `/mortgage`, `/consultation` |
| Kontent | yangiliklar, homiylar, hamkorlik, oferta, yordam, ilova | `/news`, `/supporters`, `/partners`, `/terms`, `/help`, `/app` |
| To'lov | Click, Payme | `/api/payments/*` |
| Tillar, mavzu | uz / ru / en, yorug' / tungi | bor |
| SEO | sitemap, hudud bo'yicha sahifalar | `/sitemap.xml`, `/homes/...` |

Ochiq sahifalarda ko'rinmaydigan, lekin ishlashi uchun zarur qism — **moderatsiya paneli** — `/admin` da o'zimiz loyihalagan.
