// Modelos: 8 componentes × 5 níveis. O: opacos, V: vidro. +z é a frente (para onde dispara).
// malhas: 0 esfera, 1 cilindro, 2 cone, 3 caixa. materiais: 0 mate, .3/.4 brilhante, 1 vidro, 2 luz própria
const parts = (add, C) => (O, V, k, l, x, y, z, a, f, time, s = 1) => {
  s *= 1.05 + l * .06; const S = Math.sin(a), K = Math.cos(a), H = Math.PI / 2, P2 = Math.PI * 2;
  const to = (L, m, lx, ly, lz, sx, sy, sz, c, mat = 0, yaw = 0, pit = 0) => add(L, m, x + (lx * K + lz * S) * s, y + ly * s, z + (lz * K - lx * S) * s, sx * s, sy * s, sz * s, c, mat, a + yaw, pit);
  const p = (...q) => to(O, ...q), box = (u, v, w, sx, sy, sz, c, mat) => p(3, u, v, w, sx, sy, sz, c, mat), ball = (u, v, w, r, c, mat) => p(0, u, v, w, r, r, r, c, mat);
  const up = (u, v, w, r, h, c, mat) => p(1, u, v, w, r, h, r, c, mat), lieZ = (u, v, w, r, h, c, mat) => p(1, u, v, w, r, h, r, c, mat, 0, H), lieX = (u, v, w, r, h, c, mat) => p(1, u, v, w, r, h, r, c, mat, H, H);
  const ring = (n, r, h, fn, spin = 0) => { for (let i = 0; i < n; i++) { const b = i / n * P2 + spin; fn(Math.sin(b) * r, h, Math.cos(b) * r, b, i); } };
  const leg = (u, w, h) => up(u, h / 2, w, .035, h / 2, C.tin, .4);
  const plus = (u, v, w, r, c) => { box(u, v, w, r, .02, r * .3, c, 2); box(u, v, w, r * .3, .02, r, c, 2); };
  // ilha de solda com uma luz por nível
  up(0, .05, 0, .62, .05, l == 4 ? C.gold : C.black, .3); up(0, .1, 0, .54, .03, l > 2 ? C.gold : C.tin, .4);
  for (let i = 0; i <= l; i++) { const b = (i - l / 2) * .5; ball(Math.sin(b) * .6, .13, Math.cos(b) * .6, .06, C.glow[k], 2); }

  if (k == 0) {
    const res = (u, v, r, h, c, bands, mat = .3) => { lieZ(u, v, 0, r, h, c, mat); for (const i of [-1, 1]) { lieZ(u, v, i * h * .82, r * 1.18, h * .2, c, mat); lieZ(u, v, i * (h + .13), .04, .16, C.tin, .4); up(u, v / 2, i * (h + .28), .04, v / 2 + .02, C.tin, .4); } bands.forEach((b, i) => lieZ(u, v, (i - (bands.length - 1) / 2) * h * .36, r * 1.04, h * .09, b, .3)); };
    if (l == 0) res(0, .7, .24, .48, C.beige, [C.brown, C.black, C.red, C.gold]);
    if (l == 1) res(0, .75, .28, .52, C.sky, [C.yellow, C.violet, C.black, C.red, C.brown]);
    if (l == 2) { box(0, .75, 0, .34, .32, .72, C.white); box(0, 1.08, 0, .2, .01, .5, C.grey); for (const i of [-1, 1]) { lieZ(0, .75, i * .75, .2, .04, C.tin, .4); leg(0, i * .72, .7); } for (const i of [-1, 0, 1]) lieZ(i * .2, .75, .74, .07, .05, C.orange, 2); }
    if (l == 3) { box(0, .55, 0, .5, .14, .7, C.gold, .4); lieZ(0, .82, 0, .3, .72, C.gold, .4); for (let i = -3; i < 4; i++) box(0, .92, i * .2, .5, .3, .035, C.gold, .4); lieZ(0, .82, .74, .16, .05, C.orange, 2); }
    if (l == 4) { for (const [u, v] of [[-.34, .6], [.34, .6], [0, 1.12]]) { res(u, v, .24, .5, C.red, [C.gold, C.black, C.gold]); lieZ(u, v, .78, .14, .04, C.yellow, 2); } for (const i of [-1, 1]) box(0, .8, i * .5, .72, .03, .05, C.tin, .4); }
  }
  if (k == 1) {
    const led = (u, w, r, c, h = .55) => { leg(u - r * .4, w, h); leg(u + r * .4, w, h); up(u, h, w, r * 1.15, .05, c, .3); up(u, h + r * .5, w, r * .5, r * .5, c, 2); to(V, 1, u, h + r * .55, w, r, r * .55, r, c, 1); ball(u, h + r * 1.1, w, r * (.42 + f * .2), C.white, 2); to(V, 0, u, h + r * 1.1, w, r, r, r, c, 1); };
    if (l == 0) led(0, 0, .36, C.red); if (l == 1) led(0, 0, .44, C.lime);
    if (l == 2) ring(3, .36, 0, (u, v, w, b, i) => led(u, w, .29, [C.red, C.lime, C.sky][i], .5 + i * .12));
    if (l == 3) { box(0, .62, 0, .66, .1, .66, C.black, .3); up(0, .35, 0, .14, .25, C.tin, .4); for (let i = 0; i < 9; i++) { const c = [C.red, C.yellow, C.lime, C.cyan, C.violet][(i + (time * 3 | 0)) % 5], u = (i % 3 - 1) * .4, w = ((i / 3 | 0) - 1) * .4; ball(u, .78, w, .13, c, 2); to(V, 0, u, .78, w, .17, .17, .17, c, 1); } }
    if (l == 4) { ring(12, .55, .45, (u, v, w, b) => p(3, u, v, w, .03, .28, .16, C.tin, .4, b)); up(0, .76, 0, .7, .05, C.white, .3); up(0, .83, 0, .55, .04, C.yellow, 2); ball(0, .95, 0, .34 + f * .08, C.white, 2); to(V, 0, 0, .9, 0, .56, .5, .56, C.yellow, 1); ring(8, .85, 1.05, (u, v, w, b) => p(2, u, v, w, .06, .34, .06, C.yellow, 2, b, H), time); }
  }
  if (k == 2) {
    const can = (u, w, r, h, c, st) => { const g = 1 - f * .1, y0 = .14; up(u, y0 + h * g, w, r, h * g, c, .3); up(u, y0 + h * 2 * g, w, r * .9, .02, C.tin, .4); up(u, y0 + .08, w, r * 1.05, .04, C.black); p(3, u, y0 + h * g, w + r * .93, r * .3, h * .92 * g, r * .1, st); for (const e of [0, H]) p(3, u, y0 + h * 2 * g + .02, w, r * .7, .012, .025, C.black, 0, e); };
    if (l == 0) { leg(-.2, 0, .6); leg(.2, 0, .6); p(0, 0, .86, 0, .46, .46, .17 + f * .06, C.orange, .3); box(0, .86, .17, .2, .03, .02, C.black); }
    if (l == 1) can(0, 0, .38, .56, C.sky, C.white); if (l == 2) can(0, 0, .5, .74, C.black, C.gold);
    if (l == 3) { can(-.38, 0, .34, .7, C.teal, C.white); can(.38, 0, .34, .7, C.teal, C.white); box(0, 1.6, 0, .4, .03, .06, C.copper, .4); }
    if (l == 4) { ring(3, .42, 0, (u, v, w) => can(u, w, .36, .84, C.violet, C.gold), .5); up(0, .75, 0, .86, .035, C.gold, .4); up(0, 1.4, 0, .84, .025, C.cyan, 2); ball(0, 2 + Math.sin(time * 3) * .05, 0, .15 + f * .12, C.cyan, 2); }
  }
  if (k == 3) {
    const coil = (u, w, r, n, y0, c = C.copper) => { for (let i = 0; i < n; i++) up(u, y0 + i * .1, w, r, .038, c, .4); up(u, y0 + (n - 1) * .05, w, r * .86, n * .05, C.brown); };
    if (l == 0) { up(0, .22, 0, .5, .06, C.dark); coil(0, 0, .38, 6, .34); up(0, .98, 0, .5, .06, C.dark); }
    if (l == 1) { coil(0, 0, .42, 8, .3); up(0, .8, 0, .22, .68, C.dark, .3); up(0, 1.42, 0, .23, .04, C.cyan, 2); }
    if (l == 2) { ring(20, .5, .82, (u, v, w, b, i) => p(1, u, v, 0, .2, .07, .2, i % 5 ? C.copper : C.teal, .4), 0); ring(20, .5, 0, (u, v, w) => p(0, u, .82 + w, 0, .17, .17, .2, C.copper, .4)); leg(-.3, 0, .4); leg(.3, 0, .4); }
    if (l == 3) { for (const i of [-1, 1]) coil(i * .4, 0, .34, 9, .4); for (const v of [.24, 1.4]) box(0, v, 0, .8, .1, .26, C.dark, .3); ball(0, .85, 0, .12 + f * .1, C.cyan, 2); }
    if (l == 4) { up(0, .35, 0, .5, .2, C.white, .3); up(0, .58, 0, .4, .03, C.cyan, 2); ring(22, .6, 1.2, (u, v, w) => ball(u, v, w, .17, C.silver, .4)); for (let i = 0; i < 3; i++) p(1, 0, 1.2, 0, .86 + i * .1, .012, .86 + i * .1, C.cyan, 2, time + i * 2, .25 + i * .2); ball(0, 1.2, 0, .24 + f * .08, C.white, 2); to(V, 0, 0, 1.2, 0, .4, .4, .4, C.cyan, 1); }
  }
  if (k == 4) {
    const b = -f * .12, c = C.beam[l], gun = (u, v, r, h, cc) => { lieZ(u, v, b, r, h, cc, .4); lieZ(u, v, b - h, r * 1.3, .05, C.gold, .4); lieZ(u, v, b + h, r * .55, .05, c, 2); };
    up(0, .38, 0, .13, .3, C.tin, .4); box(0, .62, 0, .2, .06, .26, C.black, .3);
    if (l == 0) gun(0, .9, .25, .34, C.silver);
    if (l == 1) { gun(0, .92, .27, .4, C.silver); lieZ(0, .92, .5 + b, .34, .12, C.black, .3); to(V, 0, 0, .92, .62 + b, .28, .28, .12, C.cyan, 1); }
    if (l == 2) { gun(0, .95, .26, .7, C.navy); for (let i = 0; i < 5; i++) lieZ(0, .95, -.45 + i * .18 + b, .37, .035, C.silver, .4); }
    if (l == 3) { for (const i of [-1, 1]) { gun(i * .3, .95, .22, .72, C.silver); lieZ(i * .3, .95, .3 + b, .28, .1, C.black, .3); } box(0, .95, -.3, .34, .3, .22, C.black, .3); up(0, 1.32, -.3, .1, .08, c, 2); }
    if (l == 4) { gun(0, 1, .3, .95, C.white); for (let i = 0; i < 4; i++) lieZ(0, 1, -.35 + i * .36 + b, .46 - i * .05, .035, c, 2); for (const i of [-1, 1]) box(i * .42, 1, -.1, .05, .22, .7, C.black, .3); ball(0, 1, 1.05 + b, .14 + f * .14, c, 2); }
  }
  if (k == 5) {
    const hot = (u, v, w) => { ball(u, v, w, .09 + f * .1, C.orange, 2); };
    const fins = (n, w, h, d, z0, v) => { box(0, v, z0, w, h, .05, C.silver, .4); for (let i = 0; i < n; i++) box((i / (n - 1) * 2 - 1) * w, v, z0 - d, .03, h, d, C.silver, .4); };
    for (const i of [-1, 0, 1]) leg(i * .2, 0, .55);
    if (l == 0) { up(0, .85, -.05, .36, .34, C.black, .3); box(0, .85, .2, .34, .34, .08, C.dark, .3); hot(0, .85, .28); }
    if (l == 1) { box(0, .95, 0, .4, .48, .15, C.black, .3); lieZ(0, 1.2, .02, .12, .15, C.tin, .4); hot(0, .8, .16); }
    if (l == 2) { box(0, .85, .05, .46, .38, .16, C.black, .3); box(0, 1.1, -.12, .46, .64, .04, C.silver, .4); lieZ(0, 1.5, -.1, .14, .05, C.black); hot(0, .85, .22); }
    if (l == 3) { fins(8, .75, .72, .2, -.14, .98); box(0, .85, .06, .46, .38, .16, C.black, .3); box(0, 1.28, -.05, .4, .16, .04, C.gold, .4); for (const i of [-1, 0, 1]) hot(i * .28, .85, .23); }
    if (l == 4) { box(0, .5, 0, .85, .26, .6, C.black, .3); for (const i of [-1, 0, 1]) { box(i * .52, .78, -.3, .2, .04, .2, C.copper, .4); up(i * .52, .85, -.3, .09, .05, C.tin, .4); hot(i * .45, .5, .62); } up(0, .82, .16, .46, .06, C.dark); for (let i = 0; i < 5; i++) p(3, 0, .92, .16, .42, .02, .08, C.silver, .4, i * P2 / 5 + time * 9); up(0, .95, .16, .12, .05, C.red, .3); ring(8, .48, .95, (u, v, w) => ball(u, v, w + .16, .045, C.orange, 2)); }
  }
  if (k == 6) {
    const core = (g, c = C.grey) => { for (const v of [.3, 1.1]) box(0, v * g, 0, .6 * g, .11 * g, .24 * g, c, .3); for (const u of [-.5, .5]) box(u * g, .7 * g, 0, .1 * g, .5 * g, .24 * g, c, .3); };
    const wind = (u, g, c, r = .3) => { for (let i = 0; i < 6; i++) up(u, (.43 + i * .1) * g, 0, r * g, .04 * g, c, .4); };
    const spark = (u, v, w, r) => ball(u, v, w, r * (1 + f * .8), C.yellow, 2);
    if (l == 0) { core(1); wind(0, 1, C.copper, .32); spark(0, 1.32, 0, .1); }
    if (l == 1) { core(1.12, C.dark); wind(-.21, 1.12, C.copper, .22); wind(.21, 1.12, C.red, .22); for (const i of [-1, 1]) { up(i * .3, 1.42, 0, .04, .1, C.tin, .4); spark(i * .3, 1.58, 0, .1); } }
    if (l == 2) { box(0, .55, 0, .66, .42, .42, C.teal, .3); for (let i = -2; i < 3; i++) box(i * .26, .55, 0, .04, .36, .5, C.teal, .3); for (const i of [-1, 1]) { for (let j = 0; j < 4; j++) up(i * .36, 1.04 + j * .13, 0, .17 - j * .02, .04, C.white, .3); up(i * .36, 1.25, 0, .07, .3, C.brown); spark(i * .36, 1.64, 0, .13); } }
    if (l == 3) { core(1, C.dark); up(.1, .8, .12, .4, .5, C.black, .3); up(.1, 1.34, .12, .3, .06, C.red, .3); for (let i = 0; i < 7; i++) ball(.1 - i * .1, 1.42 + Math.sin(i / 6 * Math.PI) * .3, .12 - i * .02, .075, C.red, .3); up(-.52, 1.32, 0, .2, .1, C.black, .3); spark(-.52, 1.42, 0, .16); spark(.1, .6, .54, .07); }
    if (l == 4) { for (let i = 0; i < 3; i++) up(0, .2 + i * .09, 0, .72 - i * .1, .03, C.copper, .4); for (let i = 0; i < 15; i++) up(0, .42 + i * .08, 0, .24, .032, i % 2 ? C.copper : C.gold, .4); ring(18, .4, 1.72, (u, v, w) => ball(u, v, w, .15, C.silver, .4)); up(0, 1.72, 0, .36, .05, C.silver, .4); spark(0, 2.02, 0, .16); ring(5, .75, 1.75, (u, v, w, b, i) => p(3, u, v + Math.sin(time * 13 + i * 5) * .15, w, .02, .2, .02, C.yellow, 2, b, Math.sin(time * 17 + i) * .8), time * 3); }
  }
  if (k == 7) {
    const g = f * .1, cell = (u, w, r, h, c, y0 = .13) => { up(u, y0 + h * .72, w, r, h * .72, c, .3); up(u, y0 + h * 1.7, w, r, h * .28, C.copper, .4); up(u, y0 + h * 2.05, w, r * .4, .06, C.tin, .4); };
    if (l == 0) { up(0, .34, 0, .56, .1, C.silver, .4); up(0, .45, 0, .47, .04, C.tin, .4); plus(0, .5 + g, 0, .2, C.lime); }
    if (l == 1) { cell(0, 0, .32, .62, C.black); plus(0, 1.6 + g, 0, .17, C.lime); }
    if (l == 2) { box(0, .7, 0, .5, .56, .3, C.black, .3); box(0, 1.12, 0, .51, .15, .31, C.copper, .4); up(-.22, 1.32, 0, .13, .06, C.tin, .4); up(.22, 1.32, 0, .17, .05, C.tin, .4); p(3, 0, .65, .31, .2, .05, .01, C.lime, 2); p(3, 0, .65, .31, .05, .2, .01, C.lime, 2); }
    if (l == 3) { for (let i = 0; i < 3; i++) box(0, .32 + i * .3, 0, .68, .13, .46, i % 2 ? C.silver : C.sky, .4); box(0, 1.1, 0, .3, .04, .46, C.yellow); for (let i = 0; i < 4; i++) box(-.36 + i * .24, .62, .48, .08, .16, .02, i <= time * 2 % 5 ? C.lime : C.dark, 2); for (const i of [-1, 1]) lieZ(i * .12, .92, .55, .045, .16, i > 0 ? C.red : C.black, .3); }
    if (l == 4) { for (const [u, w] of [[-.34, -.34], [.34, -.34], [-.34, .34], [.34, .34]]) cell(u, w, .29, .62, C.teal); box(0, .75, 0, .7, .05, .7, C.gold, .4); for (const i of [-1, 1]) box(0, 1.5, i * .34, .4, .03, .06, C.copper, .4); ball(0, 1.75 + Math.sin(time * 2) * .08, 0, .2 + g, C.lime, 2); to(V, 0, 0, 1.75 + Math.sin(time * 2) * .08, 0, .34, .34, .34, C.lime, 1); }
  }
};
