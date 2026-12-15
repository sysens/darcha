import { env } from '../env.ts';

const base = 'https://notify.eskiz.uz/api';
let token = '';

async function call(path: string, body: Record<string, string>, auth = true) {
  return fetch(base + path, {
    method: 'POST', signal: AbortSignal.timeout(10_000),
    headers: { 'content-type': 'application/json', ...(auth && { authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });
}

async function login() {
  const r = await call('/auth/login', { email: env.eskiz.email, password: env.eskiz.password }, false);
  if (!r.ok) throw new Error(`Eskiz login: ${r.status}`);
  token = ((await r.json()) as { data: { token: string } }).data.token;
}

export const smsEnabled = () => !!env.eskiz.email;

/** false — SMS sozlanmagan (lokalda yoki demo rejimda). */
export async function sendSms(phone: string, message: string): Promise<boolean> {
  if (!smsEnabled()) {
    if (env.prod && !env.demo) throw new Error('ESKIZ_EMAIL sozlanmagan: SMS yuborib bo\'lmaydi');
    console.log(`[SMS ${phone}] ${message}`);
    return false;
  }
  if (!token) await login();
  const send = () => call('/message/sms/send', { mobile_phone: phone.slice(1), message, from: env.eskiz.from });
  let r = await send();
  if (r.status === 401) { await login(); r = await send(); }
  if (!r.ok) throw new Error(`Eskiz: ${r.status} ${await r.text()}`);
  return true;
}
