// Regras do jogo: sem DOM nem gráficos. O estado G é JSON simples.
const PATH = (() => {
  let p = [[-7.2,-5],[4.4,-5],[4.4,-1.6],[-4,-1.6],[-4,1.9],[4.6,1.9],[4.6,5.2],[-6.2,5.2]];
  for (let k = 0; k < 3; k++) { // arredonda os cantos
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = p[i], [c, d] = p[i + 1], L = Math.hypot(c - a, d - b), t = Math.min(.25, .7 / L);
      q.push([a + (c - a) * t, b + (d - b) * t], [c - (c - a) * t, d - (d - b) * t]);
    }
    q.push(p[p.length - 1]); p = q;
  }
  const out = []; let left = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b] = p[i], [c, d] = p[i + 1], L = Math.hypot(c - a, d - b); let s = left;
    for (; s < L; s += .1) out.push([a + (c - a) * s / L, b + (d - b) * s / L]);
    left = s - L;
  }
  return out;
})();
const LEN = (PATH.length - 1) / 10;
const at = d => PATH[Math.max(0, Math.min(PATH.length - 1, Math.round(d * 10)))];

// Cada lista tem um valor por nível. steel: nível (a contar do 0) a partir do qual fura aço.
const TOWERS = [
  { name: "Resistência", info: "Dissipa a energia dos sinais com pulsos de calor. Barata e rápida, ideal para começar.", cost: [90, 80, 190, 420, 1100], range: [3.6, 4.1, 4.4, 4.7, 5.2], rate: [.75, .5, .45, .36, .24], n: [1, 1, 3, 4, 5], pierce: [1, 2, 2, 3, 4], dmg: [1, 1, 1, 1, 2], steel: 2,
    lv: [["Resistência de carbono", ""], ["Filme metálico", "dispara mais depressa"], ["Cerâmica de 5 W", "três pulsos, vence blindados"], ["Resistência com dissipador", "quatro pulsos que perfuram mais"], ["Banco de resistências", "rajada de cinco com dano a dobrar"]] },
  { name: "LED", info: "Lança luz para todos os lados. Brilha no interior das curvas, onde apanha muitos sinais.", cost: [150, 130, 260, 560, 1400], range: [2.6, 2.8, 3.1, 3.4, 3.9], rate: [1.3, .95, .8, .62, .45], n: [8, 10, 14, 16, 20], pierce: [1, 1, 2, 2, 3], dmg: [1, 1, 1, 2, 3], steel: 2,
    lv: [["LED vermelho", ""], ["LED verde", "mais raios de luz"], ["LED RGB", "três cores, vence blindados"], ["Matriz de LEDs", "dano a dobrar"], ["LED COB", "um pequeno sol na placa"]] },
  { name: "Condensador", info: "Acumula carga e descarrega tudo de uma vez, numa explosão que apanha grupos.", cost: [240, 200, 400, 750, 1700], range: [4.4, 4.7, 5.2, 5.5, 6], rate: [1.7, 1.5, 1.2, 1.1, .85], n: [1, 1, 1, 2, 3], splash: [1.2, 1.4, 1.9, 2, 2.3], dmg: [1, 2, 4, 5, 8], steel: 0,
    lv: [["Condensador cerâmico", ""], ["Eletrolítico", "explosão mais forte"], ["Alta tensão", "explosão enorme"], ["Par em paralelo", "duas descargas"], ["Supercondensadores", "três descargas gigantes"]] },
  { name: "Bobina", info: "Opõe-se às mudanças de corrente: abranda todos os sinais que passam no seu campo.", cost: [180, 140, 300, 520, 1200], range: [2.6, 3.2, 3.6, 3.9, 4.4], rate: [2, 1.8, 1.4, 1.3, 1.1], slow: [1.3, 1.7, 2, 2, 2], cold: [.5, .5, .45, .35, .2], dmg: [0, 0, 1, 2, 4], steel: 2,
    lv: [["Bobina simples", ""], ["Núcleo de ferrite", "mais alcance e travagem"], ["Toroide", "o campo também dá dano"], ["Bobina dupla", "quase para os sinais"], ["Supercondutora", "congela tudo à volta"]] },
  { name: "Díodo laser", info: "Feixe preciso que chega a qualquer ponto da placa. Ótimo contra sobretensões.", cost: [200, 180, 350, 700, 1600], range: [20, 20, 20, 20, 20], rate: [1.8, 1.5, 1.3, 1, .7], dmg: [2, 3, 6, 10, 20], steel: 1,
    lv: [["Laser vermelho", ""], ["Laser com lente", "mais forte, vence blindados"], ["Laser azul", "dano a dobrar"], ["Laser duplo", "dispara bem mais depressa"], ["Laser ultravioleta", "dano brutal"]] },
  { name: "Transístor", info: "Amplifica a corrente num jato de calor. Curto alcance, mas perfura vários sinais.", cost: [260, 220, 380, 720, 1700], range: [2.3, 2.5, 2.7, 3, 3.5], rate: [.42, .36, .32, .27, .2], n: [1, 1, 1, 3, 3], pierce: [3, 4, 5, 6, 9], dmg: [1, 1, 1, 1, 2], steel: 2,
    lv: [["Transístor TO-92", ""], ["Transístor TO-126", "comuta mais depressa"], ["Potência TO-220", "vence blindados"], ["MOSFET com dissipador", "três jatos ao mesmo tempo"], ["Módulo IGBT", "jatos com dano a dobrar"]] },
  { name: "Transformador", info: "Sobe a tensão até saltar um arco elétrico, que passa de sinal em sinal.", cost: [320, 240, 420, 800, 1800], range: [3.2, 3.5, 3.8, 4.2, 4.8], rate: [1.4, 1.25, 1.1, .95, .75], n: [3, 4, 6, 8, 12], dmg: [1, 1, 2, 3, 5], steel: 0,
    lv: [["Transformador pequeno", ""], ["Duplo enrolamento", "salta para mais sinais"], ["Alta tensão", "arcos com dano a dobrar"], ["Flyback", "salta para oito sinais"], ["Bobina de Tesla", "doze sinais de cada vez"]] },
  { name: "Pilha", info: "Não ataca. Fornece carga extra a cada ciclo, para gastares no que quiseres.", cost: [220, 200, 340, 600, 1200], range: [0, 0, 0, 0, 0], pay: [11, 22, 42, 80, 160], steel: 9,
    lv: [["Pilha-botão", ""], ["Pilha AA", "dobro da carga"], ["Pilha de 9 V", "quase o dobro outra vez"], ["Bateria de lítio", "carga a sério"], ["Banco de baterias", "a central elétrica da placa"]] },
];
const SENDS = [
  { name: 'Eletrões', k: 0, h: 1, n: 8, gap: .22, cost: 30, inc: 2, from: 1 },
  { name: 'Sinais AC', k: 0, h: 2, n: 8, gap: .22, cost: 50, inc: 3, from: 1 },
  { name: 'Picos', k: 0, h: 4, n: 7, gap: .2, cost: 95, inc: 4, from: 4 },
  { name: 'Blindados', k: 1, h: 6, n: 4, gap: .4, cost: 170, inc: 5, from: 7 },
  { name: 'Sobretensão', k: 2, h: 0, n: 1, gap: 1, cost: 420, inc: 6, from: 10 },
];
const SPEED = [0, 2, 2.4, 2.8, 3.7, 3.3];
const TICK = 6, ROUND = 15;
// depois da ronda 14 as sobretensões crescem: depressa no duelo, devagar quando se joga sozinho
const bossHp = (r, G) => Math.round((50 + r * 8) * (r > 14 ? (G.mode == 'solo' ? [0, 1.1, 1.12, 1.15][G.lv] : alone(G) ? 1.1 : 1.24) ** (r - 14) : 1));
const speedOf = b => (b.k == 2 ? 1.15 : b.k == 1 ? 2.1 : SPEED[Math.min(5, b.h)]) * (b.s > 0 ? b.c || .5 : 1);
const radOf = b => b.k == 2 ? 1.05 : b.k == 1 ? .44 : .34 + b.h * .025;

