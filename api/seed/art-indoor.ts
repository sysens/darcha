import { piala, teapot } from './art-outdoor.ts';
import { blob, circ, clip, cloud, digits, ell, g, grad, light, line, mix, move, mountains, op, path, poly, rect, rng, rr, shade, stroke, svg, times, tree, type Pt, type Rng } from './draw.ts';

interface Home { wall: string; accent: string; soft: string; pop: string; floor: string; wood: string }
const HOMES: Home[] = [
  { wall: '#f3e4d2', accent: '#b8415c', soft: '#f1b58c', pop: '#5f8f94', floor: '#c99a6c', wood: '#9a6544' },
  { wall: '#dfe6cf', accent: '#5f8352', soft: '#f2d6a8', pop: '#c9694a', floor: '#d3ad80', wood: '#a87348' },
  { wall: '#e0d9ea', accent: '#7a67a0', soft: '#f3c3ad', pop: '#d99a4e', floor: '#b98d70', wood: '#7d5647' },
  { wall: '#d7e5e8', accent: '#3f7390', soft: '#f4d9b0', pop: '#d9694f', floor: '#d8b68c', wood: '#b07b4f' },
  { wall: '#f6ddc3', accent: '#c96a3e', soft: '#e6e0c0', pop: '#5c7a9c', floor: '#b5825a', wood: '#8a583d' },
  { wall: '#f1ece4', accent: '#4d6f5c', soft: '#e9b9b0', pop: '#8a2f4c', floor: '#c7a27c', wood: '#8d6047' },
];
/** Palitra va sahna turi birga aylanib, bir xil juftlik takrorlanmasin. */
const homeOf = (i: number, lap: number) => HOMES[(i + lap) % HOMES.length]!;
const day = { c: (c: string) => c };
const L = -2.3, W = 4.6, D = 4, H = 2.75;

/** Xona: bitta markazli perspektiva, metrda. x — o'ngga, y — tepaga, z — ichkariga. Yorug'lik chapdagi derazadan. */
function room(cx: number, zoom: number, eye = 1.4) {
  const P = (x: number, y: number, z: number): Pt => { const f = (2389 * zoom) / (z + 5.55); return [800 + (x - cx) * f, 1010 - eye * 250 * zoom + (eye - y) * f, f]; };
  const q = (pts: [number, number, number][], fill: string, a = '') => poly(pts.map((p) => P(...p)), fill, a);
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
    (y + h < eye ? q([[x, y + h, z], [x + w, y + h, z], [x + w, y + h, z + d], [x, y + h, z + d]], light(c, 0.22)) : '')
    + (y > eye ? q([[x, y, z], [x + w, y, z], [x + w, y, z + d], [x, y, z + d]], shade(c, 0.36)) : '')
    + (x + w < cx ? q([[x + w, y, z], [x + w, y + h, z], [x + w, y + h, z + d], [x + w, y, z + d]], shade(c, 0.26)) : '')
    + (x > cx ? q([[x, y, z], [x, y + h, z], [x, y + h, z + d], [x, y, z + d]], light(c, 0.1)) : '')
    + q([[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]], shade(c, 0.06));
  /** Buyumning old ko'rinishi santimetrda chiziladi, (x, y, z) nuqtaga qo'yiladi. */
  const at = (x: number, y: number, z: number, inner: string) => { const p = P(x, y, z); return move(p[0], p[1], p[2]! / 100, inner); };
  const shadow = (x: number, z: number, w: number, d: number, o = 0.2) => { const a = P(x, 0, z), b = P(x, 0, z + d); return ell((a[0] + b[0]) / 2 + w * 12, (a[1] + b[1]) / 2, w * a[2]! * 0.56, Math.max(8, (a[1] - b[1]) * 0.75), '#33214d', op(o)); };
  return { P, q, box, at, shadow, f: P(0, 0, D)[2]! };
}
type Room = ReturnType<typeof room>;
/** Xonalarning yarmi ko'zgu aksida — derazasi o'ngda. */
const done = (o: string, seed: number) => svg(seed % 2 ? g(o, 'transform="translate(1600 0) scale(-1 1)"') : o);

function shell(R: Rng, r: Room, h: Home, tiles = false) {
  const { q, P } = r, z0 = -2.6;
  let o = q([[L, 0, z0], [L + W, 0, z0], [L + W, 0, D], [L, 0, D]], h.floor);
  if (tiles) {
    const a = light(h.floor, 0.45), b = mix(h.floor, h.wall, 0.75);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 17; j++) { const x = L + i * W / 12, z = z0 + j * 0.388; o += q([[x, 0, z], [x + W / 12, 0, z], [x + W / 12, 0, z + 0.388], [x, 0, z + 0.388]], (i + j) % 2 ? a : b); }
  } else for (let i = 0; i < 21; i++) {
    const x = L + i * W / 21; let z = z0 - R();
    while (z < D) { const l = R.num(0.9, 1.7), e = Math.min(z + l, D), s = Math.max(z, z0); if (e > s) o += q([[x, 0, s], [x + W / 21, 0, s], [x + W / 21, 0, e], [x, 0, e]], R.chance(0.5) ? shade(h.floor, R.num(0, 0.1)) : light(h.floor, R.num(0, 0.14)), `stroke="${shade(h.floor, 0.18)}" stroke-width="1.4"`); z += l; }
  }
  o += q([[L, H, z0], [L + W, H, z0], [L + W, H, D], [L, H, D]], light(h.wall, 0.72));
  o += q([[L, 0, z0], [L, H, z0], [L, H, D], [L, 0, D]], shade(h.wall, 0.16)) + q([[L + W, 0, z0], [L + W, H, z0], [L + W, H, D], [L + W, 0, D]], light(h.wall, 0.4));
  o += q([[L, 0, D], [L + W, 0, D], [L + W, H, D], [L, H, D]], h.wall);
  // karniz, plintus
  const trim = light(h.wall, 0.75);
  o += q([[L, H - 0.1, D], [L + W, H - 0.1, D], [L + W, H, D], [L, H, D]], trim) + q([[L + W, H - 0.1, z0], [L + W, H, z0], [L + W, H, D], [L + W, H - 0.1, D]], light(trim, 0.4)) + q([[L, H - 0.1, z0], [L, H, z0], [L, H, D], [L, H - 0.1, D]], shade(trim, 0.12));
  o += q([[L, 0, D], [L + W, 0, D], [L + W, 0.1, D], [L, 0.1, D]], trim) + q([[L + W, 0, z0], [L + W, 0.1, z0], [L + W, 0.1, D], [L + W, 0, D]], light(trim, 0.4)) + q([[L, 0, z0], [L, 0.1, z0], [L, 0.1, D], [L, 0, D]], shade(trim, 0.14));
  return o + line(P(L, 0, D), P(L, H, D), shade(h.wall, 0.24), 2);
}

/** Chap devordagi deraza va uning poldagi yorug'i. */
function sideWindow(r: Room, h: Home, z1: number, z2: number, curtain: string) {
  const { q, P } = r, y1 = 0.85, y2 = 2.3, m = (z1 + z2) / 2, fr = light(h.wall, 0.85), S = (z: number, y: number): [number, number, number] => [L, y, z];
  let o = q([S(z1 - 0.07, y1 - 0.07), S(z2 + 0.07, y1 - 0.07), S(z2 + 0.07, y2 + 0.07), S(z1 - 0.07, y2 + 0.07)], fr) + q([S(z1, y1), S(z2, y1), S(z2, y2), S(z1, y2)], '#cfe9ee') + q([S(z1, y1), S(z2, y1), S(z2, y1 + 0.5), S(z1, y1 + 0.42)], '#b5cf9a');
  o += q([S(m - 0.03, y1), S(m + 0.03, y1), S(m + 0.03, y2), S(m - 0.03, y2)], fr) + q([S(z1, 1.85), S(z2, 1.85), S(z2, 1.9), S(z1, 1.9)], fr);
  const foot = (z: number, y: number): [number, number, number] => [L + y * 1.15, 0, z - y * 0.42];
  const paneLight = [[z1, m - 0.04], [m + 0.04, z2]].map(([a, b]) => [[y1, 1.82], [1.92, y2]].map(([c, d]) => q([foot(a!, c!), foot(b!, c!), foot(b!, d!), foot(a!, d!)], '#fff1bf', op(0.5))).join('')).join('');
  // parda: devor bo'ylab, perspektivada
  const drape = (a: number, b: number) => times(6, (i) => { const u = a + (b - a) * i / 6, v = a + (b - a) * (i + 1) / 6; return poly([P(L + 0.04, 2.5, u), P(L + 0.04, 2.5, v), P(L + (i % 2 ? 0.12 : 0.04), 0.06, v), P(L + (i % 2 ? 0.04 : 0.12), 0.06, u)], i % 2 ? curtain : shade(curtain, 0.14)); });
  return { wall: o + drape(z1 - 0.5, z1 - 0.02) + drape(z2 + 0.02, z2 + 0.42) + line(P(L + 0.08, 2.52, z1 - 0.6), P(L + 0.08, 2.52, z2 + 0.5), shade(h.wood, 0.1), 7), floor: paneLight };
}

