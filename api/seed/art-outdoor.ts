import { blob, branch, bush, car, circ, clip, cloud, cloudBank, digits, ell, g, grad, light, line, mix, mountains, move, op, path, poly, rect, rng, rr, shade, stroke, svg, times, tint, tree, type Pt, type Rng } from './draw.ts';

interface Day { sky: [string, string]; far: string; wall: string; accent: string; trim: string; second: string; leaf: string; ground: string }
// Har bir sahna bitta cheklangan palitradan chiziladi: anor, pista, o'rik, binafsha-kulrang, ko'k.
const DAYS: Day[] = [
  { sky: ['#a9d3de', '#fdeed4'], far: '#b9c9cf', wall: '#f6e3c8', accent: '#e2855a', trim: '#fffaf0', second: '#5f8f94', leaf: '#7d9b4b', ground: '#c5cf94' },
  { sky: ['#bcd9ee', '#f7f4e0'], far: '#b7c6c9', wall: '#e3e9c9', accent: '#7f9d52', trim: '#fdfdf3', second: '#d98a5b', leaf: '#62894f', ground: '#bccb8c' },
  { sky: ['#cdcbe9', '#fde6da'], far: '#bdb6cf', wall: '#dcd6e6', accent: '#8a76ab', trim: '#fbf8ff', second: '#efb07c', leaf: '#86a05a', ground: '#c9cfa0' },
  { sky: ['#b6dbe2', '#fff3e2'], far: '#bccdd0', wall: '#f4ece2', accent: '#b23152', trim: '#ffffff', second: '#54768f', leaf: '#6f9350', ground: '#c3cd92' },
  { sky: ['#8fc3dd', '#e8f2e9'], far: '#a5bfca', wall: '#e9eeed', accent: '#4a82a5', trim: '#ffffff', second: '#f0a55f', leaf: '#5e8c55', ground: '#b5c88d' },
  { sky: ['#f5cfa9', '#fff4dd'], far: '#d9c0b4', wall: '#f2d3a6', accent: '#c96d3e', trim: '#fff8e8', second: '#6d7fa6', leaf: '#8f9a45', ground: '#d2cc8e' },
];
const DUSKS: string[][] = [
  ['#262a55', '#6a5690', '#d8838a', '#f8bd83'], ['#1f3158', '#4d6f9c', '#a9a6c4', '#f5c9a4'],
  ['#352850', '#7b4d86', '#e07f78', '#ffc48a'], ['#1d2b4a', '#3f5688', '#8d7fb0', '#eba795'],
];
/** Kechqurun o't va barglar kulrang emas, ko'kimtir ko'rinadi. */
const dayOf = (i: number, dusk: boolean): Day => { const d = DAYS[i % DAYS.length]!; return dusk ? { ...d, leaf: mix(d.leaf, '#3d9aa0', 0.4), ground: mix(d.ground, '#7fa0d8', 0.55) } : d; };
// E'lon ma'lumoti rasmga zid bo'lmasligi uchun demo.ts shu jadvallardan foydalanadi.
export const PANEL_FLOORS = [5, 9, 7, 5, 9, 7, 4, 9];
export const TOWER_FLOORS = [16, 12, 14, 16, 12, 16, 14];
/** Yer uchastkalari: eni × bo'yi, metr. */
export const PLOTS = [[30, 20], [40, 25], [25, 20], [50, 30], [40, 20], [48, 25]] as const;
const LIT = ['#ffd28c', '#ffbd70', '#ffe3b0', '#f7a563', '#ffd9a0'];

const skyOf = (d: Day, dusk: string[] | null, h: number) =>
  `<defs>${grad('sky', dusk ?? d.sky)}${grad('lit', ['#fff1cf', '#ffffff', '#4a3470'])}<radialGradient id="glow"><stop offset="0" stop-color="#ffd590" stop-opacity=".75"/><stop offset="1" stop-color="#ffb765" stop-opacity="0"/></radialGradient></defs>` + rect(0, 0, 1600, h, 'url(#sky)');

/** Ikki nuqtali perspektiva: bino burchagi koordinata boshida, a — chapga ketgan fasad, b — o'ngga ketgan fasad, Y — pastga. */
const camera = (xc: number, hy: number, angle: number, k = 1 / 1700) => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (a: number, b: number, Y: number): Pt => {
    const f = 1 / Math.max(0.2, 1 + (a * s + b * c) * k);
    return [xc + (b * s - a * c) * f, hy + Y * f, f];
  };
};
type Cam = ReturnType<typeof camera>;
/** Fasad tekisligi: u — burchakdan uzoqlik, v — balandlik (Y), out — devordan tashqariga. */
type Face = (u: number, v: number, out?: number) => Pt;
const faceA = (c: Cam, a0 = 0, b0 = 0): Face => (u, v, out = 0) => c(a0 + u, b0 - out, v);
const faceB = (c: Cam, a0 = 0, b0 = 0): Face => (u, v, out = 0) => c(a0 - out, b0 + u, v);
const quad = (F: Face, u: number, v: number, w: number, h: number, fill: string, out = 0, a = '') =>
  poly([F(u, v, out), F(u + w, v, out), F(u + w, v + h, out), F(u, v + h, out)], fill, a);
/** Devordan chiqib turgan quti: pastki/ustki yuza, burchak tomondagi yon, old yuza. */
const box = (F: Face, u: number, v: number, w: number, h: number, d: number, fill: string) =>
  poly([F(u, v + h), F(u + w, v + h), F(u + w, v + h, d), F(u, v + h, d)], shade(fill, 0.45))
  + poly([F(u, v), F(u + w, v), F(u + w, v, d), F(u, v, d)], light(fill, 0.3))
  + poly([F(u, v), F(u, v, d), F(u, v + h, d), F(u, v + h)], shade(fill, 0.26)) + quad(F, u, v, w, h, fill, d);

interface Tone { c(c: string): string; glass: string; dusk: boolean; L: Rng }
const toneOf = (dusk: boolean, seed: string, glass: string, sh = 0): Tone => ({
  c: (c) => (dusk ? tint(shade(c, sh * 0.5), sh > 0.15 ? '#6a6aa6' : '#8f87ba') : shade(c, sh)), glass: dusk ? '#363d6c' : shade(glass, sh), dusk, L: rng(`lit-${seed}`),
});

function windowAt(F: Face, T: Tone, R: Rng, u: number, v: number, w: number, h: number, trim: string, big = false) {
  const on = T.L.chance(0.52), lamp = T.L.pick(LIT), warm = T.dusk && on;
  const curtain = R.pick(['#fff3de', '#f3cfc4', '#dfe6c8', '#e6ddf0', '#f7e2b4']), style = R.int(0, 3), sill = R();
  let o = quad(F, u - 4, v - 4, w + 8, h + 8, T.c(trim));
  o += quad(F, u, v, w, h, warm ? lamp : T.glass);
  if (!warm) o += poly([F(u + w * 0.5, v), F(u + w * 0.95, v), F(u + w * 0.42, v + h), F(u + w * 0.05, v + h)], T.dusk ? '#4a5484' : light(T.glass, 0.34), op(0.75));
  const cc = warm ? mix(curtain, '#f08a3c', 0.5) : T.c(curtain), co = op(warm ? 0.75 : T.dusk ? 0.4 : 0.92);
  if (style < 3) {
    const cw = w * [0.22, 0.34, 0.16][style]!;
    o += poly([F(u, v), F(u + cw, v), F(u + cw * 0.7, v + h), F(u, v + h)], cc, co);
    if (style !== 1) o += poly([F(u + w - cw, v), F(u + w, v), F(u + w, v + h), F(u + w - cw * 0.7, v + h)], cc, co);
  } else o += quad(F, u, v, w, h * 0.42, cc, 0, co);
  if (warm && T.L.chance(0.3)) { const p = F(u + w * 0.5, v + h * 0.36), q = F(u + w * 0.5, v); o += line(q, p, '#9a5a35', 2 * p[2]!) + ell(p[0], p[1], w * 0.11 * p[2]!, w * 0.07 * p[2]!, '#fffbe9'); }
  o += quad(F, u, v, w, h * 0.07, shade(T.c(trim), 0.5), 0, op(0.45));
  o += quad(F, u + w * (big ? 0.48 : 0.6), v, 4, h, T.c(trim)) + (big ? '' : quad(F, u + w * 0.6, v + h * 0.28, w * 0.4, 3.5, T.c(trim)));
  o += box(F, u - 6, v + h + 3, w + 12, 5, 6, T.c(trim));
  if (sill > 0.82) { const p = F(u + w * 0.3, v + h, 5), s = w * 0.2 * p[2]!; o += path(blob(R, p[0], p[1] - s * 0.6, s, s * 0.7, 8), T.c('#6f9350')) + circ(p[0] - s * 0.3, p[1] - s * 0.9, s * 0.22, T.c('#c8395a')) + circ(p[0] + s * 0.4, p[1] - s * 0.7, s * 0.2, T.c('#c8395a')); }
  return o;
}

const acUnit = (F: Face, T: Tone, u: number, v: number, s: number) => {
  const m = F(u + s * 0.36, v + s * 0.3, 10), f = m[2]!;
  return quad(F, u + s * 0.12, v + s * 0.14, s, s * 0.62, '#33214d', 0, op(0.22)) + box(F, u, v, s, s * 0.6, 10, T.c('#eef0ee')) + ell(m[0], m[1], s * 0.19 * f, s * 0.21 * f, T.c('#aeb4b8')) + ell(m[0], m[1], s * 0.07 * f, s * 0.08 * f, T.c('#eef0ee'));
};
const dish = (F: Face, T: Tone, u: number, v: number, s: number) => {
  const p = F(u, v, 14), f = p[2]! * s;
  return line(F(u, v), p, T.c('#8d8896'), 4 * p[2]!) + ell(p[0] + f * 0.1, p[1] + f * 0.06, f * 0.46, f * 0.5, T.c('#a7a2b0')) + ell(p[0], p[1], f * 0.44, f * 0.48, T.c('#f2f0ee')) + line([p[0], p[1]], [p[0] - f * 0.3, p[1] + f * 0.12], T.c('#8d8896'), 3 * p[2]!) + circ(p[0] - f * 0.3, p[1] + f * 0.12, f * 0.07, T.c('#5d5868'));
};

