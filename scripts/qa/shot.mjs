// node shot.mjs <url> <out.png> [--w 1440] [--h 900] [--full] [--dark] [--cookie darcha_sid=...] [--click "css"] [--wait 1500] [--scroll 800]
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CHROME } from './chrome.mjs';
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; }, has = (n) => a.includes('--' + n);
const [url, out] = a, w = +opt('w', 1440), h = +opt('h', 900);
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'shot-'))}`, '--no-first-run', '--hide-scrollbars', 'about:blank']);
const ws = await new Promise((res) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) res(m[0]); }); });
const port = new URL(ws).port;
const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
const s = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => (s.onopen = r));
let id = 0; const wait = new Map(), logs = [];
s.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) wait.get(m.id)?.(m); else if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('console.error ' + m.params.args.map((x) => x.value ?? x.description ?? '').join(' ').slice(0, 600)); else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) logs.push(m.params.response.status + ' ' + m.params.response.url); };
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; wait.set(n, (m) => r(m.result ?? m)); s.send(JSON.stringify({ id: n, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await cdp('Runtime.enable'); await cdp('Network.enable'); await cdp('Page.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
const o = new URL(url).origin, ck = [has('dark') && ['theme', 'dark'], opt('cookie') && opt('cookie').split(/=(.*)/s)].filter(Boolean);
for (const [name, value] of ck) await cdp('Network.setCookie', { name, value, url: o });
await cdp('Page.navigate', { url }); await sleep(+opt('wait', 2500));
if (opt('click')) { const r = await cdp('Runtime.evaluate', { expression: `(() => { const e = document.querySelector(${JSON.stringify(opt('click'))}); if (!e) return 'topilmadi'; e.click(); return 'ok'; })()` }); console.log('click:', r.result?.value); await sleep(1200); }
if (opt('scroll')) { await cdp('Runtime.evaluate', { expression: `window.scrollTo(0, ${+opt('scroll')})` }); await sleep(700); }
const m = await cdp('Runtime.evaluate', { returnByValue: true, expression: `({title: document.title, h: document.documentElement.scrollHeight, overflowX: document.documentElement.scrollWidth - innerWidth, h1: [...document.querySelectorAll('h1')].map(x => x.innerText)})` });
if (has('full')) await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: Math.min(m.result.value.h, 9000), deviceScaleFactor: 1, mobile: w < 768 }), await sleep(900);
const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
writeFileSync(out, Buffer.from(data, 'base64')); console.log(JSON.stringify(m.result.value)); if (logs.length) console.log([...new Set(logs)].join('\n'));
await cdp('Browser.close').catch(() => {}); setTimeout(() => { chrome.kill(); process.exit(0); }, 300);