const plant = (R: Rng, r: Room, x: number, z: number, hgt: number, leaf: string, pot: string) => {
  let l = '';
  for (let i = 0; i < 13; i++) { const a = -90 + (i - 6) * 15 + R.num(-7, 7), s = hgt * R.num(0.55, 1), w = s * 0.17; l += g(path(`M0 0Q${s * 0.4} ${-w} ${s} 0Q${s * 0.4} ${w} 0 0Z`, i % 3 === 0 ? light(leaf, 0.18) : i % 3 === 1 ? leaf : shade(leaf, 0.24)) + line([4, 0], [s * 0.9, 0], shade(leaf, 0.36), 1.2), `transform="translate(0 -34) rotate(${a.toFixed(0)})"`); }
  return r.shadow(x, z - 0.15, 0.42, 0.3) + r.at(x, 0, z, l + path('M-19 -36h38l-5 36h-28Z', pot) + path('M4 -36h15l-5 36h-12Z', shade(pot, 0.2)) + rect(-21, -40, 42, 7, light(pot, 0.2)));
};

/** Orqa devordagi katta deraza; ortida manzara. */
function bigWindow(R: Rng, r: Room, h: Home, x: number, w: number, y1: number, y2: number, curtain: string) {
  const a = r.P(x, y2, D), b = r.P(x + w, y1, D), pw = b[0] - a[0], ph = b[1] - a[1], k = r.f / 100, fr = light(h.wall, 0.88), base = b[1] - ph * 0.22;
  let v = rect(a[0], a[1], pw, ph, 'url(#out)') + g(mountains(R, 0, 90, '#b9c8d2', '#ffffff'), `transform="translate(0 ${base})"`);
  let cx = a[0] - 20; while (cx < b[0]) { const bw = R.num(34, 80), bh = R.num(40, ph * 0.5), c = R.pick(['#e3d3c8', '#cfd6d3', '#d9cfe0', '#f0dcc0']); v += rect(cx, base - bh, bw, bh + 80, c) + rect(cx + bw * 0.7, base - bh, bw * 0.3, bh + 80, shade(c, 0.14)) + times(Math.floor(bh / 22), (i) => times(3, (j) => rect(cx + 7 + j * bw * 0.22, base - bh + 8 + i * 20, bw * 0.12, 9, shade(c, 0.3)))); cx += bw + R.num(4, 30); }
  v += times(5, (i) => tree(R, a[0] + (i + 0.4) * pw / 4.6, b[1] + 26, ph * R.num(0.3, 0.42), R.pick(['#7d9b4b', '#6c9150', '#8fa95a'])));
  const n = w > 1.7 ? 3 : 2;
  let o = rect(a[0] - 9, a[1] - 9, pw + 18, ph + 18, shade(fr, 0.1)) + `<defs>${clip(`w${Math.round(x * 100)}`, rect(a[0], a[1], pw, ph, '#000'))}</defs>` + g(v + poly([[a[0] + pw * 0.15, a[1]], [a[0] + pw * 0.34, a[1]], [a[0] + pw * 0.1, b[1]], [a[0] - pw * 0.09, b[1]]], '#ffffff', op(0.3)), `clip-path="url(#w${Math.round(x * 100)})"`);
  o += times(n + 1, (i) => rect(a[0] + (pw - 8) * i / n, a[1], 8, ph, fr)) + rect(a[0], a[1], pw, 8, fr) + rect(a[0], b[1] - 8, pw, 8, fr) + rect(a[0] - 20, b[1] + 4, pw + 40, 12, light(fr, 0.5)) + rect(a[0] - 20, b[1] + 16, pw + 40, 6, shade(fr, 0.22));
  const drape = (dx: number, s: number) => { const top = a[1] - 26 * k, bot = r.P(0, 0.04, D)[1]; return times(7, (i) => path(`M${dx + i * s} ${top}h${s + 0.5}Q${dx + (i + 1) * s + (i % 2 ? 3 : -2)} ${(top + bot) / 2} ${dx + (i + 1) * s} ${bot}h${-s - 0.5}Q${dx + i * s + (i % 2 ? -2 : 3)} ${(top + bot) / 2} ${dx + i * s} ${top}Z`, [curtain, shade(curtain, 0.14), light(curtain, 0.22)][i % 3]!)); };
  return o + drape(a[0] - 36 * k, 7.4 * k) + drape(b[0] - 16 * k, 7.4 * k) + rr(a[0] - 46 * k, a[1] - 30 * k, pw + 92 * k, 5 * k, 2.5 * k, h.wood) + circ(a[0] - 46 * k, a[1] - 27.5 * k, 4.6 * k, h.wood) + circ(b[0] + 46 * k, a[1] - 27.5 * k, 4.6 * k, h.wood);
}
const OUT = `<defs>${grad('out', ['#b9dfe9', '#fbf3e0'])}</defs>`;

const airCon = (r: Room, x: number) => r.at(x, 2.3, D, rr(3, 4, 88, 27, 6, '#33214d', op(0.16)) + rr(0, 0, 88, 27, 6, '#fbfaf8') + rect(5, 19, 78, 3.4, '#cfcad6') + rr(70, 6, 10, 3, 1.5, '#8fc4a0'));
function picture(R: Rng, r: Room, h: Home, x: number, y: number, w: number, hh: number, i: number) { // abstrakt manzaralar
  const c = [h.accent, h.soft, h.pop, light(h.accent, 0.5)];
  let p = rect(0, 0, w, hh, light(h.soft, 0.55));
  if (i % 3 === 0) p += circ(w * 0.62, hh * 0.34, w * 0.2, h.pop) + path(`M0 ${hh * 0.7}Q${w * 0.3} ${hh * 0.4} ${w * 0.55} ${hh * 0.62}T${w} ${hh * 0.52}V${hh}H0Z`, c[0]!) + path(`M0 ${hh * 0.86}Q${w * 0.4} ${hh * 0.64} ${w} ${hh * 0.8}V${hh}H0Z`, c[3]!);
  else if (i % 3 === 1) p += path(`M${w * 0.2} ${hh * 0.86}V${hh * 0.45}A${w * 0.3} ${w * 0.3} 0 0 1 ${w * 0.8} ${hh * 0.45}V${hh * 0.86}Z`, c[0]!) + path(`M${w * 0.34} ${hh * 0.86}V${hh * 0.5}A${w * 0.16} ${w * 0.16} 0 0 1 ${w * 0.66} ${hh * 0.5}V${hh * 0.86}Z`, c[1]!) + circ(w * 0.5, hh * 0.62, w * 0.07, h.pop);
  else p += stroke(`M${w * 0.5} ${hh * 0.9}Q${w * 0.46} ${hh * 0.5} ${w * 0.56} ${hh * 0.16}`, shade(h.pop, 0.2), 2.2) + times(7, (k) => ell(w * (k % 2 ? 0.66 : 0.36), hh * (0.2 + k * 0.095), w * 0.15, hh * 0.045, k % 3 ? h.pop : c[0]!, `transform="rotate(${k % 2 ? -32 : 32} ${w * (k % 2 ? 0.66 : 0.36)} ${hh * (0.2 + k * 0.095)})"`));
  return r.at(x, y, D, rect(4, 5, w + 6, hh + 6, '#33214d', op(0.18)) + rect(-4, -4, w + 8, hh + 8, i % 2 ? h.wood : '#fbf7f0') + p);
}

function rug(r: Room, h: Home, x: number, z: number, w: number, d: number, kind: number) {
  const { q } = r, quad = (a: number, b: number, c: number, e: number, col: string) => q([[x + a * w, 0.005, z + b * d], [x + c * w, 0.005, z + b * d], [x + c * w, 0.005, z + e * d], [x + a * w, 0.005, z + e * d]], col);
  const c1 = h.accent, c2 = h.soft, c3 = light(h.accent, 0.62), dia = (cx: number, cz: number, s: number, t: number, col: string) => q([[x + (cx - s) * w, 0.005, z + cz * d], [x + cx * w, 0.005, z + (cz - t) * d], [x + (cx + s) * w, 0.005, z + cz * d], [x + cx * w, 0.005, z + (cz + t) * d]], col);
  let o = quad(0.01, -0.02, 1.02, 0.98, shade(h.floor, 0.4)) + quad(0, 0, 1, 1, c1) + quad(0.035, 0.05, 0.965, 0.95, c2) + quad(0.06, 0.085, 0.94, 0.915, kind % 2 ? c3 : shade(c1, 0.14));
  if (kind % 3 === 0) for (let i = 0; i < 5; i++) { const cx = 0.16 + i * 0.17; o += dia(cx, 0.5, 0.08, 0.36, i % 2 ? c2 : h.pop) + dia(cx, 0.5, 0.05, 0.23, i % 2 ? c1 : light(c2, 0.4)) + dia(cx, 0.5, 0.022, 0.1, i % 2 ? h.pop : c1); }
  else if (kind % 3 === 1) for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) o += dia(0.14 + i * 0.12, 0.23 + j * 0.27, 0.052, 0.12, (i + j) % 2 ? c2 : h.pop) + dia(0.14 + i * 0.12, 0.23 + j * 0.27, 0.02, 0.05, c1);
  else for (let i = 0; i < 6; i++) o += quad(0.08, 0.13 + i * 0.125, 0.92, 0.19 + i * 0.125, [c2, h.pop, light(c2, 0.5)][i % 3]!);
  for (let i = 0; i < 30; i++) o += line(r.P(x + w * i / 29, 0, z), r.P(x + w * i / 29, 0, z - 0.06), light(c2, 0.4), 2.4); // popuk
  return o;
}