function balcony(F: Face, T: Tone, R: Rng, u: number, v: number, w: number, fh: number, d: Day) {
  const D = fh * 0.34, rail = fh * 0.42, top = v + fh * 0.98 - rail, kind = R.pick(['open', 'open', 'glazed', 'glazed', 'bars']);
  const c = T.c(R.pick([d.trim, d.accent, d.accent, d.second, light(d.accent, 0.35)]));
  // eshik va devordagi soya
  let o = quad(F, u + w * 0.02, v + fh * 0.14, w * 1.06, fh * 0.9, '#33214d', 0, op(T.dusk ? 0.3 : 0.2));
  o += windowAt(F, T, R, u + w * 0.16, v + fh * 0.2, w * 0.66, fh * 0.6, d.trim, true);
  o += poly([F(u, v + fh), F(u + w, v + fh), F(u + w, v + fh, D), F(u, v + fh, D)], shade(T.c(d.wall), 0.4));
  o += poly([F(u, top), F(u, top, D), F(u, v + fh, D), F(u, v + fh)], shade(c, 0.28));
  if (kind === 'glazed') {
    const on = T.dusk && T.L.chance(0.5), gl = on ? T.L.pick(LIT) : light(T.glass, 0.12), gh = top - v - fh * 0.04;
    o += poly([F(u, v + fh * 0.04), F(u, v + fh * 0.04, D), F(u, top, D), F(u, top)], shade(gl, 0.25)) + quad(F, u, v + fh * 0.04, w, gh, gl, D);
    o += poly([F(u + w * 0.1, v + fh * 0.04, D), F(u + w * 0.42, v + fh * 0.04, D), F(u + w * 0.22, top, D), F(u, top, D)], '#ffffff', op(T.dusk ? 0.1 : 0.4));
    o += times(4, (i) => quad(F, u + (w - 5) * (i / 3), v + fh * 0.04, 5, gh, T.c(d.trim), D)) + box(F, u - 2, v - 1, w + 4, fh * 0.05, D + 3, T.c(d.trim));
  }
  if (kind === 'bars') {
    o += times(11, (i) => quad(F, u + (w - 3) * (i / 10), top, 3, rail, T.c('#57506a'), D)) + quad(F, u, top, w, 5, T.c('#57506a'), D) + quad(F, u, v + fh - 5, w, 5, T.c(d.wall), D);
  } else o += quad(F, u, top, w, rail, c, D) + quad(F, u, top + rail * 0.2, w, rail * 0.12, shade(c, 0.16), D) + quad(F, u, top, w, 4, light(c, 0.4), D);
  if (kind !== 'glazed') {
    const what = R.int(0, 3);
    if (what === 0) { // kir yoyilgan arqon
      o += line(F(u, top - fh * 0.26, D), F(u + w, top - fh * 0.26, D), T.c('#7b7488'), 1.6);
      o += times(4, (i) => quad(F, u + w * (0.1 + i * 0.22), top - fh * 0.26, w * 0.14, fh * R.num(0.16, 0.26), T.c(R.pick(['#ffffff', '#c8395a', '#f3b45f', '#87a9c4', '#dfe6c8'])), D));
    } else if (what === 1) o += times(3, (i) => { const p = F(u + w * (0.18 + i * 0.3), top, D), s = w * 0.12 * p[2]!; return path(blob(R, p[0], p[1] - s * 0.5, s, s * 0.8, 8), T.c(d.leaf)) + (i % 2 ? '' : circ(p[0], p[1] - s, s * 0.28, T.c('#e2557a'))); });
    else if (what === 2) o += dish(F, T, u + w * 0.2, top - fh * 0.12, fh * 0.34);
  }
  return o;
}

/** Yon devordagi bezak: chorak doiralardan yig'ilgan naqsh (har bino uchun boshqa). */
function mural(F: Face, T: Tone, R: Rng, u: number, v: number, w: number, cell: number, rows: number, cs: string[]) {
  const cols = Math.floor(w / cell), off = (w - cols * cell) / 2;
  let o = '';
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = u + off + i * cell, y = v + j * cell, [a, b] = R.shuffle(cs) as [string, string];
    o += quad(F, x, y, cell + 0.6, cell + 0.6, T.c(a));
    const q = R.int(0, 3), cx = x + (q % 2) * cell, cy = y + (q > 1 ? 1 : 0) * cell, sx = q % 2 ? -1 : 1, sy = q > 1 ? -1 : 1;
    const arc = (r: number, c: string) => poly([F(cx, cy), ...Array.from({ length: 11 }, (_, k) => F(cx + sx * Math.cos(k * Math.PI / 20) * r, cy + sy * Math.sin(k * Math.PI / 20) * r))], T.c(c));
    o += arc(cell, b) + arc(cell * 0.5, R.pick(cs));
  }
  return o;
}

function farCity(R: Rng, base: number, c: string, dusk: boolean) {
  let o = '', x = -40;
  while (x < 1640) {
    const w = R.num(70, 170), h = R.num(50, 230);
    o += rect(x, base - h, w, h + 6, shade(c, R.num(0, 0.1)));
    if (R.chance(0.4)) o += rect(x + w * 0.3, base - h - 20, w * 0.3, 22, c);
    o += times(dusk ? 7 : 0, () => rect(x + R.num(8, w - 14), base - h + R.num(10, h - 14), 6, 8, '#ffcf8f', op(0.8)));
    x += w + R.num(4, 60);
  }
  return o;
}

function stage(R: Rng, d: Day, dusk: boolean, duskSky: string[], hy: number) {
  const T = toneOf(dusk, 'g', '#8fb2bf');
  let o = skyOf(d, dusk ? duskSky : null, hy + 8);
  const look = R.int(0, 2), sx = R.num(120, 420), sy = R.num(160, 420), cl = dusk ? mix(duskSky[3]!, duskSky[2]!, 0.4) : '#ffffff';
  if (dusk) o += times(22, () => circ(R.num(0, 1600), R.num(0, 330), R.num(1, 2.4), '#fff4dd', op(0.7))) + circ(sx, sy + 60, 34, '#fff3da') ;
  else if (look === 0) o += circ(sx, sy, 250, '#fffdf0', op(0.3)) + circ(sx, sy, 160, '#fffdf0', op(0.45));
  if (look === 1) o += cloudBank(R, R.num(60, 360), hy, R.num(700, 900), cl, dusk ? 0.3 : 0.6) + cloudBank(R, R.num(1150, 1500), hy, R.num(600, 800), cl, dusk ? 0.25 : 0.5);
  o += cloud(R, R.num(-100, 200), R.num(200, 420), R.num(380, 620), cl, dusk ? 0.3 : 0.55) + cloud(R, R.num(900, 1250), R.num(110, 330), R.num(360, 560), cl, dusk ? 0.24 : 0.5);
  if (R.chance(0.6)) o += mountains(R, hy + 4, 250, dusk ? mix(duskSky[1]!, duskSky[2]!, 0.35) : mix(d.far, d.sky[0], 0.4), dusk ? mix(duskSky[3]!, '#ffffff', 0.2) : '#ffffff');
  o += farCity(R, hy + 6, dusk ? mix(duskSky[1]!, '#2b2a56', 0.5) : mix(d.far, d.sky[1], 0.25), dusk);
  return { o: o + rect(0, hy, 1600, 1200 - hy, T.c(d.ground)), T };
}

const lamp = (x: number, y: number, h: number, T: Tone) => line([x, y], [x, y - h], T.c('#4d4660'), 7) + stroke(`M${x} ${y - h}q4 -34 46 -34`, T.c('#4d4660'), 6) + rr(x + 34, y - h - 42, 48, 13, 6, T.c('#4d4660'))
  + (T.dusk ? ell(x + 58, y - h - 24, 110, 110, 'url(#glow)') + rr(x + 40, y - h - 30, 36, 6, 3, '#fff3d0') + ell(x + 58, y + 4, 190, 34, 'url(#glow)', op(0.6)) : '');
/** Hovli: egri yo'lak, skameyka, bolalar maydonchasi. */
function yard(R: Rng, T: Tone, d: Day) {
  const p = T.c('#eadfd0'), wood = T.c('#b5764c'), iron = T.c('#4d4660');
  let o = path('M-20 1200Q420 1030 800 1076T1620 1010L1620 1062Q1180 1070 900 1138T330 1200Z', p) + path('M330 1200Q640 1168 900 1138T1620 1062L1620 1070Q1200 1082 920 1150T420 1200Z', shade(p, 0.16));
  o += times(46, () => { const x = R.num(0, 1600), y = R.num(1010, 1190); return stroke(`M${x} ${y}l-5 -10M${x} ${y}l2 -13M${x} ${y}l7 -9`, T.c(shade(d.ground, 0.16)), 2.6); });
  const toy = R.int(0, 2);
  if (toy === 0) { // sirpanchiq
    const x = R.num(330, 560), y = 1100, a = T.c(d.accent), b = T.c(d.second);
    o += ell(x + 70, y + 4, 230, 16, '#33214d', op(0.2)) + [[-60, 0], [10, 0]].map(([k]) => line([x + k!, y], [x + k!, y - 196], iron, 8)).join('') + times(5, (i) => line([x - 60, y - 26 - i * 24], [x + 10, y - 26 - i * 24], iron, 5)) + poly([[x - 78, y - 196], [x - 25, y - 246], [x + 28, y - 196]], b) + poly([[x - 25, y - 246], [x + 28, y - 196], [x - 4, y - 196]], shade(b, 0.2)) + path(`M${x + 6} ${y - 150}Q${x + 70} ${y - 130} ${x + 130} ${y - 40}Q${x + 150} ${y - 12} ${x + 200} ${y - 10}L${x + 200} ${y}Q${x + 140} ${y} ${x + 112} ${y - 34}Q${x + 60} ${y - 112} ${x + 6} ${y - 124}Z`, a) + stroke(`M${x + 6} ${y - 152}Q${x + 70} ${y - 132} ${x + 130} ${y - 42}Q${x + 150} ${y - 14} ${x + 200} ${y - 12}`, light(a, 0.4), 5);
  } else if (toy === 1) { // arg'imchoq
    const x = R.num(240, 420), y = 1104, c = T.c(d.accent);
    o += ell(x + 140, y + 4, 200, 14, '#33214d', op(0.18)) + stroke(`M${x - 24} ${y}L${x + 10} ${y - 190}L${x + 44} ${y}M${x + 236} ${y}L${x + 270} ${y - 190}L${x + 304} ${y}M${x + 4} ${y - 190}H${x + 276}`, iron, 8) + [[78, -10], [176, 14]].map(([k, s]) => stroke(`M${x + k!} ${y - 188}L${x + k! + s!} ${y - 48}M${x + k! + 34} ${y - 188}L${x + k! + 34 + s!} ${y - 48}`, T.c('#8d8896'), 3) + rr(x + k! + s! - 6, y - 50, 46, 10, 4, c)).join('');
  } else { // skameyka
    const x = R.num(280, 520), y = 1112;
    o += ell(x + 110, y + 2, 150, 12, '#33214d', op(0.22)) + [20, 190].map((k) => stroke(`M${x + k} ${y}v-46h-12M${x + k} ${y - 46}l8 -56`, iron, 8)).join('') + [0, 1].map((i) => rr(x, y - 58 + i * 11, 212, 9, 3, i ? shade(wood, 0.2) : wood)).join('') + [0, 1, 2].map((i) => rr(x + 4, y - 112 + i * 16, 212, 11, 3, shade(wood, i * 0.08))).join('');
  }
  return o + lamp(R.num(1180, 1360), 1092, 330, T);
}
function streetFront(R: Rng, T: Tone, d: Day, dusk: boolean) {
  // old plan: piyodalar yo'li, o't-o'lan, bitta mashina
  const road = T.c('#a7a3b3');
  let o = poly([[0, 1070], [1600, 1046], [1600, 1200], [0, 1200]], road) + poly([[0, 1050], [1600, 1026], [1600, 1048], [0, 1072]], T.c('#e9e2da')) + poly([[0, 1070], [1600, 1046], [1600, 1056], [0, 1081]], T.c('#b9b0bb'));
  o += times(6, (i) => poly([[i * 300 + 20, 1144 - i * 1.4], [i * 300 + 170, 1142 - i * 1.4], [i * 300 + 172, 1150 - i * 1.4], [i * 300 + 20, 1152 - i * 1.4]], T.c('#e9e2da'), op(0.8)));
  return (dusk ? lamp(R.num(640, 760), 1050, 320, T) : '') + o + car(R.num(240, 1280), 1140, 400, T.c(R.pick([d.accent, d.second, '#f4efe8', '#c9c3cf'])), T.c('#8fb0bd'), dusk);
}

