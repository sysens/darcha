// Rasm chizish uchun mayda asboblar: takrorlanadigan tasodif, rang aralashtirish, SVG shakllar. Matn/shrift ishlatilmaydi —
// serverda shrift bo'lmasligi mumkin, raqamlar ham chiziq bilan chiziladi.

export interface Rng { (): number; int(a: number, b: number): number; num(a: number, b: number): number; pick<T>(a: readonly T[]): T; chance(p: number): boolean; shuffle<T>(a: readonly T[]): T[] }
/** Bir xil urug' — bir xil natija (mulberry32). */
export function rng(seed: string): Rng {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const next = () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = next as Rng;
  R.num = (a, b) => a + next() * (b - a);
  R.int = (a, b) => Math.floor(R.num(a, b + 1));
  R.pick = (a) => a[Math.floor(next() * a.length)]!;
  R.chance = (p) => next() < p;
  R.shuffle = (a) => a.map((v) => [next(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
  return R;
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * t).toString(16).padStart(2, '0')).join('');
};
/** Kechki yorug'lik: ranglar to'yinganligini yo'qotmaydi (aralashtirish kulrang qilib yuborardi). */
export const tint = (c: string, by: string) => { const y = hex(by); return '#' + hex(c).map((v, i) => Math.round((v * y[i]!) / 255).toString(16).padStart(2, '0')).join(''); };
/** Soya qora emas, binafsharang — hamma sahnada bir xil. */
export const shade = (c: string, t: number) => mix(c, '#33214d', t);
export const light = (c: string, t: number) => mix(c, '#fff8ea', t);

export type Pt = readonly [number, number, ...number[]];
const n = (v: number) => Math.round(v * 10) / 10;
export const op = (v: number) => `opacity="${v}"`;
export const rect = (x: number, y: number, w: number, h: number, fill: string, a = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(w, 0))}" height="${n(Math.max(h, 0))}" fill="${fill}" ${a}/>`;
export const rr = (x: number, y: number, w: number, h: number, r: number, fill: string, a = '') => rect(x, y, w, h, fill, `rx="${n(r)}" ${a}`);
export const poly = (pts: readonly Pt[], fill: string, a = '') => `<polygon points="${pts.map((p) => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="${fill}" ${a}/>`;
export const path = (d: string, fill: string, a = '') => `<path d="${d.replace(/-?\d+\.\d+/g, (m) => String(n(+m)))}" fill="${fill}" ${a}/>`;
export const stroke = (d: string, color: string, w: number, a = '') => path(d, 'none', `stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${a}`);
export const line = (p: Pt, q: Pt, color: string, w: number, a = '') => stroke(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`, color, w, a);
export const ell = (x: number, y: number, rx: number, ry: number, fill: string, a = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${a}/>`;
export const circ = (x: number, y: number, r: number, fill: string, a = '') => ell(x, y, r, r, fill, a);
export const g = (inner: string, a: string) => `<g ${a}>${inner}</g>`;
export const move = (x: number, y: number, s: number, inner: string, sx = 1) => g(inner, `transform="translate(${n(x)} ${n(y)}) scale(${(s * sx).toFixed(3)} ${s.toFixed(3)})"`);
export const grad = (id: string, stops: string[], horizontal = false) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">${stops.map((c, i) => `<stop offset="${n((i / (stops.length - 1)) * 100)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const clip = (id: string, shape: string) => `<clipPath id="${id}">${shape}</clipPath>`;
export const svg = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200" width="1600" height="1200">${inner}</svg>`;
export const times = (k: number, fn: (i: number) => string) => Array.from({ length: Math.max(0, Math.floor(k)) }, (_, i) => fn(i)).join('');

/** Yumaloq, qo'lda chizilgandek yopiq shakl. */
export function blob(R: Rng, x: number, y: number, rx: number, ry: number, k = 12, j = 0.14) {
  const p = Array.from({ length: k }, (_, i) => {
    const a = (i / k) * Math.PI * 2, d = 1 + R.num(-j, j);
    return [x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d] as const;
  });
  const at = (i: number) => p[(i + k) % k]!;
  return `M${at(0)[0]} ${at(0)[1]}` + p.map((_, i) => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - b[0]) / 6} ${c[1] - (d[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }).join('') + 'Z';
}

export type TreeKind = 'round' | 'poplar' | 'young' | 'fruit';
/** (x, y) — tana osti, s — balandlik. Yorug'lik chap-tepadan. */
export function tree(R: Rng, x: number, y: number, s: number, leaf: string, kind: TreeKind = 'round', fruit = '#b8324f') {
  const trunk = mix(shade(leaf, 0.5), '#6b4a3a', 0.6);
  const rx = s * { round: 0.36, poplar: 0.12, young: 0.2, fruit: 0.33 }[kind], ry = s * { round: 0.33, poplar: 0.44, young: 0.27, fruit: 0.28 }[kind];
  const cy = y - s + ry, w = s * (kind === 'round' ? 0.035 : 0.022);
  let o = ell(x + s * 0.2, y + s * 0.005, s * 0.34, s * 0.035, '#33214d', op(0.2));
  o += path(`M${x - w} ${y}Q${x - w * 0.5} ${y - s * 0.2} ${x - w * 0.6} ${cy}L${x + w * 0.6} ${cy}Q${x + w * 0.7} ${y - s * 0.2} ${x + w * 1.3} ${y}Z`, trunk);
  if (kind !== 'poplar') o += stroke(`M${x} ${y - s * 0.3}L${x - rx * 0.5} ${cy}M${x} ${y - s * 0.36}L${x + rx * 0.5} ${cy - ry * 0.1}`, trunk, w * 0.8);
  // toj bir nechta barg to'pidan: avval hammasining soyasi, keyin tanasi, keyin chap-tepadagi yorug'i
  const count = kind === 'young' ? 6 : 10;
  const lobes = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * 6.283 + R.num(-0.2, 0.2), d = i % 3 === 2 ? 0.28 : 0.62;
    return { x: x + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d, r: R.num(0.4, 0.52) };
  }).sort((a, b) => a.y - b.y);
  o += path(blob(R, x, cy, rx * 0.8, ry * 0.8, 12, 0.05), shade(leaf, 0.34)) + lobes.map((l) => path(blob(R, l.x + rx * 0.05, l.y + ry * 0.07, rx * l.r, ry * l.r * 0.92, 11, 0.1), shade(leaf, 0.34))).join('');
  o += lobes.map((l) => path(blob(R, l.x - rx * 0.05, l.y - ry * 0.06, rx * l.r * 0.86, ry * l.r * 0.74, 11, 0.1), l.x - x + (l.y - cy) > rx * 0.35 ? shade(leaf, 0.16) : leaf)).join('');
  o += lobes.filter((l) => l.x - x + (l.y - cy) * 0.7 < rx * 0.1).map((l) => path(blob(R, l.x - rx * 0.12, l.y - ry * 0.15, rx * l.r * 0.5, ry * l.r * 0.36, 9, 0.14), light(leaf, 0.2))).join('');
  const fleck = (dark: boolean) => {
    const a = R.num(0, 6.28), d = Math.sqrt(R()) * 0.82, px = x + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d;
    return ell(px, py, s * 0.016, s * 0.007, dark ? shade(leaf, 0.34) : light(leaf, 0.42), `transform="rotate(${n(R.num(-60, 10))} ${n(px)} ${n(py)})"`);
  };
  o += times(kind === 'young' ? 6 : 16, (i) => fleck(i % 2 === 0));
  if (kind === 'fruit') o += times(9, () => { const a = R.num(0, 6.28), d = R.num(0.2, 0.8); return circ(x + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, s * 0.017, fruit) ; });
  return o;
}

