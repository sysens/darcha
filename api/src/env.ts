// Ishlab chiqarishda majburiy o'zgaruvchi yo'q bo'lsa, server umuman ishga tushmaydi.
const prod = process.env.NODE_ENV === 'production';
/** Demo: SMS, Payme va Click kalitlarisiz ishlaydi — kirish kodi ekranda, to'lov sinov tugmasi bilan. Haqiqiy foydalanuvchilar uchun emas. */
const demo = process.env.DEMO_MODE === '1';
const need = (name: string, dev: string): string => {
  const v = process.env[name];
  if (v) return v;
  if (prod) throw new Error(`${name} muhit o'zgaruvchisi berilmagan`);
  return dev;
};

export const env = {
  prod,
  demo,
  port: Number(process.env.PORT ?? 4000),
  /** Railway ichki tarmog'i IPv6: u yerda HOST=:: */
  host: process.env.HOST || '0.0.0.0',
  /** Oldimizdagi ishonchli proksilar soni: Caddy — 1; Railway'da chekka proksi + Caddy — 2. */
  proxyHops: Number(process.env.TRUST_PROXY_HOPS || 1),
  databaseUrl: need('DATABASE_URL', 'pglite://.data/pg'), // pglite — Docker'siz lokal ishlash uchun
  uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
  publicUrl: need('PUBLIC_URL', 'http://localhost:3000').replace(/\/$/, ''),
  secret: need('SECRET', 'dev-secret-faqat-lokal-uchun'),
  /** Shu raqamlar kirganda admin bo'ladi. */
  adminPhones: (process.env.ADMIN_PHONES ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  eskiz: { email: process.env.ESKIZ_EMAIL ?? '', password: process.env.ESKIZ_PASSWORD ?? '', from: process.env.ESKIZ_FROM ?? '4546' },
  payme: { merchantId: process.env.PAYME_MERCHANT_ID ?? '', key: process.env.PAYME_KEY ?? '', checkout: process.env.PAYME_CHECKOUT_URL || 'https://checkout.paycom.uz' },
  click: { serviceId: process.env.CLICK_SERVICE_ID ?? '', merchantId: process.env.CLICK_MERCHANT_ID ?? '', secretKey: process.env.CLICK_SECRET_KEY ?? '' },
  /** Soxta to'lov sahifasi: lokalda va demo rejimda. Haqiqiy ishlab chiqarishda hech qachon yoqilmaydi. */
  testPayments: !prod || demo,
};