/** z marta yaqinlashtiradi; focus — gorizontal markaz, ground — o'z joyida qoladigan yer chizig'i. Chetda bo'sh joy qolmaydi. */
const frame = (o: string, z: number, focus: number, ground: number) => move(Math.min(0, Math.max(1600 - 1600 * z, 800 - focus * z)), ground - ground * z, z, o);

export function panel(seed: number, dusk: boolean) {
  const R = rng(`panel${seed}`), d = dayOf(seed, dusk), hy = 850;
  const st = stage(R, d, dusk, DUSKS[seed % DUSKS.length]!, hy), flip = seed % 4 === 2 || seed % 4 === 3, A = toneOf(dusk, `p${seed}`, '#8bb0bf', flip ? 0.1 : 0), B = toneOf(dusk, `q${seed}`, '#8bb0bf', flip ? 0 : 0.2);
  const floors = PANEL_FLOORS[seed % PANEL_FLOORS.length]!, fh = 705 / (floors + 0.9), G = 158, Ytop = G - fh * (floors + 0.45);
  // flip: uzun fasad o'ngga ketadi, bezakli yon devor yorug'da qoladi
  const ang = R.num(0.42, 0.56), cam = camera(flip ? R.num(400, 480) : R.num(1090, 1230), hy, flip ? Math.PI / 2 - ang : ang), F = flip ? faceB(cam) : faceA(cam), E = flip ? faceA(cam) : faceB(cam);
  const bay = fh * 1.18, bays = Math.ceil(1700 / bay), W = bays * bay, side = fh * 3.6 + 60;
  let o = st.o;
  if (!flip) o += poly([E(0, G), E(side, G), E(side + 330, G, 520), E(60, G, 560)], '#33214d', op(0.2));
  o += poly([F(W, G, 150), F(-600, G, 150), F(-600, G, 92), F(W, G, 92)], st.T.c('#e7dccd')); // bino bo'ylab yo'lak
  o += quad(F, 0, Ytop, W, G - Ytop, A.c(d.wall)) + quad(E, 0, Ytop, side, G - Ytop, B.c(d.wall));
  // panel choklari
  for (let i = 0; i <= floors; i++) o += quad(F, 0, G - fh * (i + 0.45), W, 3, shade(A.c(d.wall), 0.18)) + quad(E, 0, G - fh * (i + 0.45), side, 3, shade(B.c(d.wall), 0.18));
  for (let i = 1; i < bays; i++) o += quad(F, i * bay, Ytop, 2.4, G - Ytop, shade(A.c(d.wall), 0.14));
  o += quad(F, 0, G - fh * 0.45, W, fh * 0.45, A.c(shade(d.wall, 0.3))) + quad(E, 0, G - fh * 0.45, side, fh * 0.45, B.c(shade(d.wall, 0.3)));
  // yon devor
  const cols = [d.accent, light(d.accent, 0.45), d.second, d.trim], cell = side / (floors > 6 ? 4 : 3) * 0.86;
  if (seed % 3 !== 2) o += mural(E, B, R, side * 0.07, Ytop + fh * 0.35, side * 0.86, cell, Math.floor((G - Ytop - fh * 1.1) / cell), cols);
  else for (let i = 0; i < floors; i++) o += windowAt(E, B, R, side * 0.2, G - fh * (i + 1.2), bay * 0.5, fh * 0.52, d.trim) + windowAt(E, B, R, side * 0.62, G - fh * (i + 1.2), bay * 0.5, fh * 0.52, d.trim) + (R.chance(0.35) ? acUnit(E, B, side * 0.46, G - fh * (i + 1.0), fh * 0.34) : '');
  // asosiy fasad: uzoqdan yaqinga
  const kinds = Array.from({ length: bays }, (_, i) => ['win', 'balc', 'win', 'stair', 'win', 'balc'][(i + seed) % 6]!);
  for (let i = bays - 1; i >= 0; i--) for (let f = 0; f < floors; f++) {
    const u = i * bay, v = G - fh * (f + 1.45), k = kinds[i]!;
    if (k === 'balc' && (f > 0 || seed % 2)) o += balcony(F, A, R, u + bay * 0.04, v, bay * 0.92, fh, d);
    else if (k === 'stair') {
      o += quad(F, u + bay * 0.18, v, bay * 0.64, fh, A.c(light(d.accent, 0.1)));
      if (f > 0) o += windowAt(F, A, R, u + bay * 0.3, v + fh * 0.3, bay * 0.4, fh * 0.42, d.trim, true);
      else {
        o += quad(F, u + bay * 0.26, v + fh * 0.5, bay * 0.48, fh * 0.95, A.c('#6b4a4f')) + quad(F, u + bay * 0.31, v + fh * 0.58, bay * 0.17, fh * 0.4, dusk ? '#ffd28c' : A.glass) + quad(F, u + bay * 0.52, v + fh * 0.58, bay * 0.17, fh * 0.4, dusk ? '#ffbd70' : light(A.glass, 0.2));
        o += box(F, u + bay * 0.1, v + fh * 0.3, bay * 0.8, fh * 0.1, fh * 0.5, A.c(d.trim));
      }
    } else {
      o += windowAt(F, A, R, u + bay * 0.2, v + fh * 0.24, bay * 0.6, fh * 0.54, d.trim);
      if (R.chance(0.3)) o += acUnit(F, A, u + bay * 0.02, v + fh * 0.62, fh * 0.34);
      else if (R.chance(0.12)) o += dish(F, A, u + bay * 0.92, v + fh * 0.5, fh * 0.34);
    }
  }
  // yorug'lik tepadan pastga so'nadi
  o += quad(F, 0, Ytop, W, G - Ytop, 'url(#lit)', 0, `${op(dusk ? 0.1 : 0.16)} style="mix-blend-mode:multiply"`);
  // tom
  o += box(F, -8, Ytop - fh * 0.12, W, fh * 0.14, 10, A.c(d.trim)) + poly([E(-8, Ytop - fh * 0.12, 10), E(side, Ytop - fh * 0.12, 10), E(side, Ytop + fh * 0.02, 10), E(-8, Ytop + fh * 0.02, 10)], B.c(d.trim));
  o += times(3, (i) => { const p = F(bay * (1.4 + i * 2.7), Ytop - fh * 0.1, -60), s = fh * 0.8 * p[2]!; return stroke(`M${p[0]} ${p[1]}v${-s}M${p[0] - s * 0.25} ${p[1] - s * 0.9}h${s * 0.5}M${p[0] - s * 0.17} ${p[1] - s * 0.72}h${s * 0.34}`, A.c('#6a6277'), 3.4 * p[2]!); });
  // daraxtlar va butalar
  o += times(5, (i) => { const p = F(bay * (bays - 1.2 - i * (bays / 5.2)), G, 60); return bush(R, p[0], p[1] + 8, 150 * p[2]!, st.T.c(d.leaf)); });
  const spots: [number, number][] = [[W * 0.78, 230], [W * 0.47, 250], ...(seed % 2 ? [[W * 0.2, 215] as [number, number]] : [])];
  for (const [u, out] of spots) { const p = F(u, G, out); o += tree(R, p[0] + R.num(-40, 40), p[1], R.num(300, 420) * p[2]!, st.T.c(R.pick([d.leaf, light(d.leaf, 0.12), mix(d.leaf, d.accent, 0.25)])), R.pick(['round', 'poplar', 'round'])); }
  o += tree(R, flip ? 90 : 1520, 1040, R.num(430, 560), st.T.c(d.leaf), 'round');
  // kadr: kichik kartada ham qavatlar o'qilsin; old plan kattalashtirilmaydi
  o = frame(o, [1.12, 1.3, 1.16, 1.26][seed % 4]!, flip ? 700 : 900, 1010) + (seed % 2 ? streetFront(R, st.T, d, dusk) : yard(R, st.T, d));
  return svg(seed % 4 === 0 ? o + branch(R, true, st.T.c(d.leaf)) : o);
}

