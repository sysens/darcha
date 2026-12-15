// node crawl.mjs → har bir sahifa: status, konsol xatosi, gorizontal siljish, h1 soni
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CHROME } from './chrome.mjs';
const base = 'http://localhost:3000', ck = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').trim();
const L = process.argv[2], mine = process.argv[3], conv = process.argv[4];
const pub = ['/', '/search', '/search?deal=rent&rooms=2&sort=cheap', '/search?view=list', '/search?view=map', '/search?priceTo=1', `/listing/${L}`, '/homes', '/homes/toshkent-shahri', '/homes/toshkent-shahri/chilonzor/sotuv/kvartira', '/login', '/mortgage', '/consultation', '/news', '/agents', '/agents/2', '/supporters', '/partners', '/help', '/terms', '/app'];
const acc = ['/post', '/account', '/account/listings', `/account/listings/${mine}/edit`, `/account/listings/${mine}/promote`, '/account/interested', '/account/profile', '/account/favorites', '/account/searches', '/account/messages', `/account/messages/${conv}`, '/account/notifications', '/account/balance', '/account/plans', '/account/security', '/account/verify', '/account/clients', '/account/leads'];
const adm = ['/admin', '/admin/listings', `/admin/listings/${L}`, '/admin/users', '/admin/reports', '/admin/leads', '/admin/verifications', '/admin/articles', '/admin/articles/1', '/admin/articles/new'];
const bad = ['/yoq-sahifa', '/listing/99999999', '/homes/atlantida', '/news/yoq'];
const jobs = [];
for (const [w, pre] of [[360, ''], [1024, '/ru'], [1440, '/en']]) {
  for (const p of pub) jobs.push({ w, url: pre + p, as: null });
  for (const p of acc) jobs.push({ w, url: pre + p, as: 'agent.ck' });
  for (const p of adm) jobs.push({ w, url: pre + p, as: 'admin.ck' });
}
for (const p of bad) jobs.push({ w: 1440, url: p, as: null, want: 404 });
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'crawl-'))}`, '--no-first-run', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank']);
const ws = await new Promise((r) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) r(m[0]); }); });
const page = (await (await fetch(`http://127.0.0.1:${new URL(ws).port}/json/list`)).json()).find((t) => t.type === 'page');
const s = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => (s.onopen = r));
let id = 0, logs = [], status = 0, loaded; const wait = new Map();
s.onmessage = (e) => { const m = JSON.parse(e.data), p = m.params; if (m.id) return wait.get(m.id)?.(m.result ?? m);
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (p.exceptionDetails.exception?.description ?? p.exceptionDetails.text).slice(0, 260));
  if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') logs.push('ERR ' + p.args.map((x) => x.value ?? x.description ?? '').join(' ').slice(0, 320));
  if (m.method === 'Network.responseReceived') { if (p.type === 'Document') status = p.response.status; else if (p.response.status >= 400) logs.push(p.response.status + ' ' + p.response.url); }
  if (m.method === 'Page.loadEventFired') loaded?.(); };
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; wait.set(n, r); s.send(JSON.stringify({ id: n, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const d of ['Runtime', 'Network', 'Page']) await cdp(`${d}.enable`);
let issues = 0;
for (const j of jobs) {
  await cdp('Network.clearBrowserCookies');
  if (j.as) { const [name, value] = ck(j.as).split(/=(.*)/s); await cdp('Network.setCookie', { name, value, url: base }); }
  await cdp('Emulation.setDeviceMetricsOverride', { width: j.w, height: j.w < 700 ? 780 : 900, deviceScaleFactor: 1, mobile: j.w < 700 });
  logs = []; status = 0; const done = new Promise((r) => (loaded = r));
  await cdp('Page.navigate', { url: base + j.url }); await Promise.race([done, sleep(45000)]); await sleep(j.url.includes('map') ? 3500 : 900);
  const { result } = await cdp('Runtime.evaluate', { returnByValue: true, expression: `(() => { const d = document.documentElement, over = d.scrollWidth - d.clientWidth; const who = over > 0 ? [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('dialog:not([open])') && getComputedStyle(e).position !== 'fixed').slice(0, 2).map(e => e.tagName + '.' + String(e.className).slice(0, 60)) : []; return { over, who, h1: document.querySelectorAll('h1').length, path: location.pathname, small: [...document.querySelectorAll('button,a,select,input')].filter(e => { const r = e.getBoundingClientRect(); return innerWidth < 700 && r.width && r.height && r.height < 24 && e.tagName === 'BUTTON'; }).length }; })()` });
  const v = result?.value ?? {}, want = j.want ?? 200, problems = [];
  if (status !== want) problems.push(`status ${status}`); if (v.over > 0) problems.push(`siljish ${v.over}px ${v.who}`); if (v.h1 !== 1) problems.push(`h1=${v.h1}`);
  if (j.as && v.path.includes('/login')) problems.push('login ga qaytardi'); if (v.small) problems.push(`kichik tugma ${v.small}`);
  problems.push(...[...new Set(logs)].filter((x) => !(want === 404 && x.startsWith('404'))));
  if (problems.length) { issues++; console.log(`${j.w} ${j.url}\n   - ${problems.join('\n   - ')}`); }
}
console.log(`\n${jobs.length} sahifa tekshirildi, muammoli: ${issues}`);
await cdp('Browser.close').catch(() => {}); setTimeout(() => { chrome.kill(); process.exit(0); }, 300);