export const bush = (R: Rng, x: number, y: number, w: number, leaf: string) =>
  ell(x + w * 0.12, y, w * 0.6, w * 0.07, '#33214d', op(0.2)) + path(blob(R, x, y - w * 0.2, w * 0.5, w * 0.24, 11, 0.12), shade(leaf, 0.26))
  + path(blob(R, x - w * 0.06, y - w * 0.25, w * 0.4, w * 0.17, 10, 0.12), leaf) + path(blob(R, x - w * 0.14, y - w * 0.31, w * 0.2, w * 0.08, 8, 0.12), light(leaf, 0.22));

/** Yotiq, cho'zilgan bulut qatlamlari. */
export const cloud = (R: Rng, x: number, y: number, s: number, fill: string, o = 0.7) =>
  times(R.int(3, 5), (i) => { const w = s * R.num(0.5, 1) * (1 - i * 0.12), h = s * R.num(0.07, 0.12), a = x + R.num(-0.2, 0.3) * s, b = y - i * s * 0.05; return path(`M${a} ${b}C${a + w * 0.22} ${b - h} ${a + w * 0.62} ${b - h * 1.15} ${a + w} ${b}C${a + w * 0.7} ${b + h * 0.3} ${a + w * 0.3} ${b + h * 0.35} ${a} ${b}Z`, fill, op(o * (1 - i * 0.14))); });