export function tower(seed: number, dusk: boolean) {
  const R = rng(`tower${seed}`), d = dayOf(seed * 5 + 3, dusk), hy = 910;
  const st = stage(R, d, dusk, DUSKS[(seed + 1) % DUSKS.length]!, hy);
  const A = toneOf(dusk, `t${seed}`, '#86afc2'), B = toneOf(dusk, `u${seed}`, '#86afc2', 0.22), G = 96;
  const floors = TOWER_FLOORS[seed % TOWER_FLOORS.length]!, fh = 800 / (floors + 2), xc = R.num(720, 900);
  const cam = camera(xc, hy, R.num(0.6, 0.86), 1 / 1900);
  let o = st.o;
  // orqadagi qo'shni minoralar
  for (const [a, b, n, w] of [[620, 260, floors * 0.62, 260], [-420, 760, floors * 0.8, 240]] as const) {
    const top = G - fh * n, Fa = faceA(cam, a, b), Fb = faceB(cam, a, b), c1 = mix(d.far, d.sky[1], 0.35);
    const far = dusk ? mix(DUSKS[(seed + 1) % DUSKS.length]![1]!, '#2b2a56', 0.35) : c1;
    o += quad(Fa, 0, top, w, G - top, far) + quad(Fb, 0, top, w, G - top, shade(far, 0.14));
    for (let f = 0; f < n - 1; f++) o += quad(Fa, w * 0.08, top + fh * (f + 0.4), w * 0.84, fh * 0.36, dusk ? (A.L.chance(0.5) ? '#e9b27d' : shade(far, 0.2)) : shade(far, 0.12), 0, op(dusk ? 0.7 : 0.8)) + quad(Fb, w * 0.08, top + fh * (f + 0.4), w * 0.84, fh * 0.36, shade(far, 0.24), 0, op(0.8));
  }
  // ikki hajm: baland (orqada) va pastroq (oldinda)
  const bay = fh * 2, na = 6, nb = 5, WA = bay * na, WB = bay * nb, base = fh * 1.7, low = Math.round(floors * 0.55), na2 = 4;
  o += poly([cam(0, 0, G), cam(0, WB, G), cam(-700, WB + 420, G), cam(-760, 80, G)], '#33214d', op(0.2));
  const style = seed % 3;
  const volume = (a0: number, b0: number, wa: number, wb: number, n: number, wall: string, band: string) => {
    const top = G - base - fh * n, Fa = faceA(cam, a0, b0), Fb = faceB(cam, a0, b0);
    let s = quad(Fa, 0, top, wa * bay, G - top, A.c(wall)) + quad(Fb, 0, top, wb * bay, G - top, B.c(wall));
    for (const [F, T, w] of [[Fb, B, wb], [Fa, A, wa]] as const) for (let i = w - 1; i >= 0; i--) for (let f = 0; f < n; f++) {
      const u = i * bay, v = top + fh * f, loggia = style === 0 ? (i + f) % 3 === 0 : style === 1 ? i % 2 === 0 : (f >> 1) % 2 === i % 2;
      if (loggia) {
        const on = dusk && T.L.chance(0.55);
        s += quad(F, u + 5, v + 4, bay - 10, fh - 4, on ? T.L.pick(LIT) : shade(T.glass, 0.18)) + quad(F, u + bay * 0.3, v + fh * 0.2, bay * 0.34, fh * 0.8, on ? '#fff0cd' : light(T.glass, 0.16));
        s += poly([F(u + 5, v + 4), F(u + bay * 0.2, v + fh * 0.24), F(u + bay * 0.2, v + fh), F(u + 5, v + fh)], shade(T.c(wall), 0.25), op(0.8));
        s += box(F, u, v + fh * 0.96, bay, fh * 0.09, fh * 0.22, T.c(d.trim)) + quad(F, u, v + fh * 0.6, bay, fh * 0.38, T.c(light(T.glass, 0.5)), fh * 0.22, op(0.42)) + quad(F, u, v + fh * 0.58, bay, fh * 0.05, T.c(d.trim), fh * 0.22);
        
      } else {
        s += windowAt(F, T, R, u + bay * 0.14, v + fh * 0.16, bay * 0.5, fh * 0.64, d.trim, true);
        s += quad(F, u + bay * 0.72, v, bay * 0.2, fh + 0.6, T.c(band));
      }
    }
    for (let f = 0; f <= n; f += style === 2 ? 2 : 4) s += quad(Fa, 0, top + fh * f - 2, wa * bay, 5, A.c(d.trim), 2) + quad(Fb, 0, top + fh * f - 2, wb * bay, 5, B.c(d.trim), 2);
    s += box(Fa, -4, top - fh * 0.5, wa * bay + 4, fh * 0.55, 5, A.c(d.trim)) + quad(Fb, -5, top - fh * 0.5, wb * bay + 5, fh * 0.55, B.c(d.trim), 5);
    return s;
  };
  const roofY = G - base - fh * floors, roof = cam(bay * 2.2, bay * 2, roofY - fh * 0.5);
  o += rect(roof[0] - 60, roof[1] - fh * 1.3, 120, fh * 1.5, A.c(shade(d.wall, 0.16))) + line([roof[0] + 40, roof[1] - fh * 1.3], [roof[0] + 40, roof[1] - fh * 3.2], A.c('#6a6277'), 4) + (dusk ? circ(roof[0] + 40, roof[1] - fh * 3.2, 6, '#ff6b55') : '');
  if (seed % 2) o += volume(WA, bay * 0.6, na2, nb, low, light(d.accent, 0.3), d.trim);
  o += volume(0, 0, na, nb, floors, d.wall, d.accent) + quad(faceA(cam), 0, roofY, WA, G - roofY, 'url(#lit)', 0, `${op(dusk ? 0.1 : 0.16)} style="mix-blend-mode:multiply"`);
  // birinchi qavat: do'konlar va soyabon
  const P = fh * 0.9, Fa = faceA(cam, -P, -P), Fb = faceB(cam, -P, -P), LA = WA + P * 2 + (seed % 2 ? na2 * bay : 0), LB = WB + P * 2, y0 = G - base;
  o += quad(Fa, 0, y0, LA, base, A.c(shade(d.accent, 0.1))) + quad(Fb, 0, y0, LB, base, B.c(shade(d.accent, 0.1)));
  for (const [F, T, L] of [[Fa, A, LA], [Fb, B, LB]] as const) {
    const cells = Math.round(L / (fh * 1.9)), cw = L / cells;
    o += times(cells, (i) => quad(F, i * cw + 6, y0 + base * 0.26, cw - 12, base * 0.68, dusk ? LIT[(i + seed) % 5]! : light(T.glass, 0.1)) + poly([F(i * cw + cw * 0.55, y0 + base * 0.26), F(i * cw + cw * 0.85, y0 + base * 0.26), F(i * cw + cw * 0.45, y0 + base * 0.94), F(i * cw + cw * 0.15, y0 + base * 0.94)], '#ffffff', op(dusk ? 0.18 : 0.35)));
  }
  o += box(Fa, -14, y0 - 8, LA + 14, 14, 16, A.c(d.trim)) + quad(Fb, -16, y0 - 8, LB + 16, 14, B.c(d.trim), 16);
  // maydoncha va ko'chatlar
  o += poly([[0, 1030], [1600, 1010], [1600, 1060], [0, 1080]], st.T.c('#ece4da'));
  for (const [x, y, s] of [[150, 1030, 330], [350, 1042, 250], [1190, 1030, 260], [1390, 1032, 360], [1540, 1036, 280]] as const) o += tree(R, x + R.num(-30, 30), y, s * R.num(0.9, 1.15), st.T.c(R.pick([d.leaf, light(d.leaf, 0.15)])), R.pick(['round', 'young', 'poplar']));
  o += times(7, (i) => bush(R, 90 + i * 240 + R.num(-40, 40), 1062, R.num(100, 170), st.T.c(mix(d.leaf, d.ground, 0.2))));
  o = frame(o, [1.06, 1.16, 1.12][seed % 3]!, xc, 1012) + (seed % 3 === 1 ? yard(R, st.T, d) : streetFront(R, st.T, d, dusk));
  return svg(seed % 3 === 2 ? o + branch(R, false, st.T.c(d.leaf)) : o);
}

