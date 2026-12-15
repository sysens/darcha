// node login.mjs +998900000001 → cookie (faqat lokal dev server, demo raqamlar)
const phone = process.argv[2], h = { 'content-type': 'application/json' }, base = 'http://localhost:4000/api';
const c = await (await fetch(`${base}/auth/code`, { method: 'POST', headers: h, body: JSON.stringify({ phone }) })).json();
if (!c.devCode) { console.error(c); process.exit(1); }
const r = await fetch(`${base}/auth/verify`, { method: 'POST', headers: h, body: JSON.stringify({ phone, code: c.devCode }) });
console.log(r.headers.get('set-cookie').split(';')[0]);