/** Ufqdagi katta bulut to'plami. */
export const cloudBank = (R: Rng, x: number, y: number, s: number, fill: string, o = 0.55) =>
  g(times(7, (i) => ell(x + (i - 3) * s * 0.16, y, s * R.num(0.13, 0.2), s * R.num(0.12, 0.34) * (1 - Math.abs(i - 3) * 0.16), fill)), op(o));
/** Ekranning yuqori burchagidan tushgan shox — old plan. */
export function branch(R: Rng, left: boolean, leaf: string) {
  const s = left ? 1 : -1, x0 = left ? -30 : 1630, bark = mix(shade(leaf, 0.5), '#5a3f3a', 0.6);
  const tip = (t: number): Pt => [x0 + s * t * 560, 40 + Math.sin(t * 2.4) * 120];
  let o = stroke(`M${x0} 20Q${x0 + s * 260} 190 ${x0 + s * 560} 130M${x0 + s * 190} 110Q${x0 + s * 270} 230 ${x0 + s * 330} 300`, bark, 13);
  for (let i = 0; i < 46; i++) {
    const t = R.num(0.02, 1.05), p = i % 4 ? tip(t) : ([x0 + s * R.num(210, 350), R.num(150, 320)] as Pt), a = R.num(-30, 70) * s, x = p[0] + R.num(-46, 46), y = p[1] + R.num(-50, 62), l = R.num(34, 58);
    o += g(path(`M0 0Q${l * 0.5} ${-l * 0.42} ${l} 0Q${l * 0.5} ${l * 0.42} 0 0Z`, i % 3 ? shade(leaf, R.num(0.2, 0.42)) : leaf) + line([3, 0], [l - 6, 0], shade(leaf, 0.5), 1.6), `transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(a + (left ? 10 : 170)).toFixed(0)})"`);
  }
  return o;
}

/** Uzoqdagi tog'lar: yorug' va soya yonbag'ir. */
export function mountains(R: Rng, base: number, h: number, c: string, snow: string | null) {
  let o = '', x = -80;
  while (x < 1650) {
    const w = R.num(240, 620), top = base - h * R.num(0.4, 1) * (0.55 + w / 1400), px = x + w * R.num(0.42, 0.58);
    o += poly([[x - 60, base], [px, top], [x + w + 60, base]], c) + poly([[px, top], [x + w + 60, base], [px + w * 0.06, base], [px - w * 0.05, top + (base - top) * 0.5]], shade(c, 0.12));
    const s = (base - top) * 0.22;
    if (snow) o += poly([[px, top], [px + s * 0.75, top + s], [px + s * 0.2, top + s * 0.75], [px - s * 0.1, top + s * 1.15], [px - s * 0.4, top + s * 0.8], [px - s * 0.85, top + s * 1.05]], snow);
    x += w * 0.72;
  }
  return o + rect(0, base - 1, 1600, 4, c);
}