export function shop(seed: number, dusk: boolean) {
  const R = rng(`shop${seed}`), d = dayOf(seed * 5 + 1, dusk), T = toneOf(dusk, `s${seed}`, '#8bb0bf'), sky = DUSKS[(seed + 2) % DUSKS.length]!;
  const x0 = 170, W = 1180, ground = 985, storeys = seed % 2 ? 2 : 1, gh = storeys === 2 ? 400 : 440, uh = 300, top = ground - gh - (storeys - 1) * uh;
  const Fl = (u: number, v: number, out = 0): Pt => [x0 + u + out * 0.35, v + out * 0.35, 1];
  let o = stage(R, d, dusk, sky, 800).o;
  // yonma-yon binolar
  o += rect(-40, top + 110, 216, ground - top - 110, T.c(mix(d.far, d.wall, 0.4))) + times(2, (i) => windowAt(Fl, T, R, -150, top + 170 + i * 240, 90, 130, d.trim));
  o += rect(x0 + W - 4, top + 60, 290, ground - top - 60, T.c(shade(mix(d.far, d.second, 0.25), 0.12))) + times(2, (i) => windowAt(Fl, T, R, W + 60, top + 130 + i * 240, 110, 140, d.trim));
  o += poly([[x0 + W, top], [x0 + W + 70, top + 70], [x0 + W + 70, ground], [x0 + W, ground]], '#33214d', op(0.22));
  o += rect(x0, top, W, ground - top, T.c(d.wall)) + rect(x0, top - 14, W, 30, T.c(d.trim)) + rect(x0, top + 16, W, 12, shade(T.c(d.wall), 0.22)) + rect(x0, ground - 44, W, 44, T.c(shade(d.wall, 0.36)));
  if (storeys === 2) {
    const n = 5, w = W / n;
    for (let i = 0; i < n; i++) {
      o += windowAt(Fl, T, R, i * w + w * 0.2, top + 74, w * 0.6, 158, d.trim, true);
      if (R.chance(0.5)) o += acUnit(Fl, T, i * w - 34, top + 190, 64);
    }
    o += rect(x0, ground - gh - 10, W, 12, T.c(d.trim)) + rect(x0, ground - gh + 2, W, 8, shade(T.c(d.wall), 0.2));
  }
  // peshtaxta: belgi (matnsiz), soyabon, vitrinalar
  const sy = ground - gh + 26, glassTop = sy + 120, gBot = ground - 52, door = seed % 3;
  o += rr(x0 + 40, sy, W - 80, 66, 8, T.c(d.accent)) + rr(x0 + 40, sy + 54, W - 80, 12, 6, shade(T.c(d.accent), 0.25));
  const cx = x0 + W / 2, sg = dusk ? '#fff0cd' : d.trim;
  o += [-1, 1].map((s) => rr(cx + s * 170 - 110, sy + 28, 220, 9, 4, sg, op(0.85))).join('') + path(`M${cx - 26} ${sy + 50}v-24q0 -18 26 -18q26 0 26 18v24Z`, sg) + rect(cx - 3, sy + 10, 6, 40, T.c(d.accent)) + rect(cx - 24, sy + 30, 48, 5, T.c(d.accent));
  const bays = 3, bw = (W - 80) / bays;
  for (let i = 0; i < bays; i++) {
    const x = x0 + 40 + i * bw + 12, w = bw - 24, gl = dusk ? ['#ffd793', '#ffc97f', '#ffe0a6'][i]! : mix(T.glass, '#e9f1ec', 0.3);
    o += rect(x - 8, glassTop - 8, w + 16, gBot - glassTop + 16, T.c(d.trim)) + rect(x, glassTop, w, gBot - glassTop, gl);
    const inside = dusk ? (c: string) => mix(c, '#c96f35', 0.34) : (c: string) => mix(c, gl, 0.28);
    if (i === door) {
      o += rect(x, glassTop, w, gBot - glassTop, inside('#f6ead8')) + rect(x + w * 0.22, glassTop + 10, w * 0.56, gBot - glassTop + 34, T.c(shade(d.accent, 0.3))) + rect(x + w * 0.27, glassTop + 24, w * 0.2, gBot - glassTop - 8, gl) + rect(x + w * 0.53, glassTop + 24, w * 0.2, gBot - glassTop - 8, light(gl, 0.25));
      o += rr(x + w * 0.485, glassTop + 110, 6, 70, 3, T.c(d.trim)) + rr(x + w * 0.515 - 2, glassTop + 110, 6, 70, 3, T.c(d.trim)) + rect(x + w * 0.16, ground - 18, w * 0.68, 18, T.c('#d9d0cf')) + rect(x + w * 0.1, ground - 4, w * 0.8, 12, T.c('#c8bec2'));
    } else {
      o += rect(x, gBot - 60, w, 60, inside('#b48a68')) + rect(x, gBot - 60, w, 10, inside('#d9b48c'));
      if ((seed + i) % 2) { // nonvoy / gul do'koni tokchasi
        o += times(2, (r) => rect(x + 20, glassTop + 78 + r * 84, w - 40, 9, inside('#b48a68')));
        o += times(2, (r) => times(5, (k) => { const px = x + 46 + k * (w - 80) / 4.6, py = glassTop + 78 + r * 84, c = inside(R.pick([d.accent, d.second, '#f0b45c', '#b23152', '#7f9d52'])); return R.chance(0.5) ? path(`M${px - 18} ${py}q-6 -44 6 -50h24q12 6 6 50Z`, c) : ell(px, py - 18, 26, 18, c) + ell(px - 6, py - 23, 12, 6, light(c, 0.4)); }));
        o += times(4, (k) => ell(x + 50 + k * (w - 90) / 3.2, gBot - 72, 30, 14, inside(R.pick(['#e2a35a', '#d98a4b'])))) ;
      } else { // ustaxona / ofis: stol, chiroq, o'simlik
        o += line([x + w * 0.5, glassTop], [x + w * 0.5, glassTop + 46], inside('#5a4a55'), 4) + path(`M${x + w * 0.5 - 34} ${glassTop + 74}q4 -30 34 -30q30 0 34 30Z`, inside(d.accent)) + ell(x + w * 0.5, glassTop + 75, 26, 6, '#fff4d6');
        o += rect(x + w * 0.2, gBot - 112, w * 0.46, 12, inside('#8a5d48')) + rect(x + w * 0.23, gBot - 102, 8, 50, inside('#6a4a42')) + rect(x + w * 0.61, gBot - 102, 8, 50, inside('#6a4a42')) + rr(x + w * 0.3, gBot - 158, 70, 44, 4, inside('#4b4658')) + path(blob(R, x + w * 0.84, gBot - 128, 34, 56, 9, 0.2), inside(d.leaf)) + rr(x + w * 0.84 - 20, gBot - 84, 40, 30, 5, inside('#e7ddd2'));
      }
    }
    o += poly([[x + w * 0.62, glassTop], [x + w * 0.9, glassTop], [x + w * 0.46, gBot], [x + w * 0.18, gBot]], '#ffffff', op(dusk ? 0.12 : 0.26));
    // yo'l-yo'l soyabon
    const aw = bw - 4, n = 9, sw = aw / n, ax = x0 + 42 + i * bw, ay = sy + 78;
    o += poly([[ax + 10, glassTop + 20], [ax + aw + 14, glassTop + 20], [ax + aw + 14, glassTop + 62], [ax + 10, glassTop + 62]], '#33214d', op(0.2));
    o += times(n, (k) => { const c = T.c(k % 2 ? d.trim : d.accent), u = ax + k * sw; return poly([[u + 8, ay], [u + sw + 8, ay], [u + sw, ay + 62], [u, ay + 62]], c) + path(`M${u} ${ay + 62}h${sw}v12a${sw / 2} 13 0 0 1 ${-sw} 0Z`, shade(c, 0.14)); });
  }
  // yo'lak
  o += rect(0, ground, 1600, 92, T.c('#e6ddd6')) + times(17, (i) => line([i * 104 - 30, ground], [i * 104 - 80, ground + 92], T.c('#cfc4c4'), 2.5)) + rect(0, ground + 40, 1600, 2.5, T.c('#cfc4c4'));
  if (dusk) o += times(3, (i) => poly([[x0 + 60 + i * bw, ground], [x0 + 20 + (i + 1) * bw, ground], [x0 + 60 + (i + 1) * bw, ground + 92], [x0 - 10 + i * bw, ground + 92]], '#ffcf8f', op(0.4)));
  o += rect(0, ground + 92, 1600, 14, T.c('#b4abb6')) + rect(0, ground + 106, 1600, 120, T.c('#9d99aa'));
  // gultuvaklar, skameyka, daraxt, velosiped
  o += times(2, (i) => { const x = x0 + (i ? W - 70 : 60); return ell(x + 24, ground + 34, 56, 9, '#33214d', op(0.2)) + path(blob(R, x, ground - 66, 46, 50, 10, 0.16), T.c(d.leaf)) + path(blob(R, x - 12, ground - 80, 24, 24, 9, 0.16), T.c(light(d.leaf, 0.25))) + times(5, (k) => circ(x - 30 + k * 15, ground - 84 + (k % 2) * 30, 6, T.c('#e2557a'))) + path(`M${x - 36} ${ground - 34}h72l-9 66h-54Z`, T.c(d.second)) + path(`M${x + 8} ${ground - 34}h28l-9 66h-19Z`, shade(T.c(d.second), 0.22)); });
  o += tree(R, 1530, ground + 70, 600, T.c(d.leaf), 'round');
  const bx = 600 + (seed % 3) * 110, by = ground + 64, bc = T.c(seed % 2 ? d.second : d.accent);
  o += ell(bx + 30, by + 32, 120, 8, '#33214d', op(0.2)) + [-62, 62].map((k) => `<circle cx="${bx + k}" cy="${by}" r="32" fill="none" stroke="${T.c('#3c3448')}" stroke-width="5"/>`).join('') + stroke(`M${bx - 62} ${by}L${bx - 34} ${by - 50}L${bx + 36} ${by - 50}L${bx} ${by}ZM${bx - 34} ${by - 50}L${bx} ${by}M${bx + 62} ${by}L${bx + 32} ${by - 64}L${bx + 54} ${by - 70}M${bx - 46} ${by - 62}h26`, bc, 6);
  o += car(350, 1190, 390, T.c(R.pick([d.second, '#f4efe8', d.accent])), T.c('#8fb0bd'), dusk);
  return svg(o);
}