function sofa(h: Home, w: number, c: string) {
  const n = w > 190 ? 3 : 2, cw = (w - 36) / n, x0 = -w / 2;
  return ell(8, 2, w * 0.54, 9, '#33214d', op(0.24)) + [0.1, 0.9].map((t) => path(`M${x0 + w * t - 4} -14h8l-2 14h-4Z`, shade(h.wood, 0.2))).join('') + rr(x0 + 8, -92, w - 16, 66, 15, shade(c, 0.12)) + times(n, (i) => rr(x0 + 18 + i * cw + 1, -86, cw - 2, 44, 10, i ? c : light(c, 0.1)) + rr(x0 + 18 + i * cw + 5, -84, cw - 14, 8, 4, light(c, 0.26), op(0.7)))
    + rr(x0 + 10, -36, w - 20, 24, 6, shade(c, 0.24)) + times(n, (i) => rr(x0 + 18 + i * cw + 1, -49, cw - 2, 20, 8, light(c, 0.18)) + rr(x0 + 18 + i * cw + 1, -36, cw - 2, 8, 4, shade(c, 0.1))) + rr(x0, -66, 24, 56, 11, light(c, 0.06)) + rr(x0 + w - 24, -66, 24, 56, 11, shade(c, 0.18)) + rr(x0 + 4, -64, 13, 8, 4, light(c, 0.4), op(0.7))
    + g(rr(-19, -19, 38, 38, 8, h.pop) + rect(-12, -2, 24, 4, light(h.pop, 0.5)), `transform="translate(${x0 + 46} -62) rotate(-10)"`) + g(rr(-18, -18, 36, 36, 8, h.soft) + path('M-9 0L0 -9L9 0L0 9Z', h.accent), `transform="translate(${x0 + w - 48} -62) rotate(9)"`);
}
const floorLamp = (c: string, wood: string) => ell(4, 1, 24, 5, '#33214d', op(0.22)) + rr(-15, -4, 30, 5, 2, shade(wood, 0.3)) + rect(-1.6, -146, 3.2, 144, shade(wood, 0.2)) + path('M-17 -178h34l10 36h-54Z', light(c, 0.35)) + path('M4 -178h13l10 36h-17Z', shade(light(c, 0.35), 0.12)) + ell(0, -142, 27, 4.5, '#fff6dc');
const pomegranate = (x: number, y: number, s: number) => circ(x, y - s, s, '#b8324f') + circ(x - s * 0.35, y - s * 1.35, s * 0.3, '#e58a93', op(0.8)) + path(`M${x - s * 0.3} ${y - s * 1.85}l${s * 0.1} ${-s * 0.5}l${s * 0.2} ${s * 0.25}l${s * 0.2} ${-s * 0.25}l${s * 0.1} ${s * 0.5}Z`, '#8a2238');

function pendant(r: Room, x: number, z: number, c: string, drop = 0.55) {
  const p = r.P(x, H, z), k = p[2]! / 100;
  return line(p, [p[0], p[1] + drop * 100 * k], '#5a4a55', 2.6) + move(p[0], p[1] + drop * 100 * k, k, path('M-27 22Q-25 -1 0 -1Q25 -1 27 22Z', c) + path('M6 0Q25 2 27 22H12Z', shade(c, 0.2)) + ell(0, 22, 27, 5, '#fff3cf') + rect(-4, -7, 8, 8, shade(c, 0.4)));
}

export function living(seed: number) {
  const R = rng(`living${seed}`), h = homeOf(seed, Math.floor(seed / 6)), kind = seed % 3, r = room(R.num(-0.15, 0.3), R.num(1.1, 1.26)), curtain = R.pick([h.soft, light(h.accent, 0.55), light(h.pop, 0.6)]);
  const win = sideWindow(r, h, 1.5, 3.1, curtain), leaf = R.pick(['#6f9350', '#5e8c55', '#86a05a']);
  let o = OUT + shell(R, r, h) + win.wall;
  if (kind === 0) { // divan orqa devorda
    o += r.q([[L, 0.1, D], [L + W, 0.1, D], [L + W, 1.05, D], [L, 1.05, D]], mix(h.wall, h.accent, 0.2)) + r.q([[L, 1.05, D], [L + W, 1.05, D], [L + W, 1.09, D], [L, 1.09, D]], light(h.wall, 0.6));
    o += picture(R, r, h, -0.85, 2.2, 58, 78, seed) + picture(R, r, h, -0.08, 2.2, 58, 78, seed + 1) + picture(R, r, h, 0.69, 2.2, 58, 78, seed + 2) + airCon(r, 1.4);
    o += rug(r, h, -1.5, 1.1, 3.2, 1.7, seed) + win.floor + r.at(0.1, 0, 3.35, sofa(h, 236, R.pick([h.accent, h.pop, shade(h.soft, 0.06)]))) + r.at(1.72, 0, 3.4, floorLamp(h.soft, h.wood)) + plant(R, r, -1.78, 3.5, 62, leaf, h.pop);
  } else if (kind === 1) { // katta deraza, televizor o'ngda
    o += bigWindow(R, r, h, -1.35, 2.2, 0.55, 2.35, curtain) + airCon(r, 1.32);
    o += rug(r, h, -1.5, 0.9, 3, 1.9, seed) + win.floor;
    o += r.box(1.82, 0.12, 2.1, 0.46, 0.4, 1.75, h.wood) + r.q([[2.24, 0.68, 2.25], [2.24, 1.5, 2.25], [2.24, 1.5, 3.65], [2.24, 0.68, 3.65]], '#2f2a3a') + r.q([[2.23, 0.72, 2.3], [2.23, 1.46, 2.3], [2.23, 1.46, 3.6], [2.23, 0.72, 3.6]], '#57607c') + r.q([[2.23, 0.9, 2.3], [2.23, 1.46, 2.3], [2.23, 1.46, 2.9], [2.23, 1.1, 2.7]], '#ffffff', op(0.12));
    o += plant(R, r, 1.3, 3.7, 70, leaf, h.soft) + r.at(-0.35, 0, 3.0, sofa(h, 190, h.accent));
  } else { // mehmonxona: xontaxta va ko'rpachalar, devorda tokchalar
    for (const x of [-1.45, -0.35, 0.75]) {
      const a = r.P(x, 2.15, D), w = 0.8 * r.f, hh = 1.15 * r.f, in_ = mix(h.wall, h.accent, 0.42);
      o += path(`M${a[0]} ${a[1] + hh}V${a[1] + w * 0.42}Q${a[0]} ${a[1] + w * 0.08} ${a[0] + w / 2} ${a[1] - w * 0.1}Q${a[0] + w} ${a[1] + w * 0.08} ${a[0] + w} ${a[1] + w * 0.42}V${a[1] + hh}Z`, in_, `stroke="${light(h.wall, 0.7)}" stroke-width="12"`) + path(`M${a[0] + 6} ${a[1] + hh}V${a[1] + w * 0.42}Q${a[0] + 8} ${a[1] + w * 0.1} ${a[0] + w / 2} ${a[1] - w * 0.06}L${a[0] + w / 2} ${a[1] + w * 0.05}Q${a[0] + w * 0.16} ${a[1] + w * 0.16} ${a[0] + w * 0.14} ${a[1] + hh}Z`, '#33214d', op(0.16));
      o += [0.5, 0.98].map((t, i) => { const y = a[1] + hh * t, b = a[0] + w * 0.5; return rect(a[0] + 6, y, w - 12, 8, light(h.wood, 0.15)) + (i === (x < 0 ? 0 : 1) ? ell(b, y - w * 0.2, w * 0.21, w * 0.21, '#f4efe6') + ell(b, y - w * 0.2, w * 0.15, w * 0.15, h.pop) + ell(b, y - w * 0.2, w * 0.07, w * 0.07, '#f4efe6') + piala(b - w * 0.33, y, w * 0.1, day) : teapot(b, y, w * 0.2, day, h.accent) + piala(b + w * 0.34, y, w * 0.1, day)); }).join('');
    }
    o += rug(r, h, -1.9, 0.5, 3.8, 3.0, seed) + win.floor;
    const k1 = h.accent, k2 = h.pop, stripes = (x: number, z: number, w: number, d: number, c: string) => r.box(x, 0, z, w, 0.12, d, c) + times(Math.floor(w > d ? w / 0.3 : d / 0.3), (i) => w > d ? r.q([[x + 0.1 + i * 0.3, 0.121, z], [x + 0.2 + i * 0.3, 0.121, z], [x + 0.2 + i * 0.3, 0.121, z + d], [x + 0.1 + i * 0.3, 0.121, z + d]], i % 2 ? h.soft : light(c, 0.45), op(0.85)) : r.q([[x, 0.121, z + 0.1 + i * 0.3], [x + w, 0.121, z + 0.1 + i * 0.3], [x + w, 0.121, z + 0.2 + i * 0.3], [x, 0.121, z + 0.2 + i * 0.3]], i % 2 ? h.soft : light(c, 0.45), op(0.85)));
    o += stripes(-1.5, 2.75, 3, 0.62, k1) + times(4, (i) => r.at(-1.1 + i * 0.74, 0.12, 3.3, rr(-30, -36, 60, 38, 13, i % 2 ? h.soft : k2) + rr(-24, -33, 44, 8, 4, '#ffffff', op(0.3)))) + stripes(-1.72, 1.25, 0.6, 1.45, k2) + stripes(1.12, 1.25, 0.6, 1.45, k2);
    o += r.shadow(0, 1.45, 1.8, 0.9) + r.box(-0.85, 0.28, 1.45, 1.7, 0.07, 0.95, h.wood) + [[-0.8, 1.48], [0.72, 1.48]].map(([x, z]) => r.box(x!, 0, z!, 0.08, 0.28, 0.08, h.wood)).join('') + r.q([[-0.35, 0.355, 1.45], [0.35, 0.355, 1.45], [0.35, 0.355, 2.4], [-0.35, 0.355, 2.4]], light(h.soft, 0.6)) + r.q([[-0.35, 0.35, 1.45], [0.35, 0.35, 1.45], [0.35, 0.2, 1.44], [-0.35, 0.2, 1.44]], light(h.soft, 0.4));
    o += r.at(0, 0.35, 1.85, ell(0, 0, 30, 8, '#f4efe6') + ell(0, -2, 24, 6, h.pop) + pomegranate(-10, -2, 9) + pomegranate(10, -2, 8) + pomegranate(0, -9, 9)) + r.at(-0.58, 0.35, 1.7, teapot(0, 0, 21, day, h.accent)) + r.at(0.48, 0.35, 1.62, piala(0, 0, 9, day, h.accent) + piala(22, -8, 8, day, h.accent)) + r.at(0.56, 0.35, 2.05, ell(0, 0, 20, 6, '#d98f4b') + ell(0, -2, 10, 2.6, '#f3c88c'));
    o += pendant(r, 0, 2.2, h.soft, 0.4);
    return done(o, seed);
  }
  // jurnal stoli va mayda buyumlar
  o += r.shadow(0.1, 1.55, 1.2, 0.6) + [[-0.4, 1.6], [0.52, 1.6], [-0.4, 2.05], [0.52, 2.05]].map(([x, z]) => r.box(x!, 0, z!, 0.05, 0.36, 0.05, shade(h.wood, 0.2))).join('') + r.box(-0.48, 0.36, 1.55, 1.1, 0.06, 0.6, h.wood);
  o += r.at(-0.2, 0.42, 1.8, teapot(0, 0, 17, day, h.pop)) + r.at(0.1, 0.42, 1.7, piala(0, 0, 8, day, h.pop)) + r.at(0.4, 0.42, 1.85, rect(-17, -5, 34, 5, h.accent) + rect(-15, -9, 30, 4, h.soft) + rect(-16, -13, 31, 4, h.pop));
  return done(o + (kind ? pendant(r, 0.75, 2.3, h.accent, 0.35) : ''), seed >> 1);
}

