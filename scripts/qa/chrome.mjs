import { existsSync } from 'node:fs';

// Boshqa joyda bo'lsa: CHROME=/yo'l/chrome node scripts/qa/...
export const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!CHROME) throw new Error('Chrome topilmadi: CHROME muhit o\'zgaruvchisida yo\'lini bering');