export function hovli(seed: number, dusk: boolean) {
  const R = rng(`hovli${seed}`), d = dayOf(seed * 5, dusk), T = toneOf(dusk, `h${seed}`, '#8bb0bf'), hy = 600;
  const wall = R.pick(['#f3e0c2', '#f7ebd6', '#ecd9c6', '#eae4d4']), blue = R.pick(['#3f7d95', '#5a8f6b', '#8a4a3a', '#6b6aa5']), wood = R.pick(['#8a5a3c', '#a06c45', '#6f4a3a']), brick = R.pick(['#d8a585', '#d9b79a', '#cdb3a6']);
  const P = (x: number, y: number, z: number): Pt => { const f = 1 / (1 + z * 0.16); return [800 + x * 232 * f, hy + (1.75 - y) * 232 * f, f * 232]; };
  const back = 5.2, f = P(0, 0, back)[2]!, gy = P(0, 0, back)[1];
  let o = stage(R, d, dusk, DUSKS[seed % DUSKS.length]!, gy).o;
  o += tree(R, P(-3.9, 0, 6.5)[0], gy, 520, T.c(light(d.leaf, 0.06)), 'poplar') + tree(R, P(4.9, 0, 6.8)[0], gy, 470, T.c(d.leaf), 'round') + tree(R, P(3.4, 0, 8)[0], gy, 420, T.c(mix(d.leaf, d.far, 0.25)), 'poplar');
  // hovli sathi: g'isht yotqizilgan
  o += poly([P(-9, 0, back), P(9, 0, back), P(9, 0, -2.6), P(-9, 0, -2.6)], T.c(brick));
  for (let z = -2.6; z < back; z += 0.42) o += line(P(-9, 0, z), P(9, 0, z), shade(T.c(brick), 0.16), 1.8);
  for (let x = -9; x <= 9; x += 0.5) o += line(P(x, 0, -2.6), P(x, 0, back), shade(T.c(brick), 0.12), 1.4);
  o += times(26, () => { const x = Math.round(R.num(-7, 7) * 2) / 2, z = -2.6 + 0.42 * R.int(0, 17); return poly([P(x, 0, z), P(x + 0.5, 0, z), P(x + 0.5, 0, z + 0.42), P(x, 0, z + 0.42)], R.chance(0.5) ? light(T.c(brick), 0.12) : shade(T.c(brick), 0.07)); });
  // uy: chapda xonalar, o'ngda ayvon
  const X = (x: number) => P(x, 0, back)[0], Y = (y: number) => P(0, y, back)[1], L = -4.75, M = -0.6, E = 4.1, top = 3.15;
  const Fl = (u: number, v: number, out = 0): Pt => [X(L) + u + out * 0.3, v + out * 0.3, 1];
  o += rect(X(L), Y(top), X(E) - X(L), gy - Y(top), T.c(wall));
  const lit = dusk ? '#ffd28c' : null;
  // ayvon ichi (soyada)
  o += rect(X(M), Y(top), X(E) - X(M), gy - Y(top), dusk ? mix('#e0a070', '#5a4468', 0.45) : shade(wall, 0.3)) + rect(X(M), Y(0.42), X(E) - X(M), gy - Y(0.42), T.c(shade(wall, 0.18))) + rect(X(M) - 6, Y(0.5), X(E) - X(M) + 12, f * 0.1, T.c(light(wall, 0.4)));
  const dw = (x: number, w: number, h0: number, h1: number) => rect(X(x) - 8, Y(h1) - 8, w * f + 16, (h1 - h0) * f + 8, shade(T.c(wood), 0.2)) + rect(X(x), Y(h1), w * f, (h1 - h0) * f, lit ?? shade(T.glass, 0.1));
  o += dw(0.35, 1.05, 1.1, 2.45) + rect(X(0.35) + 0.5 * f, Y(2.45), 6, 1.35 * f, T.c(wood)) + dw(3.0, 0.8, 1.1, 2.45) + rect(X(3.38), Y(2.45), 6, 1.35 * f, T.c(wood));
  o += rect(X(1.75) - 8, Y(2.6), 0.9 * f + 16, 2.1 * f, shade(T.c(blue), 0.3)) + rect(X(1.75), Y(2.52), 0.43 * f, 2.02 * f, T.c(blue)) + rect(X(2.22), Y(2.52), 0.43 * f, 2.02 * f, shade(T.c(blue), 0.08)) + [1.82, 2.29].map((x) => times(3, (i) => rect(X(x), Y(2.4 - i * 0.64), 0.29 * f, 0.5 * f, shade(T.c(blue), 0.2)) + rect(X(x) + 5, Y(2.4 - i * 0.64) + 5, 0.29 * f - 10, 0.5 * f - 10, light(T.c(blue), 0.12)))).join('');
  // chap qism: naqshli romli derazalar
  const lamps: Tone = { ...T, L: Object.assign(rng(`hl${seed}`), { chance: () => true }) }; // kechqurun uyda hamma bor
  for (const x of [-3.75, -2.2]) {
    o += rect(X(x) - 14, Y(2.62), 1.2 * f + 28, 1.64 * f, T.c(light(wall, 0.5))) + windowAt(Fl, lamps, R, X(x) - X(L), Y(2.5), 1.2 * f, 1.35 * f, blue, true);
    o += path(`M${X(x) - 14} ${Y(2.62)}q${(0.6 * f + 14)} ${-0.34 * f} ${1.2 * f + 28} 0Z`, T.c(blue)) + circ(X(x) + 0.6 * f, Y(2.68), 9, T.c(light(wall, 0.5)));
  }
  o += acUnit(Fl, T, X(-2.52) - X(L) - 18, Y(2.85), 46) + rect(X(L), Y(0.42), X(M) - X(L), 0.42 * f, T.c(shade(wall, 0.24)));
  // tom
  o += poly([[X(L) - 44, Y(top) + 6], [X(E) + 44, Y(top) + 6], [X(E) - 30, Y(top + 0.95)], [X(L) + 60, Y(top + 0.95)]], T.c(d.accent)) + times(34, (i) => { const t = i / 33, a = X(L) - 44 + t * (X(E) - X(L) + 88), b = X(L) + 60 + t * (X(E) - X(L) - 90); return line([a, Y(top) + 6], [b, Y(top + 0.95)], shade(T.c(d.accent), 0.2), 2.4); });
  o += rect(X(L) - 46, Y(top) + 2, X(E) - X(L) + 92, 16, T.c(wood)) + rect(X(L), Y(top) + 18, X(E) - X(L), 20, '#33214d', op(0.24)) + dishOn(X(3.3), Y(top + 0.95) + 10, 46, T);
  // ustunlar: pastda ko'zacha, tepada qoshlar
  for (const x of [-0.5, 1.03, 2.56, 4.0]) {
    const cx = X(x), y0 = Y(top) + 18, y1 = Y(0.5), h = y1 - y0, w = 11, c = T.c(wood);
    o += path(`M${cx - w * 0.7} ${y0 + h * 0.16}L${cx + w * 0.7} ${y0 + h * 0.16}L${cx + w} ${y1 - h * 0.2}Q${cx + w * 2.3} ${y1 - h * 0.12} ${cx + w * 1.1} ${y1 - h * 0.05}L${cx + w * 1.6} ${y1}L${cx - w * 1.6} ${y1}L${cx - w * 1.1} ${y1 - h * 0.05}Q${cx - w * 2.3} ${y1 - h * 0.12} ${cx - w} ${y1 - h * 0.2}Z`, c);
    o += path(`M${cx + 1} ${y0 + h * 0.16}L${cx + w * 0.7} ${y0 + h * 0.16}L${cx + w} ${y1 - h * 0.2}Q${cx + w * 2.3} ${y1 - h * 0.12} ${cx + w * 1.1} ${y1 - h * 0.05}L${cx + w * 1.6} ${y1}L${cx + 1} ${y1}Z`, shade(c, 0.22)) + path(`M${cx - w * 3.6} ${y0}h${w * 7.2}q${-w * 2.6} ${h * 0.03} ${-w * 2.9} ${h * 0.16}h${-w * 1.4}q${-w * 0.3} ${-h * 0.13} ${-w * 2.9} ${-h * 0.16}Z`, c);
  }
  // devorlar (perspektivada)
  const h = 2.25;
  o += poly([P(-4.6, 0, back), P(-4.6, h, back), P(-4.6, h, -2.6), P(-4.6, 0, -2.6)], T.c(shade(wall, 0.26))) + poly([P(4.6, 0, back), P(4.6, h, back), P(4.6, h, -2.6), P(4.6, 0, -2.6)], T.c(light(wall, 0.12)));
  o += poly([P(-4.6, h, back), P(-4.6, h + 0.12, back), P(-4.6, h + 0.12, -2.6), P(-4.6, h, -2.6)], T.c(d.accent)) + poly([P(4.6, h, back), P(4.6, h + 0.12, back), P(4.6, h + 0.12, -2.6), P(4.6, h, -2.6)], T.c(d.accent));
  o += poly([P(-4.6, 0, back), P(-3.1, 0, back), P(-2.6, 0, -2.6), P(-4.6, 0, -2.6)], '#33214d', op(0.18));
  // gulzor o'ng devor bo'ylab
  o += times(9, (i) => { const p = P(4.1, 0, back - 0.4 - i * 0.62), s = p[2]! * R.num(0.5, 0.8); return bush(R, p[0], p[1], s * 1.4, T.c(R.pick([d.leaf, light(d.leaf, 0.1)]))) + times(5, () => circ(p[0] + R.num(-0.5, 0.5) * s, p[1] - R.num(0.2, 0.6) * s, s * 0.06, T.c(R.pick(['#c8395a', '#f2a65a', '#fff2dc'])))); });
  const fr = P(3.0, 0, 2.6); o += tree(R, fr[0], fr[1], fr[2]! * 2.5, T.c(d.leaf), 'fruit', T.c(R.pick(['#b8324f', '#f29a4a'])));
  // tapchan
  const t = (x: number, y: number, z: number) => P(x, y, z), tx = seed % 2 ? -2.9 : -2.5, z0 = 0.9, z1 = 2.9, w = 2.5, c = T.c(wood), k = T.c(R.pick(['#b23152', '#5f7fa8', '#8a76ab'])), k2 = T.c('#f3c27b');
  const bx = (x: number, y: number, z: number, ww: number, hh: number, dd: number, col: string) => poly([t(x, y + hh, z), t(x + ww, y + hh, z), t(x + ww, y + hh, z + dd), t(x, y + hh, z + dd)], light(col, 0.16)) + (x + ww < 0 ? poly([t(x + ww, y, z), t(x + ww, y + hh, z), t(x + ww, y + hh, z + dd), t(x + ww, y, z + dd)], shade(col, 0.3)) : poly([t(x, y, z), t(x, y + hh, z), t(x, y + hh, z + dd), t(x, y, z + dd)], shade(col, 0.3))) + poly([t(x, y, z), t(x + ww, y, z), t(x + ww, y + hh, z), t(x, y + hh, z)], col);
  o += poly([t(tx, 0, z0), t(tx + w + 0.7, 0, z0 - 0.1), t(tx + w + 0.7, 0, z1), t(tx, 0, z1)], '#33214d', op(0.28));
  for (const [x, z] of [[tx, z1 - 0.12], [tx + w - 0.12, z1 - 0.12], [tx, z0], [tx + w - 0.12, z0]] as const) o += bx(x, 0, z, 0.12, 0.48, 0.12, c);
  o += bx(tx, 0.4, z0, w, 0.12, z1 - z0, c) + times(13, (i) => bx(tx + 0.04 + i * (w - 0.12) / 12, 0.52, z1 - 0.05, 0.05, 0.42, 0.05, c)) + bx(tx, 0.92, z1 - 0.06, w, 0.08, 0.08, c);
  o += bx(tx + 0.08, 0.52, z0 + 0.06, w - 0.16, 0.07, z1 - z0 - 0.16, k) + times(7, (i) => poly([t(tx + 0.2 + i * 0.32, 0.592, z0 + 0.06), t(tx + 0.32 + i * 0.32, 0.592, z0 + 0.06), t(tx + 0.32 + i * 0.32, 0.592, z1 - 0.1), t(tx + 0.2 + i * 0.32, 0.592, z1 - 0.1)], i % 2 ? k2 : light(k, 0.35), op(0.8)));
  o += bx(tx + 0.12, 0.6, z1 - 0.5, 0.75, 0.2, 0.3, k2) + bx(tx + w - 0.95, 0.6, z1 - 0.5, 0.75, 0.2, 0.3, T.c('#e9e2f2'));
  o += bx(tx + 0.75, 0.62, z0 + 0.5, 1.05, 0.24, 0.7, light(c, 0.12));
  const tp = t(tx + 1.08, 0.86, z0 + 0.8); o += teapot(tp[0], tp[1], tp[2]! * 0.24, T) + times(3, (i) => { const q = t(tx + 1.36 + i * 0.15, 0.86, z0 + 0.68 + (i % 2) * 0.2); return piala(q[0], q[1], q[2]! * 0.1, T); });
  const np = t(tx + 0.95, 0.87, z0 + 0.6); o += ell(np[0], np[1], np[2]! * 0.13, np[2]! * 0.045, T.c('#d98f4b')) + ell(np[0], np[1] - 2, np[2]! * 0.06, np[2]! * 0.018, T.c('#f3c88c'));
  // ishkom: ustunlar, to'sinlar, tok barglari va uzum
  const beam = T.c(shade(wood, 0.1)), ty = 2.62;
  for (const z of [3.6, 2.2, 0.8, -0.6]) o += line(P(-4.6, ty, z), P(1.5, ty, z), beam, P(0, 0, z)[2]! * 0.055);
  for (const x of [-4.4, -2.9, -1.4, 0.1, 1.5]) o += line(P(x, ty + 0.04, 3.8), P(x, ty + 0.04, -1.9), beam, 9);
  for (const z of [3.6, 0.8]) o += line(P(1.5, 0, z), P(1.5, ty, z), beam, P(0, 0, z)[2]! * 0.07) + line(P(1.5, 0, z), P(1.5, ty, z), light(beam, 0.25), P(0, 0, z)[2]! * 0.02, `transform="translate(${-P(0, 0, z)[2]! * 0.02} 0)"`);
  const vine = T.c(d.leaf);
  // tok bargi: besh bo'lakli
  const grapeLeaf = (x: number, y: number, s: number, c: string) => g(path('M0 -1Q.35 -.62 .3 -.34Q.72 -.62 1 -.3Q.78 .02 .42 .06Q.78 .34 .6 .74Q.2 .7 0 .34Q-.2 .7 -.6 .74Q-.78 .34 -.42 .06Q-.78 .02 -1 -.3Q-.72 -.62 -.3 -.34Q-.35 -.62 0 -1Z'.replace(/\d*\.\d+|\d+/g, (m) => String(+m * 100)), c), `transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${R.int(-50, 50)}) scale(${(s / 100).toFixed(3)} ${(s / 125).toFixed(3)})"`);
  for (const z of [3.6, 2.5, 1.4, 0.3, -0.8]) {
    const spot = () => P(R.num(-4.8, 1.75), ty + R.num(-0.06, 0.2), z + R.num(-0.5, 0.5));
    o += times(16, () => { const p = spot(), s = p[2]!; return path(blob(R, p[0], p[1], s * R.num(0.18, 0.3), s * R.num(0.08, 0.14), 9, 0.3), shade(vine, 0.4)); });
    o += times(5, () => { const p = spot(), s = p[2]! * 0.3; return grapes(p[0], p[1] + s * 0.5, s * 0.15, T.c(R.pick(['#6d3f73', '#8fae52', '#8a2f55']))); });
    o += times(58, () => { const p = spot(); return grapeLeaf(p[0], p[1], p[2]! * R.num(0.07, 0.13), R.pick([vine, vine, shade(vine, 0.18), shade(vine, 0.3), light(vine, 0.2)])); });
  }
  if (dusk) for (const z of [2.2, -0.2]) { // ishkomga osilgan chiroqlar
    o += stroke(Array.from({ length: 13 }, (_, i) => { const p = P(-4.4 + i * 0.49, 2.5 - Math.abs(Math.sin(i * 0.785)) * 0.16, z); return `${i ? 'L' : 'M'}${p[0]} ${p[1]}`; }).join(''), T.c('#4d4660'), 2.4);
    o += times(13, (i) => { const p = P(-4.4 + i * 0.49, 2.46 - Math.abs(Math.sin(i * 0.785)) * 0.16, z), s = p[2]!; return circ(p[0], p[1] + s * 0.03, s * 0.2, 'url(#glow)', op(0.8)) + circ(p[0], p[1] + s * 0.03, s * 0.032, '#fff3d0'); });
  }
  if (dusk) o += [0.88, 3.4].map((x) => poly([P(x - 0.5, 0, back - 0.1), P(x + 0.6, 0, back - 0.1), P(x + 1.1, 0, back - 2.2), P(x - 1, 0, back - 2.2)], '#ffcf8f', op(0.28))).join('');
  // ishkomdan tushgan dog'-dog' soya
  o += times(20, () => { const p = P(R.num(-4.2, 2.4), 0, R.num(-1.6, 3.4)); return ell(p[0], p[1], p[2]! * R.num(0.12, 0.34), p[2]! * R.num(0.03, 0.07), '#33214d', op(0.13)); });
  // tuvakdagi gullar
  o += times(3, (i) => { const p = P(1.95 + i * 0.5, 0, 0.4 - i * 0.5), s = p[2]! * 0.3; return ell(p[0] + s * 0.4, p[1], s * 0.9, s * 0.14, '#33214d', op(0.22)) + path(blob(R, p[0], p[1] - s * 1.5, s * 0.8, s * 0.75, 10, 0.18), T.c(d.leaf)) + times(6, (j) => circ(p[0] + Math.cos(j) * s * 0.5, p[1] - s * 1.6 + Math.sin(j * 2) * s * 0.4, s * 0.13, T.c(['#e2557a', '#f2a65a', '#fff2dc'][i]!))) + path(`M${p[0] - s * 0.55} ${p[1] - s * 0.95}h${s * 1.1}l${-s * 0.18} ${s * 0.95}h${-s * 0.74}Z`, T.c('#c9764b')) + path(`M${p[0] + s * 0.12} ${p[1] - s * 0.95}h${s * 0.43}l${-s * 0.18} ${s * 0.95}h${-s * 0.25}Z`, T.c('#a65a3e')); });
  return svg(frame(o, [1.26, 1.5, 1.12, 1.4, 1.3][seed % 5]!, [720, 590, 800, 860, 640][seed % 5]!, 1080));
}
const dishOn = (x: number, y: number, s: number, T: Tone) => line([x, y + s * 0.6], [x, y], T.c('#8d8896'), 5) + ell(x + 4, y - s * 0.3, s * 0.5, s * 0.54, T.c('#a7a2b0')) + ell(x, y - s * 0.34, s * 0.48, s * 0.52, T.c('#f2f0ee')) + line([x, y - s * 0.34], [x - s * 0.4, y - s * 0.2], T.c('#8d8896'), 3);
export const teapot = (x: number, y: number, s: number, T: { c(c: string): string }, c = '#2f5f8c') =>
  path(`M${x - s * 0.5} ${y - s * 0.4}Q${x - s * 0.9} ${y - s * 0.5} ${x - s * 0.95} ${y - s * 0.95}L${x - s * 0.8} ${y - s * 0.95}Q${x - s * 0.7} ${y - s * 0.7} ${x - s * 0.4} ${y - s * 0.75}Z`, T.c('#f4efe6')) + stroke(`M${x + s * 0.42} ${y - s * 0.75}Q${x + s * 0.95} ${y - s * 0.75} ${x + s * 0.48} ${y - s * 0.22}`, T.c('#f4efe6'), s * 0.11)
  + path(`M${x - s * 0.3} ${y}Q${x - s * 0.62} ${y - s * 0.1} ${x - s * 0.56} ${y - s * 0.52}Q${x - s * 0.48} ${y - s * 0.92} ${x} ${y - s * 0.94}Q${x + s * 0.48} ${y - s * 0.92} ${x + s * 0.56} ${y - s * 0.52}Q${x + s * 0.62} ${y - s * 0.1} ${x + s * 0.3} ${y}Z`, T.c('#f4efe6')) + path(`M${x - s * 0.57} ${y - s * 0.56}Q${x} ${y - s * 0.38} ${x + s * 0.57} ${y - s * 0.56}L${x + s * 0.55} ${y - s * 0.32}Q${x} ${y - s * 0.14} ${x - s * 0.55} ${y - s * 0.32}Z`, T.c(c)) + ell(x, y - s * 0.94, s * 0.24, s * 0.07, T.c(c)) + circ(x, y - s * 1.04, s * 0.08, T.c('#f4efe6'));