export function kitchen(seed: number) {
  const R = rng(`kitchen${seed}`), h = homeOf(seed * 5 + 1, Math.floor(seed / 6) * 3), r = room(R.num(-0.2, 0.25), R.num(1.1, 1.24), 1.45), front = D - 0.62;
  const low = R.pick([h.accent, h.pop, mix(h.accent, h.wood, 0.3)]), up = R.pick([light(low, 0.82), light(h.soft, 0.5), '#f7f2ea']), top = R.pick(['#e9e2da', '#cdb79f', '#5a5263']), metal = '#c9c6d0';
  const win = sideWindow(r, h, 0.9, 2.3, light(h.soft, 0.3)), xs = [-1.95, -1.4, -0.85, -0.25, 0.35, 0.95], end = 1.5;
  let o = OUT + shell(R, r, h, seed % 2 === 0) + win.wall;
  // fartuk: koshin
  const a = r.P(-1.95, 1.48, D), b = r.P(end, 0.9, D), cell = (b[0] - a[0]) / 26, rows = Math.ceil((b[1] - a[1]) / cell);
  o += rect(a[0], a[1], b[0] - a[0], b[1] - a[1], '#f6f1ea') + times(26 * rows, (i) => { const x = a[0] + (i % 26) * cell, y = a[1] + Math.floor(i / 26) * cell, t = (i % 26) + Math.floor(i / 26); return seed % 3 === 0 ? path(`M${x + cell / 2} ${y + 2}L${x + cell - 2} ${y + cell / 2}L${x + cell / 2} ${y + cell - 2}L${x + 2} ${y + cell / 2}Z`, t % 2 ? light(low, 0.5) : light(h.soft, 0.1)) : seed % 3 === 1 ? rect(x + 1.2, y + 1.2, cell - 2.4, cell - 2.4, t % 2 ? light(low, 0.7) : light(h.soft, 0.6)) : rr(x + 1, y + 1, cell - 2, cell - 2, cell / 2, light(low, R.num(0.45, 0.8))); });
  // ustki shkaflar, o'rtada oshxona derazasi
  o += bigWindow(R, r, h, -0.72, 1.12, 1.22, 2.3, light(h.soft, 0.4));
  const cab = (x: number, w: number) => r.box(x, 1.5, D - 0.36, w, 0.82, 0.36, up) + r.at(x, 2.32, D - 0.36, rr(4, 5, w * 100 - 8, 72, 3, shade(up, 0.05), `stroke="${shade(up, 0.2)}" stroke-width="1.6"`) + rr(w * 100 - 14, 58, 4, 14, 2, shade(h.wood, 0.1)));
  o += cab(-2.0, 0.5) + cab(-1.5, 0.5) + cab(0.75, 0.2 + 0.0);
  // pechka, qopqoq, tokcha
  const hood = r.P(0.95, 2.4, D - 0.3), hk = hood[2]! / 100;
  o += move(hood[0], hood[1], hk, rect(14, -30, 24, 66, shade(metal, 0.05)) + path('M10 36h32l18 34h-68Z', metal) + path('M34 36h8l18 34h-14Z', shade(metal, 0.2)) + rect(-8, 70, 68, 7, shade(metal, 0.28)));
  // pastki qator
  o += r.box(-2.02, 0.1, front, end + 2.02, 0.78, 0.62, low) + r.q([[-2.02, 0, front + 0.05], [end, 0, front + 0.05], [end, 0.1, front + 0.05], [-2.02, 0.1, front + 0.05]], shade(low, 0.5));
  for (const [i, x] of xs.entries()) {
    const w = i === 5 ? 0.55 : xs[i + 1]! - x;
    if (i === 5) o += r.at(x, 0.86, front, rect(1, 0, 54, 72, shade(metal, 0.12)) + rect(1, 0, 54, 14, shade(metal, 0.26)) + times(4, (k) => circ(10 + k * 12, 7, 3, '#f4f1ee')) + rr(7, 22, 42, 34, 4, '#3a3446') + poly([[14, 24], [28, 24], [18, 54], [8, 54]], '#ffffff', op(0.14)) + rr(7, 16, 42, 3.4, 1.7, '#f4f1ee') + (R.chance(0.6) ? rect(18, 18, 19, 30, h.soft) + rect(18, 40, 19, 3, h.accent) + rect(18, 45, 19, 1.6, h.accent) : ''));
    else if (i === 1) o += r.at(x, 0.86, front, times(3, (k) => rr(3, 2 + k * 24, w * 100 - 6, 21, 2, light(low, 0.06), `stroke="${shade(low, 0.2)}" stroke-width="1.4"`) + rr(w * 50 - 9, 7 + k * 24, 18, 3, 1.5, light(h.soft, 0.4))));
    else o += r.at(x, 0.86, front, rr(3, 2, w * 100 - 6, 70, 2, light(low, 0.06), `stroke="${shade(low, 0.2)}" stroke-width="1.4"`) + rr(i % 2 ? 8 : w * 100 - 11, 8, 3, 17, 1.5, light(h.soft, 0.4)));
  }
  o += r.box(-2.04, 0.88, front - 0.03, end + 2.06, 0.05, 0.66, top);
  const on = (x: number, z: number, s: string) => r.at(x, 0.93, front + z, s);
  // ustidagi buyumlar
  o += on(-0.38, 0.5, stroke('M0 0V-26Q0 -34 9 -34Q18 -34 18 -24', shade(metal, 0.2), 4)) + on(-0.36, 0.24, ell(8, 0, 28, 4.5, shade(metal, 0.3)) + ell(8, 1, 23, 3, shade(metal, 0.5)));
  o += on(1.08, 0.3, ell(0, 0, 15, 3.4, '#3a3446') + ell(30, 0, 13, 3, '#3a3446')) + on(1.08, 0.3, path('M-13 -2Q-17 -24 0 -25Q17 -24 13 -2Z', h.pop === low ? h.accent : h.pop) + path('M4 -25Q17 -23 13 -2H3Z', '#33214d', op(0.2)) + path('M-13 -10Q-24 -14 -24 -22L-20 -23Q-18 -17 -12 -17Z', h.pop === low ? h.accent : h.pop) + stroke('M-9 -24Q0 -40 9 -24', '#3a3446', 3) + circ(0, -26, 2.6, '#3a3446') + stroke('M-24 -28q-4 -6 0 -11q4 -5 0 -11', '#ffffff', 2.4, op(0.85)));
  o += on(1.37, 0.34, rect(-14, -17, 28, 15, metal) + rect(4, -17, 10, 15, shade(metal, 0.2)) + rr(-16, -19, 32, 4, 2, shade(metal, 0.1)) + rr(-20, -13, 5, 3, 1.5, '#3a3446') + rr(15, -13, 5, 3, 1.5, '#3a3446') + circ(0, -20, 2.4, '#3a3446'));
  o += on(-1.78, 0.3, rect(-9, -24, 18, 24, light(h.soft, 0.2)) + rect(-10, -27, 20, 5, h.wood) + rect(13, -19, 15, 19, light(h.pop, 0.3)) + rect(12, -22, 17, 4, h.wood)) + on(-1.12, 0.34, rr(-17, -38, 32, 38, 4, light(h.wood, 0.25)) + circ(-1, -32, 2.4, shade(h.wood, 0.3)) + rr(-9, -24, 30, 24, 4, h.wood)) + on(0.12, 0.36, path('M-7 0L-9 -17H9L7 0Z', '#f4efe6') + path(blob(R, 0, -25, 13, 10, 9, 0.2), '#6f9350') + path(blob(R, -3, -28, 7, 5, 8, 0.2), '#8fb062'));
  // muzlatkich
  o += r.shadow(1.9, front - 0.1, 0.7, 0.6) + r.box(1.56, 0.04, front - 0.05, 0.68, 1.86, 0.66, seed % 2 ? '#e6e4ea' : light(h.pop, 0.55)) + r.at(1.56, 1.9, front - 0.05, rect(0, 62, 68, 2.4, '#8d8896') + rr(6, 34, 3.4, 22, 1.7, '#8d8896') + rr(6, 72, 3.4, 30, 1.7, '#8d8896') + rect(30, 16, 14, 11, h.accent) + rect(47, 22, 11, 14, '#f3c27b') + rect(34, 78, 17, 20, '#fffaf0') + [82, 86, 90].map((y) => rect(37, y, 11, 1.4, '#a9a3b5')).join('') + circ(42, 78, 2.2, h.pop));
  o += win.floor;
  // stol
  const tz = 0.75, tw = 1.9, tx = -0.95 + R.num(-0.15, 0.25), cloth = R.chance(0.6), cc = light(h.soft, 0.55), chair = (x: number, z: number) => r.at(x, 0, z, ell(4, 0, 27, 5, '#33214d', op(0.2)) + [[-18, 0], [15, 0]].map(([k]) => rect(k!, -46, 4, 46, shade(h.wood, 0.28))).join('') + rr(-21, -50, 43, 7, 3, light(h.wood, 0.1)) + [[-19], [16]].map(([k]) => rect(k!, -94, 4.4, 46, h.wood)).join('') + [-90, -78, -66].map((y) => rr(-19, y, 39, 6, 3, light(h.wood, 0.06))).join(''));
  o += chair(tx + 0.5, tz + 1.05) + chair(tx + 1.4, tz + 1.05) + r.shadow(tx + tw / 2, tz, tw, 0.9, 0.22) + [[tx + 0.06, tz + 0.75], [tx + tw - 0.12, tz + 0.75], [tx + 0.04, tz + 0.04], [tx + tw - 0.12, tz + 0.04]].map(([x, z]) => r.box(x!, 0, z!, 0.08, 0.72, 0.08, h.wood)).join('') + r.box(tx, 0.72, tz, tw, 0.05, 0.9, h.wood);
  if (cloth) {
    o += r.q([[tx - 0.02, 0.775, tz - 0.02], [tx + tw + 0.02, 0.775, tz - 0.02], [tx + tw + 0.02, 0.775, tz + 0.92], [tx - 0.02, 0.775, tz + 0.92]], light(cc, 0.5)) + r.q([[tx - 0.02, 0.775, tz - 0.02], [tx + tw + 0.02, 0.775, tz - 0.02], [tx + tw + 0.02, 0.52, tz - 0.03], [tx - 0.02, 0.52, tz - 0.03]], cc) + r.q([[tx - 0.02, 0.58, tz - 0.03], [tx + tw + 0.02, 0.58, tz - 0.03], [tx + tw + 0.02, 0.555, tz - 0.03], [tx - 0.02, 0.555, tz - 0.03]], h.accent);
    o += times(15, (i) => { const p = r.P(tx + 0.08 + i * 0.125, 0.67, tz - 0.03), s = p[2]! * 0.024; return path(`M${p[0]} ${p[1] - s}L${p[0] + s} ${p[1]}L${p[0]} ${p[1] + s}L${p[0] - s} ${p[1]}Z`, i % 2 ? h.accent : h.pop); });
  }
  const set = (x: number, z: number, s: string) => r.at(tx + x, 0.78, tz + z, s);
  o += set(0.95, 0.5, ell(4, 1, 30, 7, '#33214d', op(0.16)) + pomegranate(-12, -6, 9) + pomegranate(10, -6, 9) + pomegranate(0, -13, 9) + path('M-27 -12h54q-3 14 -17 14h-20q-14 0 -17 -14Z', h.pop) + path('M8 -12h19q-3 14 -17 14h-6Z', shade(h.pop, 0.18)));
  o += set(0.42, 0.34, ell(3, 1, 24, 6, '#33214d', op(0.14)) + ell(0, -2, 23, 7, '#cf8542') + ell(0, -4, 20, 5, '#e6a865') + ell(0, -4.4, 9, 2.2, '#c98445') + times(6, (i) => circ(-12 + i * 5, -5 + (i % 2) * 2, 0.8, '#fff3d8'))) + set(1.45, 0.42, teapot(0, 0, 20, day, h.accent)) + set(1.2, 0.2, piala(0, 0, 8.5, day, h.accent)) + set(0.75, 0.16, piala(0, 0, 8.5, day, h.accent));
  return done(o + (seed % 3 ? pendant(r, tx + tw / 2, 1.6, h.accent, 0.34) : ''), seed);
}