const income = S => S.inc + S.tw.reduce((a, t) => a + (TOWERS[t.k].pay ? TOWERS[t.k].pay[t.l] : 0), 0);
const newSide = ai => ({ hp: 100, w: 320, inc: 30, tw: [], b: [], q: [], p: [], ai, th: 1 });
// Modos: duel (contra o computador), solo (rondas sem fim numa placa) e lab (carga ilimitada, sem perder, rondas a pedido)
const newGame = (a, b, mode = 'duel', lv = 2) => {
  const G = { t: 0, r: 0, nr: 3, tick: TICK, id: 1, sides: [newSide(a), newSide(b)], over: null, mode, lv };
  if (mode == 'solo') { G.sides[0].inc = [0, 38, 30, 22][lv]; G.sides[0].w = [0, 420, 320, 260][lv]; }
  if (mode == 'lab') G.sides[0].w = LAB;
  return G;
};
const LAB = 99999, alone = G => G.mode == 'solo' || G.mode == 'lab';
function callWave(G) { // chama já a próxima ronda; na sobrevivência, quem arrisca ganha carga
  const S = G.sides[0]; if (!alone(G) || S.q.length > 90) return false;
  if (G.mode == 'solo') { S.w += Math.ceil(G.nr) * 2; G.nr = ROUND; }
  wave(G); return true;
}
let EV = []; // efeitos para a vista: [tipo, lado, x, z, extra]