export const piala = (x: number, y: number, s: number, T: { c(c: string): string }, c = '#2f5f8c') =>
  path(`M${x - s * 0.8} ${y - s}h${s * 1.6}q${-s * 0.1} ${s} ${-s * 0.5} ${s}h${-s * 0.6}q${-s * 0.4} 0 ${-s * 0.5} ${-s}Z`, T.c('#f4efe6')) + path(`M${x - s * 0.76} ${y - s * 0.75}h${s * 1.52}l${-s * 0.1} ${s * 0.32}h${-s * 1.32}Z`, T.c(c)) + ell(x, y - s, s * 0.8, s * 0.2, T.c('#d9b06a'));
const grapes = (x: number, y: number, r: number, c: string) => [[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [-1, 1.6], [1, 1.5], [0, 2], [-0.4, 2.8], [0.4, 2.8], [0, 3.6]].map(([a, b]) => circ(x + a! * r * 1.5, y + b! * r * 1.35, r, b! % 1 ? shade(c, 0.12) : c) + circ(x + a! * r * 1.5 - r * 0.3, y + b! * r * 1.35 - r * 0.3, r * 0.28, light(c, 0.5))).join('');

/** Yer uchastkasi tepadan. near — o'sha uchastka, yaqinroqdan. */
export function land(seed: number, near: boolean) {
  const R = rng(`land${seed}`), d = DAYS[(seed * 5 + 1) % DAYS.length]!, soil = R.pick(['#dcb98c', '#d8ab80', '#e0c19a']), road = '#cdc6cf';
  const cols = 3, rows = 3, xs = [0, R.num(480, 560), R.num(1060, 1140), 1640].map((x) => x - 20), ys = [0, R.num(300, 350), R.num(780, 840), 1240].map((y) => y - 20);
  const hit = [1, 1];
  let o = rect(-400, -400, 2400, 2000, d.ground), over = '';
  const shadowed = (x: number, y: number, r: number, leaf: string) => ell(x + r * 0.5, y + r * 0.42, r, r * 0.92, '#33214d', op(0.24)) + path(blob(R, x, y, r, r, 12, 0.13), shade(leaf, 0.22)) + path(blob(R, x - r * 0.1, y - r * 0.12, r * 0.78, r * 0.78, 11, 0.14), leaf) + path(blob(R, x - r * 0.26, y - r * 0.3, r * 0.4, r * 0.38, 9, 0.15), light(leaf, 0.26)) + times(6, () => ell(x + R.num(-0.5, 0.5) * r, y + R.num(-0.5, 0.5) * r, r * 0.07, r * 0.04, shade(leaf, 0.3), op(0.7)));
  const roof = (x: number, y: number, w: number, h: number, c: string) => { // to'rt nishabli tom
    const i = Math.min(w, h) / 2, v = w > h;
    const A: Pt = v ? [x + i, y + h / 2] : [x + w / 2, y + i], B: Pt = v ? [x + w - i, y + h / 2] : [x + w / 2, y + h - i];
    const tl: Pt = [x, y], tr: Pt = [x + w, y], bl: Pt = [x, y + h], br: Pt = [x + w, y + h];
    let s = poly([[x + 26, y + 30], [x + w + 34, y + 30], [x + w + 34, y + h + 34], [x + 26, y + h + 34]], '#33214d', op(0.26));
    s += v ? poly([tl, tr, B, A], light(c, 0.16)) + poly([bl, br, B, A], shade(c, 0.22)) + poly([tl, bl, A], light(c, 0.04)) + poly([tr, br, B], shade(c, 0.34)) : poly([tl, bl, B, A], light(c, 0.16)) + poly([tr, br, B, A], shade(c, 0.26)) + poly([tl, tr, A], light(c, 0.26)) + poly([bl, br, B], shade(c, 0.36));
    const m = Math.round((v ? w : h) / 16);
    s += times(m, (k) => v ? line([x + (k + 1) * w / (m + 1), y + 3], [x + (k + 1) * w / (m + 1), y + h - 3], shade(c, 0.4), 1.2, op(0.35)) : line([x + 3, y + (k + 1) * h / (m + 1)], [x + w - 3, y + (k + 1) * h / (m + 1)], shade(c, 0.4), 1.2, op(0.35)));
    return s + line(A, B, light(c, 0.5), 4) + rr(x + w * 0.66, y + h * 0.2, 20, 20, 3, '#f4efe6') + rr(x + w * 0.66 + 12, y + h * 0.2 + 5, 8, 15, 2, shade('#f4efe6', 0.35));
  };
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = xs[i]! + 12, y = ys[j]! + 12, w = xs[i + 1]! - xs[i]! - 24, h = ys[j + 1]! - ys[j]! - 24;
    if (i === hit[0] && j === hit[1]) continue;
    const base = R.pick([light(d.ground, 0.25), shade(d.ground, 0.08), '#d7cf9d', light(soil, 0.2)]);
    o += rect(x, y, w, h, base);
    const kind = (i + j * 2 + seed) % 3;
    if (kind === 0) { // bog' egatlari
      const n = Math.floor(h / 30); o += times(n, (k) => rect(x + 14, y + 16 + k * 30, w - 28, 13, shade(mix(base, d.leaf, 0.6), k % 2 ? 0.12 : 0)) + rect(x + 14, y + 27 + k * 30, w - 28, 4, shade(soil, 0.3), op(0.4)));
      over += times(4, (k) => shadowed(x + w * (0.14 + k * 0.24), y + h * R.num(0.14, 0.3), R.num(30, 42), d.leaf));
    } else {
      const rw = w * R.num(0.5, 0.62), rh = Math.min(h * 0.56, R.num(170, 230));
      o += rect(x + w * 0.08, y + h * 0.1, w * 0.84, h * 0.76, light('#e3cdb6', 0.2)) + roof(x + w * 0.12, y + h * 0.14, rw, rh, R.pick([d.accent, '#b5604a', d.second, '#a89db3']));
      if (kind === 1) o += rect(x + w * 0.72, y + h * 0.5, w * 0.18, h * 0.34, '#6fb3c4') + rect(x + w * 0.72, y + h * 0.5, w * 0.18, 8, '#33214d', op(0.25)) + line([x + w * 0.75, y + h * 0.62], [x + w * 0.83, y + h * 0.6], '#ffffff', 3, op(0.7));
      else o += times(5, (k) => line([x + w * 0.72, y + h * (0.2 + k * 0.1)], [x + w * 0.92, y + h * (0.2 + k * 0.1)], '#8a6a4f', 5)) + path(blob(R, x + w * 0.82, y + h * 0.4, w * 0.09, h * 0.2, 11, 0.2), d.leaf, op(0.85));
      over += times(3, () => shadowed(x + R.num(0.1, 0.92) * w, y + h * R.num(0.82, 0.95), R.num(26, 44), R.pick([d.leaf, light(d.leaf, 0.12), mix(d.leaf, d.accent, 0.3)])));
    }
    o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#f3ead9" stroke-width="9"/><rect x="${x + 5}" y="${y + 6}" width="${w}" height="${h}" fill="none" stroke="#33214d" stroke-width="4" opacity=".16"/>`;
  }
  // ko'cha, ariq
  const ry = ys[2]! - 4;
  o += rect(-400, ry, 2400, 94, road) + rect(-400, ry - 12, 2400, 12, light(road, 0.5)) + rect(-400, ry + 94, 2400, 12, light(road, 0.5)) + times(20, (i) => rect(-200 + i * 110, ry + 44, 58, 6, '#ffffff', op(0.85))) + rect(-400, ry + 106, 2400, 20, '#7fb9c6') + rect(-400, ry + 106, 2400, 5, '#33214d', op(0.2));
  over += times(6, (i) => shadowed(90 + i * 300 + R.num(-40, 40), ry + 138, R.num(34, 46), light(d.leaf, 0.08)));
  const topCar = (x: number, y: number, c: string) => rr(x + 9, y + 11, 104, 46, 14, '#33214d', op(0.28)) + rr(x, y, 104, 46, 14, c) + rr(x + 24, y + 5, 54, 36, 9, shade('#8fb0bd', 0.2)) + rr(x + 34, y + 5, 32, 36, 5, light(c, 0.15));
  o += topCar(250 + R.num(0, 160), ry + 3, '#f4efe8') + topCar(1180 + R.num(0, 160), ry + 50, d.second);
  // uchastkaning o'zi
  const X0 = xs[1]! + 14, Y0 = ys[1]! + 14, X1 = xs[2]! - 14, Y1 = ys[2]! - 24, sk = R.num(-18, 18);
  const q: Pt[] = [[X0, Y0 + 6], [X1 + sk * 0.3, Y0], [X1, Y1], [X0 + 8, Y1]];
  o += poly(q, soil) + `<defs>${clip('plot', poly(q, '#000'))}</defs>` + g(
    times(26, () => stroke(`M${R.num(X0, X1)} ${R.num(Y0, Y1)}q${R.num(20, 50)} ${R.num(-8, 8)} ${R.num(60, 110)} 0`, shade(soil, 0.12), 3)) + times(9, () => path(blob(R, R.num(X0, X1), R.num(Y0, Y1), R.num(24, 70), R.num(12, 34), 11, 0.25), mix(soil, d.leaf, R.num(0.2, 0.4)), op(0.75)))
    + times(40, () => { const x = R.num(X0, X1), y = R.num(Y0, Y1); return stroke(`M${x} ${y}l-4 -9M${x} ${y}l0 -11M${x} ${y}l5 -8`, shade(d.leaf, 0.1), 2.4); }) + rect(X0, Y0, X1 - X0, 16, '#33214d', op(0.16)) + rect(X0, Y0, 14, Y1 - Y0, '#33214d', op(0.12)), 'clip-path="url(#plot)"');
  const red = '#a3123f', pegs = q.map((p) => ell(p[0] + 12, p[1] + 10, 14, 10, '#33214d', op(0.3)) + circ(p[0], p[1], 15, '#ffffff') + circ(p[0], p[1], 9, red)).join('');
  o += poly(q, red, op(0.1)) + `<polygon points="${q.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#ffffff" stroke-width="11"/><polygon points="${q.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${red}" stroke-width="6" stroke-dasharray="26 15"/>`;
  const dim = (a: Pt, b: Pt, s: string, dx: number, dy: number) => {
    const mx = (a[0] + b[0]) / 2 + dx, my = (a[1] + b[1]) / 2 + dy, A: Pt = [a[0] + dx, a[1] + dy], B: Pt = [b[0] + dx, b[1] + dy], vert = Math.abs(a[0] - b[0]) < 60;
    const tick = (p: Pt) => vert ? line([p[0] - 12, p[1]], [p[0] + 12, p[1]], red, 4) : line([p[0], p[1] - 12], [p[0], p[1] + 12], red, 4);
    return line(A, B, red, 4) + tick(A) + tick(B) + rr(mx - s.length * 13 - 16, my - 27, s.length * 26 + 32, 54, 10, '#ffffff') + digits(s, mx, my, 28, red, 3.8);
  };
  const [wm, hm] = PLOTS[seed % PLOTS.length]!;
  const dims = dim(q[0]!, q[1]!, `${wm} m`, 0, 62) + dim(q[0]!, q[3]!, `${hm} m`, 92, 0);
  // asbob: uchoyoq ustidagi teodolit va odam o'rniga qoziqlar soyasi
  const tx = X0 + (X1 - X0) * 0.68, ty = Y0 + (Y1 - Y0) * 0.62;
  const tripod = [[-34, 22], [36, 18], [2, -38]].map(([a, b]) => line([tx, ty], [tx + a!, ty + b!], '#e2a04a', 7) + circ(tx + a!, ty + b!, 5, '#5a4a55')).join('');
  o += ell(tx + 18, ty + 22, 46, 18, '#33214d', op(0.22)) + tripod + rr(tx - 15, ty - 13, 30, 26, 6, '#f0c04f') + circ(tx, ty, 8, '#3b3446') + over + pegs + dims;
  return svg(near ? move(800 - ((X0 + X1) / 2) * 1.62, 600 - ((Y0 + Y1) / 2) * 1.62, 1.62, o) : o);
}