export function bedroom(seed: number) {
  const R = rng(`bedroom${seed}`), h = homeOf(seed * 5 + 2, Math.floor(seed / 6) * 2), r = room(R.num(0, 0.35), R.num(1.12, 1.28), 1.75), cover = R.pick([h.accent, h.pop, h.soft]), alt = cover === h.soft ? h.accent : h.soft, curtain = light(R.pick([h.soft, h.accent, h.pop]), 0.45);
  const win = sideWindow(r, h, 1.3, 2.9, curtain), bx = -0.85, bw = 1.75, z0 = 1.75, z1 = 3.85;
  let o = OUT + shell(R, r, h) + win.wall;
  if (seed % 3 === 1) { // rangli devor va yarim doira naqsh
    const c = r.P(bx + bw / 2, 0.9, D); o += `<defs>${clip('bw', rect(r.P(L, 0, D)[0], r.P(0, H - 0.1, D)[1], W * r.f, H * r.f, '#000'))}</defs>` + g(circ(c[0], c[1], 1.5 * r.f, mix(h.wall, h.accent, 0.24)) + circ(c[0], c[1], 1.1 * r.f, mix(h.wall, h.soft, 0.6)), 'clip-path="url(#bw)"') + r.q([[L, 0, D], [L + W, 0, D], [L + W, 0.1, D], [L, 0.1, D]], light(h.wall, 0.75));
  } else if (seed % 3 === 2) o += times(19, (i) => r.q([[L + i * 0.25, 0.1, D], [L + 0.1 + i * 0.25, 0.1, D], [L + 0.1 + i * 0.25, H - 0.1, D], [L + i * 0.25, H - 0.1, D]], light(h.wall, 0.35), op(0.6)));
  else o += picture(R, r, h, -0.55, 2.3, 110, 62, seed);
  // shkaf o'ngda
  o += r.q([[1.75, 0, 1.1], [1.75, 0, 3.95], [2.3, 0, 3.95], [2.3, 0, 1.1]], '#33214d', op(0.2)) + r.box(1.72, 0.02, 1.7, 0.6, 2.3, 2.25, light(h.wood, 0.28));
  for (const z of [2.27, 2.83, 3.39]) o += line(r.P(1.72, 0.06, z), r.P(1.72, 2.28, z), shade(h.wood, 0.1), 2.4);
  for (const z of [2.2, 2.34, 3.32, 3.46]) o += line(r.P(1.72, 1.0, z), r.P(1.72, 1.2, z), shade(h.wood, 0.3), 4.5);
  o += r.q([[1.715, 0.16, 2.87], [1.715, 2.18, 2.87], [1.715, 2.18, 3.34], [1.715, 0.16, 3.34]], '#cfe0e4') + r.q([[1.715, 1.2, 2.87], [1.715, 2.18, 2.87], [1.715, 2.18, 3.1], [1.715, 1.5, 2.95]], '#ffffff', op(0.45)) + r.box(1.78, 2.32, 2.2, 0.5, 0.22, 0.7, h.pop);
  o += rug(r, h, bx - 0.45, 0.75, bw + 0.9, 1.9, seed + 1) + win.floor;
  // tumbochkalar va chiroqlar
  for (const x of [bx - 0.62, bx + bw + 0.12]) {
    o += r.shadow(x + 0.22, 3.35, 0.5, 0.4) + r.box(x, 0.12, 3.4, 0.48, 0.4, 0.45, h.wood) + r.at(x, 0.52, 3.4, rr(4, 6, 40, 13, 2, light(h.wood, 0.12)) + rr(4, 22, 40, 13, 2, light(h.wood, 0.12)) + circ(24, 12, 2, h.soft) + circ(24, 28, 2, h.soft) + rect(4, 40, 4, 12, shade(h.wood, 0.3)) + rect(40, 40, 4, 12, shade(h.wood, 0.3)));
    const p = r.P(x + 0.24, 0.86, 3.6); o += circ(p[0], p[1], 120, '#fff0c0', op(0.28)) + r.at(x + 0.24, 0.52, 3.6, ell(0, 0, 9, 2, shade(h.pop, 0.2)) + path('M-6 -1Q-12 -14 0 -20Q12 -14 6 -1Z', h.pop) + path('M-9 -42h18l7 20h-32Z', '#fff3d6') + path('M2 -42h7l7 20h-11Z', '#f3dcae'));
  }
  o += r.at(bx - 0.5, 0.52, 3.46, rect(0, -4, 13, 4, h.accent) + rect(1, -7, 11, 3, h.soft));
  // karavot
  const head = seed % 2 ? shade(cover, 0.12) : h.wood;
  o += r.at(bx + bw / 2, 0, z1 + 0.1, rr(-bw * 50 - 5, -118, bw * 100 + 10, 100, seed % 2 ? 20 : 5, head) + (seed % 2 ? times(5, (i) => rr(-bw * 50 + i * bw * 20 + 1, -112, bw * 20 - 2, 60, 9, light(head, 0.1))) : times(9, (i) => rect(-bw * 50 + 6 + i * 19, -110, 3, 60, shade(head, 0.16)))));
  o += r.q([[bx, 0, z0], [bx + bw + 0.45, 0, z0 - 0.05], [bx + bw + 0.45, 0, z1], [bx, 0, z1]], '#33214d', op(0.26)) + [[bx + 0.04, z0 + 0.05], [bx + bw - 0.14, z0 + 0.05]].map(([x, z]) => r.box(x!, 0, z!, 0.1, 0.14, 0.1, shade(h.wood, 0.2))).join('') + r.box(bx, 0.12, z0, bw, 0.18, z1 - z0, h.wood) + r.box(bx + 0.03, 0.3, z0 + 0.03, bw - 0.06, 0.2, z1 - z0 - 0.06, '#f7f1ea');
  // ko'rpa
  const q0 = z0 - 0.02, qz = 3.05, y = 0.53, ex = 0.06;
  o += r.q([[bx - ex, 0.2, q0], [bx + bw + ex, 0.2, q0], [bx + bw + ex, y, q0], [bx - ex, y, q0]], shade(cover, 0.14)) + r.q([[bx - ex, y, q0], [bx + bw + ex, y, q0], [bx + bw + ex, y, qz], [bx - ex, y, qz]], light(cover, 0.1));
  const nx = 6, nz = 4;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { // qurama naqsh
    const w = (bw + ex * 2) / nx, d = (qz - q0) / nz, x = bx - ex + i * w, z = q0 + j * d, m: [number, number, number] = [x + w / 2, y + 0.002, z + d / 2], t = (i + j + seed) % 2;
    if (seed % 2 === 0) o += r.q([[x, y, z], [x + w, y, z], m], t ? alt : light(alt, 0.45)) + r.q([[x, y, z + d], [x + w, y, z + d], m], t ? light(cover, 0.5) : alt);
    else o += line(r.P(x, y, q0), r.P(x, y, qz), shade(cover, 0.14), 2) + line(r.P(bx - ex, y, z), r.P(bx + bw + ex, y, z), shade(cover, 0.14), 2);
  }
  o += times(6, (i) => line(r.P(bx + 0.14 + i * 0.32, y, q0), r.P(bx + 0.12 + i * 0.32, 0.22, q0), shade(cover, 0.28), 2, op(0.7)));
  o += r.q([[bx - ex, y + 0.02, qz - 0.02], [bx + bw + ex, y + 0.02, qz - 0.02], [bx + bw + ex, y + 0.02, qz + 0.2], [bx - ex, y + 0.02, qz + 0.2]], '#fffaf2') + r.q([[bx - ex, y - 0.02, qz - 0.02], [bx + bw + ex, y - 0.02, qz - 0.02], [bx + bw + ex, y + 0.02, qz - 0.02], [bx - ex, y + 0.02, qz - 0.02]], shade('#fffaf2', 0.16));
  // yostiqlar
  for (const [x, s] of [[bx + 0.46, 1], [bx + bw - 0.46, 1]] as const) o += r.at(x, y, 3.5, path(`M${-37 * s} 2Q-44 -14 -36 -32Q0 -42 36 -32Q44 -14 37 2Q0 8 ${-37 * s} 2Z`, '#fffaf2') + path('M8 -38Q28 -37 36 -32Q44 -14 37 2Q22 5 8 5Q22 -16 8 -38Z', '#e4d9dc') + stroke('M-28 -24Q-12 -18 -2 -24', '#d9cdd2', 1.8));
  o += r.at(bx + bw / 2, y, 3.28, path('M-25 2Q-30 -12 -24 -24Q0 -31 24 -24Q30 -12 25 2Q0 7 -25 2Z', alt) + path('M6 -28Q18 -27 24 -24Q30 -12 25 2Q15 4 6 5Q15 -12 6 -28Z', shade(alt, 0.14)) + path('M-8 -11L0 -19L8 -11L0 -3Z', light(alt, 0.55)));
  // shippak va gul
  o += r.at(bx - 0.28, 0, 1.2, [0, 13].map((x) => ell(x, 0, 5, 9, h.accent, 'transform="rotate(8)"') + ell(x, -3, 4, 4, light(h.accent, 0.4))).join('')) + plant(R, r, -1.98, 3.55, 54, R.pick(['#6f9350', '#5e8c55']), h.soft);
  return done(o + (seed % 3 ? pendant(r, bx + bw / 2, 2.6, light(h.soft, 0.3), 0.26) : ''), seed >> 1);
}