/** Yon tomondan avtomobil; x — markaz, y — g'ildirak osti, s — uzunlik. */
export function car(x: number, y: number, s: number, c: string, glass = '#8fb0bd', lights = false) {
  const k = s / 400;
  return move(x - s / 2, y - 132 * k, k,
    ell(215, 132, 205, 12, '#33214d', op(0.28))
    + path('M14 104Q8 70 40 64L96 56Q132 14 178 12L246 12Q288 16 322 58L372 68Q394 74 392 104Q392 114 380 114L24 114Q14 114 14 104Z', c)
    + path('M14 104Q10 86 14 80L392 88Q394 114 380 114L24 114Q14 114 14 104Z', shade(c, 0.22))
    + path('M112 56Q140 24 176 22L196 22L196 57Z', glass) + path('M206 22L244 22Q276 26 302 58L206 57Z', shade(glass, 0.12))
    + path('M118 56L150 28L166 26L138 56Z', '#ffffff', op(0.45))
    + rr(150, 70, 24, 5, 2.5, shade(c, 0.35)) + rr(246, 70, 24, 5, 2.5, shade(c, 0.35))
    + path('M14 82L34 78L34 90L14 92Z', '#fff3cf') + path('M392 82L376 80L376 92L392 94Z', lights ? '#ff6b55' : '#c2404a')
    + [92, 312].map((w) => circ(w, 108, 30, '#2b2433') + circ(w, 108, 17, '#b9b4c0') + circ(w, 108, 6, '#5a5264')).join(''));
}

const DIGITS: Record<string, string> = {
  0: 'M2 3Q2 0 6 0Q10 0 10 3L10 13Q10 16 6 16Q2 16 2 13Z', 1: 'M3 4L7 0L7 16', 2: 'M2 4Q2 0 6 0Q10 0 10 4Q10 7 2 16L10 16', 3: 'M2 2Q4 0 6 0Q10 0 10 4Q10 8 5 8Q10 8 10 12Q10 16 6 16Q3 16 2 14',
  4: 'M8 16L8 0L1 11L11 11', 5: 'M10 0L3 0L2 7Q4 6 6 6Q10 6 10 11Q10 16 6 16Q3 16 2 14', 6: 'M9 1Q2 2 2 11Q2 16 6 16Q10 16 10 11.500Q10 7 6 7Q3 7 2 10',
  7: 'M2 0L10 0L5 16', 8: 'M6 7.500Q2 7 2 4Q2 0 6 0Q10 0 10 4Q10 7 6 7.500Q2 8 2 12Q2 16 6 16Q10 16 10 12Q10 8 6 7.500', 9: 'M3 15Q10 14 10 5Q10 0 6 0Q2 0 2 4.500Q2 9 6 9Q9 9 10 6',
  '.': 'M5 15.800L5.500 15.800', m: 'M1 16L1 7M1 9Q4 5 6 9L6 16M6 9Q9 5 11 9L11 16', ' ': '',
};
/** Chizma raqamlari. h — balandlik, markazdan. */
export function digits(s: string, x: number, y: number, h: number, color: string, w = h * 0.12, a = '') {
  const k = h / 16, total = s.length * 14 * k;
  return g([...s].map((c, i) => DIGITS[c] ? `<path d="${DIGITS[c]}" transform="translate(${n(x - total / 2 + i * 14 * k)} ${n(y - h / 2)}) scale(${k.toFixed(3)})" vector-effect="non-scaling-stroke"/>` : '').join(''),
    `fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${a}`);
}