function canPlace(S, x, z) {
  if (Math.abs(x) > 6.5 || Math.abs(z) > 6.5) return false;
  for (let i = 0; i < PATH.length; i += 2) if (Math.hypot(PATH[i][0] - x, PATH[i][1] - z) < 1.28) return false;
  return S.tw.every(t => Math.hypot(t.x - x, t.z - z) >= 1.15);
}
function place(G, s, k, x, z) {
  const S = G.sides[s], c = TOWERS[k].cost[0];
  if (S.w < c || !canPlace(S, x, z)) return null;
  S.w -= c;
  const t = { id: G.id++, k, x, z, l: 0, cd: .2, a: 0, spent: c, f: 0 };
  S.tw.push(t); EV.push(['plant', s, x, z]); return t;
}
function upgrade(G, s, t) {
  const S = G.sides[s], c = TOWERS[t.k].cost[t.l + 1];
  if (!c || S.w < c) return false;
  S.w -= c; t.spent += c; t.l++; EV.push(['plant', s, t.x, t.z]); return true;
}
const sellValue = t => Math.floor(t.spent * .7);
function sell(G, s, t) { const S = G.sides[s]; S.w += sellValue(t); S.tw = S.tw.filter(u => u.id != t.id); }
function send(G, s, i) {
  const S = G.sides[s], O = alone(G) ? S : G.sides[1 - s], d = SENDS[i], lab = G.mode == 'lab';
  if (O.q.length > 90 || !lab && (S.w < d.cost || G.r < d.from)) return false;
  if (!lab) { S.w -= d.cost; S.inc += d.inc; }
  for (let j = 0; j < d.n; j++) O.q.push({ k: d.k, h: d.k == 2 ? bossHp(G.r, G) : d.h, at: G.t + .4 + j * d.gap });
  EV.push(['send', s, 0, 0]); return true;
}
function wave(G) {
  const r = ++G.r, add = [], put = (k, h, n, gap, t0) => { for (let i = 0; i < n; i++) add.push({ k, h, at: G.t + t0 + i * gap }); };
  const top = Math.min(5, 1 + Math.floor(r / 3));
  put(0, top, 5 + Math.floor(r * 1.4), Math.max(.18, .8 - r * .04), 0);
  if (r > 2) put(0, Math.max(1, top - 1), 4 + r, Math.max(.15, .6 - r * .03), 4);
  if (r > 7) put(1, 6, Math.floor((r - 5) / 2), .7, 7);
  if (r > 9 && r % 3 == 1) put(2, bossHp(r, G), 1 + Math.floor((r - 10) / 5), 2, 2);
  if (r > 15) put(2, bossHp(r, G), alone(G) ? Math.ceil((r - 15) / 3) : r - 15, 1, 6);
  for (const S of alone(G) ? [G.sides[0]] : G.sides) S.q.push(...add.map(o => ({ ...o })));
  EV.push(['round', 0, 0, 0]);
}
const put = (G, k, h, d) => { const [x, z] = at(d); return { id: G.id++, k, h, d, s: 0, x, z }; };
function hurt(G, s, b, dmg, power, src) {
  if (b.h <= 0) return;
  const S = G.sides[s], { x, z } = b;
  if (b.k == 1 && !power) { EV.push(['clink', s, x, z]); return; }
  const n = Math.min(dmg, b.h); b.h -= n; if (src) src.dn = (src.dn || 0) + n; S.w += b.k == 2 ? n * .5 : n;
  EV.push([b.h > 0 && b.k ? 'hit' : 'pop', s, x, z, b.h + n, b.k]);
  if (b.h <= 0 && b.k == 2) for (let i = 0; i < 4; i++) S.b.push(put(G, 0, 4, Math.max(0, b.d - i * .45)));
}
function stepSide(G, s, dt) {
  const S = G.sides[s];
  S.q = S.q.filter(o => { if (o.at > G.t) return true; S.b.push(put(G, o.k, o.h, 0)); return false; });
  for (const b of S.b) {
    b.d += speedOf(b) * dt; b.s -= dt; [b.x, b.z] = at(b.d);
    if (b.d >= LEN) { S.hp -= Math.min(30, b.h); b.h = 0; EV.push(['leak', s, ...at(LEN)]); }
  }
  for (const t of S.tw) {
    const T = TOWERS[t.k], R = T.range[t.l]; t.cd -= dt; t.f = Math.max(0, t.f - dt * 5);
    if (T.pay) continue;
    const pw = t.l >= T.steel;
    let best = null;
    for (const b of S.b) if (b.h > 0) {
      const { x, z } = b;
      if (Math.hypot(x - t.x, z - t.z) < R + radOf(b) && (!best || b.d > best.d) && (b.k != 1 || pw || t.k == 3)) best = b;
    }
    if (!best) continue;
    const bx = best.x, bz = best.z; t.a = Math.atan2(bx - t.x, bz - t.z);
    if (t.cd > 0) continue;
    t.cd = T.rate[t.l]; t.f = 1;
    if (t.k == 3) {
      EV.push(['frost', s, t.x, t.z, R]);
      for (const b of [...S.b]) { const { x, z } = b; if (Math.hypot(x - t.x, z - t.z) < R + .2) { b.c = b.s > 0 ? Math.min(b.c || .5, T.cold[t.l]) : T.cold[t.l]; b.s = T.slow[t.l]; if (T.dmg[t.l]) hurt(G, s, b, T.dmg[t.l], true, t); } }
      continue;
    }
    if (t.k == 4) { EV.push(['beam', s, t.x, t.z, bx, bz, t.l]); hurt(G, s, best, T.dmg[t.l], pw, t); continue; }
    if (t.k == 6) { // salta sempre para a bolha viva mais próxima
      let px = t.x, pz = t.z, c = best; const seen = new Set();
      for (let i = 0; i < T.n[t.l] && c; i++) {
        seen.add(c); EV.push(['zap', s, px, pz, c.x, c.z, t.l]); px = c.x; pz = c.z; hurt(G, s, c, T.dmg[t.l], true, t);
        let m = 2.2; c = null; for (const b of S.b) if (b.h > 0 && !seen.has(b)) { const d = Math.hypot(b.x - px, b.z - pz); if (d < m) { m = d; c = b; } }
      }
      continue;
    }
    const v = t.k == 2 ? 9 : t.k == 5 ? 7 : 17, fly = Math.hypot(bx - t.x, bz - t.z) / v, [ax, az] = at(best.d + speedOf(best) * fly);
    t.a = Math.atan2(ax - t.x, az - t.z);
    if (t.k == 2) for (let i = 0; i < T.n[t.l]; i++) {
      const [ux, uz] = i ? at(best.d + speedOf(best) * fly - i * 1.6) : [ax, az], L = Math.max(.15, Math.hypot(ux - t.x, uz - t.z) / v);
      S.p.push({ o: t.id, k: 2, x: t.x, z: t.z, vx: (ux - t.x) / L, vz: (uz - t.z) / L, L, t: 0, r: T.splash[t.l], dmg: T.dmg[t.l] });
    }
    else for (let i = 0; i < T.n[t.l]; i++) {
      const a = t.k == 1 ? t.a + i / T.n[t.l] * Math.PI * 2 : t.a + (i - (T.n[t.l] - 1) / 2) * (t.k == 5 ? .4 : .17);
      S.p.push({ o: t.id, k: t.k, x: t.x, z: t.z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, L: (R + .6) / v, t: 0, pc: T.pierce[t.l], dmg: T.dmg[t.l], pw, l: t.l, hit: [] });
    }
    EV.push(['shoot', s, t.x, t.z]);
  }
  for (const p of S.p) {
    const own = S.tw.find(t => t.id == p.o);
    p.t += dt; p.x += p.vx * dt; p.z += p.vz * dt;
    if (p.k == 2) {
      if (p.t >= p.L) { EV.push(['boom', s, p.x, p.z, p.r]); for (const b of [...S.b]) { const { x, z } = b; if (Math.hypot(x - p.x, z - p.z) < p.r + radOf(b)) hurt(G, s, b, p.dmg, true, own); } }
    } else for (const b of S.b) {
      if (p.pc < 1) break;
      if (b.h <= 0 || p.hit.includes(b.id)) continue;
      const { x, z } = b;
      if (Math.hypot(x - p.x, z - p.z) < radOf(b) + (p.k == 5 ? .4 : .2)) { p.pc--; p.hit.push(b.id); hurt(G, s, b, p.dmg, p.pw, own); }
    }
  }
  S.p = S.p.filter(p => p.t < p.L && (p.k == 2 || p.pc > 0));
  S.b = S.b.filter(b => b.h > 0);
}
// Melhores sítios para cada cato: quanto caminho apanham.
const SPOTS = TOWERS.map(T => {
  const o = [], e = newSide(0);
  for (let x = -6; x <= 6; x += .5) for (let z = -6.3; z <= 6.4; z += .3) if (canPlace(e, x, z))
    o.push([x, z, PATH.filter(p => Math.hypot(p[0] - x, p[1] - z) < T.range[0]).length]);
  return o.sort((a, b) => b[2] - a[2]);
});
// Adversário: 1 fácil, 2 normal, 3 difícil. Joga com as mesmas regras e a mesma água.
function think(G, s) {
  const S = G.sides[s], lv = S.ai, val = S.tw.reduce((a, t) => a + (t.k == 7 ? 0 : t.spent), 0);
  S.th = [0, 2.6, 1.3, .6][lv] * (.7 + Math.random() * .6);
  const need = [0, 200, 250, 270][lv] + G.r * [0, 75, 115, 125][lv] + G.r * G.r * [0, 4, 7, 8][lv];
  const danger = S.b.some(b => b.d > LEN * .65);
  if (danger || val < need && !(G.r > 2 && val > need * .7 && Math.random() < .1 * lv)) {
    const cnt = TOWERS.map((_, k) => k).map(k => S.tw.filter(t => t.k == k).length);
    const ups = S.tw.filter(t => t.l < 4 && t.k != 7).sort((a, b) => TOWERS[a.k].cost[a.l + 1] - TOWERS[b.k].cost[b.l + 1]);
    const hasBoom = cnt[2] + cnt[6] >= 1 + G.r / 7, boom = cnt[2] <= cnt[6] ? 2 : 6;
    if (G.r > 4 && !hasBoom) { if (S.w < TOWERS[boom].cost[0]) return; }
    else if (ups.length && S.tw.length > 2 && Math.random() < .65) { if (upgrade(G, s, ups[0])) return; if (Math.random() < .6) return; }
    const k = G.r > 4 && !hasBoom ? boom : cnt[0] < 2 ? 0 : !cnt[1] ? 1 : cnt[3] < 1 && G.r > 3 ? 3 : [0, 1, 2, 4, 5, 5, 6][Math.random() * 7 | 0];
    if (S.w >= TOWERS[k].cost[0]) {
      const ok = SPOTS[k].filter(p => S.tw.every(t => Math.hypot(t.x - p[0], t.z - p[1]) >= 1.15)).slice(0, lv == 1 ? 40 : 8), p = ok[Math.random() * ok.length | 0];
      if (p) place(G, s, k, p[0], p[1]); else if (ups[0]) upgrade(G, s, ups[0]);
    }
  } else {
    const fl = S.tw.filter(t => t.k == 7), up = fl.find(t => t.l < 3);
    if (lv > 1 && G.r > 2 && G.r < 15 && Math.random() < .4) {
      if (up && upgrade(G, s, up)) return;
      if (fl.length < lv - 1 && S.w >= 220) { const p = SPOTS[7].find(p => S.tw.every(t => Math.hypot(t.x - p[0], t.z - p[1]) >= 1.15)); if (p) { place(G, s, 7, p[0], p[1]); return; } }
    }
    const o = [4, 3, 2, 1, 0].filter(i => G.r >= SENDS[i].from && S.w >= SENDS[i].cost + [0, 90, 50, 20][lv]);
    if (o.length) send(G, s, Math.random() < .5 ? o[0] : o[Math.random() * o.length | 0]);
  }
}
function step(G, dt) {
  if (G.over !== null) return;
  G.t += dt;
  if (G.mode != 'lab' && (G.nr -= dt) <= 0) { G.nr = ROUND; wave(G); }
  if ((G.tick -= dt) <= 0) { G.tick += TICK; G.sides.forEach((S, s) => { S.w += income(S); for (const t of S.tw) if (t.k == 7) { t.f = 1; EV.push(['drip', s, t.x, t.z]); } }); }
  for (const s of alone(G) ? [0] : [0, 1]) { const S = G.sides[s]; if (S.ai && (S.th -= dt) <= 0) think(G, s); stepSide(G, s, dt); }
  const [a, b] = G.sides;
  if (G.mode == 'lab') { a.w = LAB; a.hp = 100; return; }
  if (G.mode == 'solo') { if (a.hp <= 0) { a.hp = 0; G.over = 1; } return; }
  if (a.hp <= 0 || b.hp <= 0) { G.over = a.hp >= b.hp ? 0 : 1; a.hp = Math.max(0, a.hp); b.hp = Math.max(0, b.hp); }
}

// Ficha de um componente num nível: [etiqueta, valor]
function stats(k, l) {
  const T = TOWERS[k], f = v => String(Math.round(v * 10) / 10).replace('.', ',');
  if (T.pay) return [['Carga por ciclo', '+' + T.pay[l]], ['Dano', 'não ataca']];
  const o = [['Dano', f(T.dmg[l])], ['Disparos/s', f(1 / T.rate[l])], ['Alcance', T.range[l] > 15 ? 'placa toda' : f(T.range[l])]];
  if (T.n) o.push([k == 6 ? 'Saltos' : k == 1 ? 'Raios' : k == 2 ? 'Descargas' : 'Projéteis', f(T.n[l])]);
  if (T.pierce) o.push(['Perfura', f(T.pierce[l])]);
  if (T.splash) o.push(['Explosão', f(T.splash[l])]);
  if (T.slow) o.push(['Abranda', Math.round(100 - T.cold[l] * 100) + '%'], ['Durante', f(T.slow[l]) + ' s']);
  else o.push(['DPS máx.', f(T.dmg[l] * (T.n ? T.n[l] : 1) / T.rate[l])]);
  o.push(['Blindados', T.slow || l >= T.steel ? 'sim' : 'não']);
  return o;
}