export function office(seed: number) {
  const R = rng(`office${seed}`), h = HOMES[(seed * 2 + 3) % HOMES.length]!, r = room(R.num(-0.2, 0.2), R.num(1.02, 1.14), 1.6), win = sideWindow(r, h, 0.6, 3.2, light(h.soft, 0.6));
  let o = OUT + shell(R, r, { ...h, floor: mix(h.floor, '#c9c3cc', 0.5) }, seed % 2 === 1) + win.wall + bigWindow(R, r, h, -1.6, 2.5, 0.75, 2.35, light(h.soft, 0.6));
  // tokchali devor o'ngda
  const sx = 1.15; o += r.box(sx, 0.02, 3.6, 1.05, 2.1, 0.4, h.wood) + times(5, (i) => r.q([[sx + 0.05, 0.1 + i * 0.4, 3.599], [sx + 1, 0.1 + i * 0.4, 3.599], [sx + 1, 0.44 + i * 0.4, 3.599], [sx + 0.05, 0.44 + i * 0.4, 3.599]], shade(h.wood, 0.34)) + r.at(sx + 0.08, 0.1 + i * 0.4, 3.62, times(8, (k) => { const hh = R.num(20, 30); return R.chance(0.85) ? rect(k * 11, -hh, R.num(6, 10), hh, R.pick([h.accent, h.soft, h.pop, '#f4efe6', light(h.accent, 0.5)])) : ''; })));
  o += win.floor;
  const chair = (x: number, z: number, c: string) => r.at(x, 0, z, ell(4, 0, 30, 6, '#33214d', op(0.2)) + stroke('M0 -40V-10M-20 -3L0 -11L20 -3M0 -11V-1', '#4b4658', 4) + rr(-23, -48, 46, 10, 5, c) + rr(-20, -98, 40, 44, 10, shade(c, 0.08)) + rr(-15, -94, 28, 8, 4, light(c, 0.35), op(0.7)));
  const desk = (x: number, z: number, w: number) => r.shadow(x + w / 2, z, w, 0.7) + chair(x + w * 0.5, z + 0.85, h.accent) + [[x + 0.04, z + 0.6], [x + w - 0.1, z + 0.6], [x + 0.04, z + 0.04], [x + w - 0.1, z + 0.04]].map(([a, b]) => r.box(a!, 0, b!, 0.06, 0.71, 0.06, '#4b4658')).join('') + r.box(x, 0.71, z, w, 0.05, 0.7, light(h.wood, 0.3))
    + r.at(x + w * 0.5, 0.76, z + 0.35, rr(-29, -43, 58, 35, 3, '#3a3446') + rr(-26, -40, 52, 29, 2, '#8fa9c9') + poly([[-10, -40], [4, -40], [-8, -11], [-22, -11]], '#ffffff', op(0.22)) + rect(-3, -8, 6, 6, '#3a3446') + rr(-13, -3, 26, 3, 1.5, '#3a3446')) + r.at(x + 0.22, 0.76, z + 0.3, path('M-5 0L-6 -10H6L5 0Z', h.pop) + path('M-4 -10L-10 -24L-2 -12L2 -28L4 -12L11 -22L5 -10Z', '#6f9350')) + r.at(x + w - 0.24, 0.76, z + 0.2, rect(-12, -4, 24, 4, h.soft) + rect(-10, -7, 21, 3, h.accent));
  o += desk(-1.75, 2.35, 1.5) + desk(0.0, 2.35, 1.3) + desk(-0.95, 0.75, 1.7) + plant(R, r, 1.85, 3.0, 66, '#5e8c55', h.pop);
  return done(o + [-1.1, 0.1, 1.2].map((x) => pendant(r, x, 2.0, R.pick([h.accent, h.pop]), 0.4)).join(''), seed);
}