/** O'sha turdagi bo'sh yer, odam ko'zi balandligidan. */
export function landView(seed: number, dusk: boolean) {
  const R = rng(`view${seed}`), d = dayOf(seed * 5 + 1, dusk), T = toneOf(dusk, 'v', '#8bb0bf'), hy = 590, duskSky = DUSKS[seed % DUSKS.length]!, soil = R.pick(['#d9a97c', '#d4a67c', '#e0b78c']);
  let o = skyOf(d, dusk ? duskSky : null, hy + 10) + circ(dusk ? 420 : 360, dusk ? 470 : 210, dusk ? 74 : 92, dusk ? '#ffe0b0' : '#fffbe8');
  o += cloud(R, 120, 330, 620, dusk ? '#ffd9b0' : '#ffffff', dusk ? 0.3 : 0.6) + cloud(R, 900, 230, 560, dusk ? '#ffd9b0' : '#ffffff', dusk ? 0.25 : 0.55);
  o += mountains(R, hy, 330, dusk ? mix(duskSky[1]!, duskSky[2]!, 0.3) : mix(d.far, d.sky[0], 0.45), dusk ? mix(duskSky[3]!, '#ffffff', 0.2) : '#ffffff') + mountains(R, hy + 8, 150, dusk ? mix(duskSky[1]!, '#2b2a56', 0.4) : mix(d.far, d.leaf, 0.28), null);
  // qishloq va teraklar
  o += times(5, (i) => { const x = 120 + i * 330 + R.num(-50, 50), w = R.num(130, 190), c = T.c(R.pick([d.wall, '#f3e0c2', '#eadfd2'])), rf = T.c(R.pick([d.accent, '#b5604a', d.second])); return rect(x, hy - 52, w, 64, c) + rect(x + w * 0.6, hy - 52, w * 0.4, 64, shade(c, 0.18)) + poly([[x - 12, hy - 50], [x + w + 12, hy - 50], [x + w - 24, hy - 96], [x + 24, hy - 96]], rf) + rect(x + w * 0.18, hy - 36, 22, 26, dusk ? '#ffd28c' : T.glass) + rect(x + w * 0.74, hy - 36, 22, 26, dusk ? '#ffbd70' : shade(T.glass, 0.2)); });
  o += times(13, (i) => tree(R, i * 130 + R.num(-40, 40), hy + 14, R.num(120, 230), T.c(R.pick([d.leaf, shade(d.leaf, 0.08), light(d.leaf, 0.1)])), R.pick(['poplar', 'poplar', 'round'])));
  // dala: chiziqlar ufqqa ketadi
  o += rect(0, hy + 10, 1600, 620, T.c(d.ground)) + poly([[0, hy + 60], [1600, hy + 40], [1600, hy + 86], [0, hy + 112]], T.c(mix(d.ground, d.leaf, 0.45)));
  const P = (x: number, z: number): Pt => { const f = 1 / (1 + z); return [800 + x * f, hy + 10 + 640 * f, f]; };
  const q = [P(-840, 0.22), P(700, 0.12), P(1150, 3.1), P(-1180, 3.4)];
  o += poly(q, T.c(soil)) + `<defs>${clip('p', poly(q, '#000'))}</defs>` + g(times(22, (i) => line(P(-3000 + i * 270, 0.05), P(-3000 + i * 270, 5), shade(T.c(soil), 0.12), 7)) + times(26, () => { const p = P(R.num(-1200, 1200), R.num(0.1, 3)); return path(blob(R, p[0], p[1], 90 * p[2]!, 22 * p[2]!, 10, 0.25), T.c(mix(soil, d.leaf, 0.45)), op(0.8)); }), 'clip-path="url(#p)"');
  const red = dusk ? '#ff8f8a' : '#a3123f', peg = (p: Pt) => { const s = 210 * p[2]!; return ell(p[0] + s * 0.35, p[1] + 2, s * 0.5, s * 0.05, '#33214d', op(0.26)) + line(p, [p[0], p[1] - s], T.c('#a06c45'), s * 0.06) + line([p[0] - s * 0.012, p[1]], [p[0] - s * 0.012, p[1] - s], T.c('#d19a68'), s * 0.02) + path(`M${p[0]} ${p[1] - s}q${s * 0.2} ${-s * 0.06} ${s * 0.36} ${s * 0.04}l${-s * 0.06} ${s * 0.1}l${s * 0.06} ${s * 0.1}q${-s * 0.2} ${-s * 0.07} ${-s * 0.36} 0Z`, red); };
  const up = (p: Pt): Pt => [p[0], p[1] - 105 * p[2]!];
  o += q.map((p, i) => line(up(p), up(q[(i + 1) % 4]!), T.c('#fffaf0'), 3.4)).join('') + [3, 2, 1, 0].map((i) => peg(q[i]!)).join('');
  // oldingi o't va gullar
  o += times(64, () => { const x = R.num(-20, 1620), y = R.num(1120, 1215), h = R.num(40, 110), c = T.c(R.pick([d.leaf, shade(d.leaf, 0.18), light(d.leaf, 0.2)])); return path(`M${x} ${y}Q${x + 4} ${y - h * 0.6} ${x + R.num(-26, 26)} ${y - h}Q${x + 12} ${y - h * 0.5} ${x + 10} ${y}Z`, c); });
  o += times(13, () => { const x = R.num(20, 1580), y = R.num(1070, 1150); return line([x, y], [x + 3, y + 70], T.c(shade(d.leaf, 0.2)), 3) + circ(x, y, 13, T.c(R.pick(['#d23b4e', '#f2a65a', '#fff2dc']))) + circ(x, y, 5, T.c('#4a2a3a')); });
  return svg(o);
}