type Cell = { k: 'L' | 'K' | 'B' | 'W' | 'H' | 'S' | 'Z'; x: number; y: number; w: number; h: number };
const C = (k: Cell['k'], x: number, y: number, w: number, h: number): Cell => ({ k, x, y, w, h });
const PLANS: Cell[][] = [
  [C('Z', 0, 0, 8.6, 5), C('S', 0, 5, 2.8, 2.6), C('W', 2.8, 5, 2, 2.6), C('H', 4.8, 5, 3.8, 2.6)], // tijorat
  [C('L', 0, 0, 4.6, 4.2), C('K', 4.6, 0, 3.2, 4.2), C('W', 0, 4.2, 2.4, 2.2), C('H', 2.4, 4.2, 5.4, 2.2)],
  [C('L', 0, 0, 4.6, 4.2), C('K', 4.6, 0, 2.8, 4.2), C('B', 7.4, 0, 3.4, 4.2), C('W', 0, 4.2, 2.4, 2.2), C('H', 2.4, 4.2, 6, 2.2), C('S', 8.4, 4.2, 2.4, 2.2)],
  [C('B', 0, 0, 3.6, 4.2), C('L', 3.6, 0, 4.6, 4.2), C('K', 8.2, 0, 3.2, 4.2), C('H', 0, 4.2, 11.4, 1.5), C('B', 0, 5.7, 4, 3.2), C('W', 4, 5.7, 2.4, 3.2), C('W', 6.4, 5.7, 1.9, 3.2), C('S', 8.3, 5.7, 3.1, 3.2)],
  [C('B', 0, 0, 3.6, 4.2), C('L', 3.6, 0, 4.8, 4.2), C('K', 8.4, 0, 3.4, 4.2), C('H', 0, 4.2, 11.8, 1.5), C('B', 0, 5.7, 3.9, 3.4), C('W', 3.9, 5.7, 2.2, 3.4), C('W', 6.1, 5.7, 1.9, 3.4), C('B', 8, 5.7, 3.8, 3.4)],
  [C('B', 0, 0, 3.4, 4.2), C('B', 3.4, 0, 3.4, 4.2), C('L', 6.8, 0, 4.8, 4.2), C('K', 11.6, 0, 3.2, 4.2), C('H', 0, 4.2, 14.8, 1.5), C('B', 0, 5.7, 4, 3.4), C('W', 4, 5.7, 2.4, 3.4), C('W', 6.4, 5.7, 2, 3.4), C('B', 8.4, 5.7, 3.8, 3.4), C('S', 12.2, 5.7, 2.6, 3.4)],
];

/** Uy rejasi. rooms — xonalar soni (0 — tijorat binosi); xonalar 1 dan rooms gacha raqamlangan. */
export function plan(rooms: number, seed: number) {
  const R = rng(`plan${rooms}-${seed}`), src = PLANS[rooms]!, tw = Math.max(...src.map((c) => c.x + c.w)), th = Math.max(...src.map((c) => c.y + c.h));
  const cells = src.map((c) => (seed % 2 ? { ...c, x: tw - c.x - c.w } : c)), dark = seed % 3 === 2, h = HOMES[(seed * 2 + rooms) % HOMES.length]!;
  const paper = dark ? '#2f3a63' : ['#f7f1e6', '#ece8f3'][seed % 3]!, ink = dark ? '#f3ecdf' : '#3a2f4a', thin = dark ? '#b9c0dd' : '#7a6f8c', S = Math.min(1330 / tw, 900 / (th + 1.1)), ox = 800 - tw * S / 2, oy = 620 - (th - 1.1) * S / 2;
  const X = (v: number) => ox + v * S, Y = (v: number) => oy + v * S;
  const tint = { L: h.soft, K: light(h.pop, 0.5), B: light(h.accent, 0.62), W: '#bcdbe2', H: light(h.floor, 0.62), S: light(h.wood, 0.6), Z: light(h.soft, 0.3) };
  let o = rect(0, 0, 1600, 1200, paper) + times(41, (i) => line([i * 40, 0], [i * 40, 1200], dark ? '#3c4874' : shade(paper, 0.06), i % 5 ? 1 : 2.2)) + times(31, (i) => line([0, i * 40], [1600, i * 40], dark ? '#3c4874' : shade(paper, 0.06), i % 5 ? 1 : 2.2));
  o += rect(X(0) + 16, Y(0) + 20, tw * S, th * S, '#33214d', op(dark ? 0.35 : 0.18));
  const L1 = cells.find((c) => c.k === 'L');
  if (L1) o += rect(X(L1.x), Y(-1.15), L1.w * S, 1.15 * S, dark ? '#3c4874' : light(h.floor, 0.75)) + `<rect x="${X(L1.x)}" y="${Y(-1.15)}" width="${L1.w * S}" height="${1.15 * S}" fill="none" stroke="${ink}" stroke-width="5"/>` + times(3, (i) => circ(X(L1.x + 0.5 + i * 0.5), Y(-0.8), S * 0.17, '#7d9b4b') + circ(X(L1.x + 0.46 + i * 0.5), Y(-0.84), S * 0.08, '#a9c274'));
  const u = (v: number) => v * S, st = `stroke="${shade(thin, dark ? 0.5 : 0)}" stroke-width="2.6"`, white = dark ? '#e9e6f0' : '#fffdf8';
  let num = 0;
  for (const c of cells) {
    const x = X(c.x), y = Y(c.y), w = c.w * S, hh = c.h * S, f = dark ? mix(tint[c.k], '#3c4874', 0.72) : tint[c.k], up = c.y === 0, fy = (v: number, s: number) => up ? y + u(v) : y + hh - u(v) - u(s); // fy: tashqi devordan
    o += rect(x, y, w, hh, f);
    if (c.k === 'L' || c.k === 'B' || c.k === 'S') o += times(Math.floor(c.h / 0.3), (i) => line([x, y + u(0.3 * (i + 1))], [x + w, y + u(0.3 * (i + 1))], shade(f, 0.07), 1.6));
    if (c.k === 'W' || c.k === 'K') { o += times(Math.floor(c.w / 0.4), (i) => line([x + u(0.4 * (i + 1)), y], [x + u(0.4 * (i + 1)), y + hh], shade(f, 0.08), 1.6)) + times(Math.floor(c.h / 0.4), (i) => line([x, y + u(0.4 * (i + 1))], [x + w, y + u(0.4 * (i + 1))], shade(f, 0.08), 1.6)); }
    const F = (a: number, b: number, ww: number, d: number, r: number, fill: string) => rr(x + u(a) + 5, fy(b, d) + 6, u(ww), u(d), u(r), '#33214d', op(0.14)) + rr(x + u(a), fy(b, d), u(ww), u(d), u(r), fill, st);
    if (c.k === 'L') o += F(c.w * 0.5 - 1.2, 1.55, 2.4, 1.5, 0.05, dark ? '#55608c' : light(h.accent, 0.3)) + F(c.w * 0.5 - 1.1, 2.95, 2.2, 0.85, 0.16, white) + F(c.w * 0.5 - 0.95, 2.95, 0.92, 0.6, 0.1, light(h.accent, 0.72)) + F(c.w * 0.5 + 0.03, 2.95, 0.92, 0.6, 0.1, light(h.accent, 0.72)) + F(c.w * 0.5 - 0.5, 1.95, 1, 0.55, 0.08, light(h.wood, 0.45)) + F(c.w * 0.5 - 0.9, 0.2, 1.8, 0.36, 0.04, light(h.wood, 0.25)) + F(0.18, 0.2, 0.42, 0.42, 0.21, '#7d9b4b');
    if (c.k === 'B') { const b = c.w > 3.5 ? 1.7 : 1.5, a = seed % 2 ? 0.2 : c.w - b - 0.75; const y0 = c.h < 4 ? 0.4 : 1; o += F(a + 0.25, y0, b, 2.05, 0.07, white) + F(a + 0.25, y0, b, 1.35, 0.07, light(h.pop, 0.35)) + [0.1, b / 2 + 0.05].map((k) => F(a + 0.25 + k, y0 + 1.55, b / 2 - 0.15, 0.4, 0.1, '#fffdf8')).join('') + F(a - 0.15 < 0.1 ? a + b + 0.3 : a - 0.2, y0 + 1.62, 0.4, 0.4, 0.05, light(h.wood, 0.35)); }
    if (c.k === 'K') o += F(0.12, 0.12, c.w - 0.24, 0.6, 0.03, white) + F(0.35, 0.2, 0.75, 0.44, 0.08, '#cfe0e4') + F(c.w - 1.1, 0.16, 0.6, 0.52, 0.03, '#57506a') + [0, 1, 2, 3].map((i) => circ(x + u(c.w - 0.95 + (i % 2) * 0.3), fy(0.3 + (i > 1 ? 0.24 : 0), 0), u(0.09), '#f0b45c')).join('') + F(c.w / 2 - 0.5, 1.75, 1, 1, 0.5, light(h.wood, 0.4)) + [[-0.85, 2.05], [0.45, 2.05], [-0.2, 1.4], [-0.2, 2.7]].map(([a, b]) => F(c.w / 2 + a!, b!, 0.4, 0.4, 0.12, light(h.soft, 0.4))).join('');
    if (c.k === 'W') o += (c.h > 2.6 ? F(0.2, 0.2, 0.8, 1.7, 0.14, white) + F(0.32, 0.34, 0.56, 1.4, 0.2, '#cfe6ec') : F(0.2, 0.2, 0.75, 0.75, 0.08, white) + F(0.3, 0.3, 0.55, 0.55, 0.2, '#cfe6ec')) + F(c.w - 0.62, 0.25, 0.42, 0.62, 0.2, white) + F(c.w - 0.68, 0.16, 0.54, 0.2, 0.04, white) + F(c.w - 0.72, 1.25, 0.55, 0.42, 0.1, white) + F(c.w - 0.6, 1.32, 0.32, 0.26, 0.12, '#cfe6ec');
    if (c.k === 'S') o += F(0.12, 0.15, c.w - 0.24, 0.5, 0.02, light(h.wood, 0.35)) + times(Math.floor((c.w - 0.3) / 0.5), (i) => F(0.2 + i * 0.5, 0.22, 0.38, 0.34, 0.02, [h.soft, light(h.pop, 0.4), light(h.accent, 0.5)][i % 3]!));
    if (c.k === 'Z') o += times(3, (i) => F(0.8 + i * 2.4, 1.0, 1.7, 0.6, 0.04, light(h.wood, 0.35)) + F(0.8 + i * 2.4, 2.1, 1.7, 0.6, 0.04, light(h.wood, 0.35))) + F(c.w - 2.9, 3.55, 2.4, 0.6, 0.1, light(h.accent, 0.4)) + F(c.w - 2.2, 4.25, 0.45, 0.45, 0.2, white);
  }
  // devorlar, keyin eshik va deraza o'yiqlari
  const wall = (x1: number, y1: number, x2: number, y2: number, w: number) => path(`M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}`, 'none', `stroke="${ink}" stroke-width="${w}" stroke-linecap="square"`);
  o += cells.map((c) => wall(c.x, c.y, c.x + c.w, c.y, 10) + wall(c.x, c.y + c.h, c.x + c.w, c.y + c.h, 10) + wall(c.x, c.y, c.x, c.y + c.h, 10) + wall(c.x + c.w, c.y, c.x + c.w, c.y + c.h, 10)).join('') + wall(0, 0, tw, 0, 20) + wall(0, th, tw, th, 20) + wall(0, 0, 0, th, 20) + wall(tw, 0, tw, th, 20);
  const hall = cells.find((c) => c.k === 'H')!, fillOf = (c: Cell) => dark ? mix(tint[c.k], '#3c4874', 0.72) : tint[c.k], leafW = 0.82;
  const door = (x: number, y: number, horiz: boolean, dir: number, fill: string) => horiz
    ? rect(X(x), Y(y) - 8, leafW * S, 16, fill) + path(`M${X(x)} ${Y(y)}V${Y(y + dir * leafW)}A${leafW * S} ${leafW * S} 0 0 ${dir < 0 ? 1 : 0} ${X(x + leafW)} ${Y(y)}Z`, white, `fill-opacity=".35" stroke="${thin}" stroke-width="2.4"`) + line([X(x), Y(y)], [X(x), Y(y + dir * leafW)], ink, 6)
    : rect(X(x) - 11, Y(y), 22, leafW * S, fill) + path(`M${X(x)} ${Y(y)}H${X(x + dir * leafW)}A${leafW * S} ${leafW * S} 0 0 ${dir < 0 ? 0 : 1} ${X(x)} ${Y(y + leafW)}Z`, white, `fill-opacity=".35" stroke="${thin}" stroke-width="2.4"`) + line([X(x), Y(y)], [X(x + dir * leafW), Y(y)], ink, 6);
  for (const c of cells) {
    if (c === hall) continue;
    const a = Math.max(c.x, hall.x), b = Math.min(c.x + c.w, hall.x + hall.w);
    if (b - a > leafW + 0.2 && (c.y + c.h === hall.y || c.y === hall.y + hall.h)) { const above = c.y < hall.y; o += door(seed % 2 ? a + 0.15 : b - leafW - 0.15, above ? hall.y : c.y, true, above ? -1 : 1, fillOf(c)); }
    else { const left = c.x < hall.x; o += door(left ? hall.x : c.x, hall.y + hall.h - leafW - 0.3, false, left ? -1 : 1, fillOf(c)); }
    if (!'LKBZ'.includes(c.k)) continue;
    const ww = Math.min(1.9, c.w * 0.5) * (c.k === 'Z' ? 2.4 : 1), wx = X(c.x + (c.w - ww) / 2), wy = Y(c.y === 0 ? 0 : th);
    o += rect(wx, wy - 11, ww * S, 22, white) + [-11, 0, 11].map((k) => line([wx, wy + k], [wx + ww * S, wy + k], ink, 2.6)).join('');
  }
  const ey = hall.y + hall.h / 2 - leafW / 2, side = seed % 2 ? 0 : tw;
  o += hall.x + hall.w === tw || hall.x === 0 ? door(side, ey, false, side ? -1 : 1, fillOf(hall)) : '';
  for (const c of cells) if (c.k === 'L' || c.k === 'B') { const cx = X(c.x + c.w - 0.55), cy = Y(c.y === 0 ? 0.55 : c.y + c.h - 0.55); num++; o += circ(cx, cy, S * 0.3, h.accent) + digits(String(num), cx + 2, cy, S * 0.25, '#ffffff', 3.2); }
  // o'lcham chiziqlari va shimol belgisi
  const dl = (x1: number, y1: number, x2: number, y2: number) => line([x1, y1], [x2, y2], thin, 2.6) + [[x1, y1], [x2, y2]].map(([x, y]) => line([x! - 9, y! + 9], [x! + 9, y! - 9], thin, 3.4)).join('');
  o += dl(X(0), Y(th) + 52, X(tw), Y(th) + 52) + dl(X(0) - 52, Y(0), X(0) - 52, Y(th)) + cells.filter((c) => c.y + c.h === th).map((c) => line([X(c.x + c.w) - 7, Y(th) + 59], [X(c.x + c.w) + 7, Y(th) + 45], thin, 3)).join('');
  o += circ(1492, 112, 46, 'none', `stroke="${thin}" stroke-width="3"`) + path('M1492 74L1510 136L1492 122Z', ink) + path('M1492 74L1474 136L1492 122Z', light(thin, 0.4));
  return svg(g(o, `transform="rotate(${R.num(-0.6, 0.6).toFixed(2)} 800 600)"`).replace('<g', `${rect(0, 0, 1600, 1200, paper)}<g`));
}
