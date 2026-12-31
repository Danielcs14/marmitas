// Contas da comida: porções, sugestões, compras. Sem ecrãs, para se poderem testar.
// As receitas não estão na app: vão trancadas em receitas.bin e abrem com um código.
import { add, dow, monday } from './calc.js';

const str = (v, m) => typeof v === 'string' && v.length <= m, pos = (v, m) => typeof v === 'number' && isFinite(v) && v >= 0 && v <= m;
const bad = () => { throw new Error('receitas'); };
export function readPack(t) {
  const x = JSON.parse(t);
  if (x?.app !== 'marmitas-receitas' || x.v !== 1 || !Array.isArray(x.rec) || !x.rec.length || x.rec.length > 1000) bad();
  const ing = {}, im = {}, ids = new Set();
  for (const [k, v] of Object.entries(x.ing || {})) {
    if (!/^\w{1,6}$/.test(k) || !str(v[0], 60) || !str(v[1], 10) || !str(v[2], 40) || !pos(v[3], 100)) bad();
    ing[k] = v.slice(0, 4);
  }
  const rec = x.rec.map(r => {
    if (!/^[a-z]\d{1,4}$/.test(r.id) || ids.has(r.id) || !str(r.n, 90) || !'prlsm'.includes(r.c) || r.c.length !== 1) bad();
    if (![r.k, r.p, r.h, r.g].every(v => pos(v, 5000)) || !pos(r.d, 60) || r.d < 1 || !pos(r.pg, 999) || !pos(r.t, 999) || !str(r.w, 20)) bad();
    ids.add(r.id);
    const lines = l => (l || []).map(v => str(v, 1500) ? v : bad());
    const q = (r.q || []).map(([c, v]) => ing[c] && pos(v, 1e4) ? [c, v] : bad()), has = new Set(q.map(v => v[0]));
    const s = (r.s || []).map(([a, b, l, m, n]) => str(a, 80) && str(b, 1500) && pos(m, 600) && str(n, 500) ? [a, b, (l || []).map(([c, f]) => has.has(c) && pos(f, 2) ? [c, f] : bad()), m, n] : bad());
    if (typeof r.im === 'string') im[r.id] = Uint8Array.from(atob(r.im), c => c.charCodeAt(0)).buffer;
    const o = { id: r.id, n: r.n, pg: r.pg, c: r.c, k: r.k, p: r.p, h: r.h, g: r.g, d: r.d, w: r.w, u: pos(r.u, 20) && r.u ? r.u : 1, t: r.t, i: lines(r.i), q, x: lines(r.x), z: lines(r.z), s };
    for (const k of ['b', 'bad', 'm', 'fz', 'no', 'fr', 'lt']) if (r[k]) o[k] = 1;
    for (const k of ['ad', 'gd', 'alt']) if (str(r[k], 300)) o[k] = r[k];
    return o;
  });
  return { ing, rec, im };
}

// ---------- Porções ----------
// Cada prato principal aponta para 30% das calorias do dia. Aconselhada: perto disso e com proteína suficiente.
export const stepOf = r => r.w === 'dose' ? 0.25 : 1;
export function fit(r, q) {
  if (r.c !== 'r') return { m: r.u, k: r.k * r.u, p: r.p * r.u, s: 0, ok: !r.bad && r.c !== 'm' && r.k > 0 && r.p / r.k >= q.p / q.k };
  const st = stepOf(r), max = r.k < 250 ? 5 : 2.5, min = st === 1 ? 1 : 0.75;
  const m = Math.max(min, Math.min(max, Math.round(q.k * 0.3 / r.k / st) * st)), k = r.k * m, p = r.p * m, a = k / q.k, b = p / q.p;
  return { m, k, p, s: Math.max(0, Math.abs(a - 0.3) - 0.02) * 20 + Math.max(0, 0.27 - b) * 15 + Math.max(0, b - 0.42) * 10, ok: !r.bad && !r.no && Math.abs(a - 0.3) < 0.05 && b >= 0.27 && b <= 0.46 };
}

// ---------- Semana ----------
export const VEG = ['Brócolos', 'Feijão-verde', 'Couve-flor', 'Courgette', 'Abóbora', 'Espinafres'], VK = 0.35, VP = 0.02;
export const SLOTS = [0, 1, 0, 1, 0, 2, 0, 2, 0, 2]; // almoço e jantar, de segunda a sexta
export const newWeek = (r, o = {}) => ({ r, sl: [...SLOTS], v: o.v ? { ...o.v, s: [...o.v.s] } : { me: 0, she: 0, s: ['Brócolos', 'Feijão-verde'] }, bud: o.bud ?? 100, got: [], have: [], pot: {}, ok: [], ls: {}, lb: o.lb ?? 20 });
export const count = (w, i) => w.sl.filter(x => x === i).length;
export const cold = (w, i) => w.sl.slice(0, 6).filter(x => x === i).length; // segunda a quarta ficam no frigorífico
export const doses = (w, i) => (w.r[i].me + w.r[i].she) * count(w, i);
export const vegT = w => (w.v.me + w.v.she) * 10;
export const planWeek = d => dow(d) > 4 ? add(monday(d), 7) : monday(d); // ao fim de semana já se prepara a seguinte
// Gramas de cada marmita, só depois de pesar a comida
export function grams(w, i, who) {
  const g = w.pot[w.r[i].id], n = count(w, i), t = w.r[i].me + w.r[i].she;
  return g && n && t ? Math.round(g / n * w.r[i][who] / t / 5) * 5 : null;
}

// ---------- Compras ----------
// Com preços das lojas (pr): b = unidades por embalagem, c = preço dela. Sem preço conhecido, np = 1 e não entra na soma.
const put = (o, k, n, q, u, s, e, pr, id) => { if (!o[k]) { o[k] = { k, n, q: 0, u, s, e }; if (pr) { const p = pr[id]; Object.assign(o[k], { id, e: p?.[0] || 0 }, p ? p[1] ? { b: p[1], c: p[2] } : {} : { np: 1 }); } } o[k].q += q; };
function addRec(o, x, r, f, ing, pre = '', pr) {
  for (let [c, q] of r.q) {
    let [n, u, s, e] = ing[c]; q *= f;
    if (c === 'cxm') { c = 'mai'; n = 'Massa integral'; q /= 2.3; e *= 2.3; } // compra-se crua
    if (c === 'gem') c = 'ovo';
    put(o, pre + c, n, q, u, s, e, pr, c);
  }
  for (const t of r.x) x.push({ k: 'X:' + t.slice(0, 36), n: t, r: r.n });
}
// O que se gasta da embalagem, e o que se paga na caixa (embalagens inteiras)
export const used = x => x.q * x.e;
export const packs = x => Math.max(1, Math.ceil(x.q / x.b - 0.01));
export const cost = x => x.b ? packs(x) * x.c : (x.u === 'g' || x.u === 'ml' ? x.q : Math.ceil(x.q - 0.01)) * x.e;
export const sum = (l, have = [], f = cost) => l.reduce((a, x) => a + (have.includes(x.k) ? 0 : f(x)), 0);
export function shop(w, cat) {
  const o = {}, x = [];
  w.r.forEach((v, i) => { const r = cat.by[v.id]; if (r && count(w, i)) addRec(o, x, r, doses(w, i) / r.d, cat.ing, '', cat.pr); });
  if (vegT(w)) for (const v of w.v.s) put(o, 'V:' + v, v, vegT(w) / w.v.s.length / 0.8, 'g', 'Fruta e legumes', 0.003, cat.pr, 'V:' + v);
  return { l: Object.values(o), x };
}
export function shopSnacks(w, cat) {
  const o = {}, x = [];
  for (const [id, n] of Object.entries(w.ls)) if (cat.by[id]) addRec(o, x, cat.by[id], n, cat.ing, 'L:', cat.pr);
  return { l: Object.values(o), x: x.map(v => ({ ...v, k: 'L' + v.k })) };
}
const dec = v => v.toLocaleString('pt-PT', { maximumFractionDigits: 2 });
const PL = { dentes: 'dente', fatias: 'fatia' };
// Para comprar, arredonda para cima. Para cozinhar, mostra o valor certo.
export function qty(q, u, exact) {
  if (u === 'g' || u === 'ml') { const v = exact ? Math.round(q) : Math.ceil(q / 10 - 0.01) * 10; return v >= 1000 ? `${dec(Math.round(v / 10) / 100)} ${u === 'g' ? 'kg' : 'L'}` : `${v} ${u}`; }
  const v = exact ? Math.round(q * 4) / 4 || 0.25 : Math.ceil(q - 0.01);
  return u === 'un' ? dec(v) : `${dec(v)} ${v <= 1 ? PL[u] || u : u}`;
}

// ---------- Sugestões ----------
const kind = r => ['cam', 'atu', 'pes', 'fra', 'pic', 'alm'].find(c => r.q.some(v => v[0] === c)) || '';
export function suggest(cat, q, { she = 1, bud = 100, v, avoid = [], seen = [] } = {}) {
  const c = cat.rec.filter(r => r.c === 'r' && r.m && !r.bad && !r.no).map(r => ({ r, f: fit(r, q) })).sort((a, b) => a.f.s - b.f.s).slice(0, 16);
  const pen = c.map(({ r, f }) => f.s + (f.ok ? 0 : 0.8) + (r.lt ? 0 : 0.9) + (avoid.includes(r.id) ? 1.5 : 0) + seen.filter(i => i === r.id).length * 2);
  const base = newWeek([]); if (v) base.v = v;
  const each = c.map(({ r, f }) => { const o = {}; addRec(o, [], r, (f.m + (r.w === 'dose' ? she : Math.max(1, Math.round(f.m * 0.75)))) / r.d, cat.ing, '', cat.pr); return Object.values(o); });
  const vc = sum(shop({ ...base, r: [] }, cat).l); let best = null;
  const price = l => { const o = {}; l.forEach((i, j) => { for (const x of each[i]) { o[x.k] ??= { ...x, q: 0 }; o[x.k].q += x.q * [5, 2, 3][j]; } }); return sum(Object.values(o)) + vc; };
  for (let a = 0; a < c.length; a++) if (c[a].r.fz) for (let d = 0; d < c.length; d++) if (d !== a && c[d].r.fz) for (let b = 0; b < c.length; b++) if (b !== a && b !== d) {
    const l = [a, b, d], t = price(l), s = l.reduce((x, i) => x + pen[i], 0) + (3 - new Set(l.map(i => kind(c[i].r))).size) * 0.6 + (t > bud * 1.2 ? 4 + (t - bud * 1.2) / 5 : t > bud ? 0.4 : 0);
    if (!best || s < best.s) best = { s, l };
  }
  return best && best.l.map(i => ({ id: c[i].r.id, me: c[i].f.m, she: c[i].r.w === 'dose' ? she : Math.max(1, Math.round(c[i].f.m * 0.75)) }));
}
// Um dia completo: pequeno-almoço, 2 pratos e 1 a 3 coisas pequenas, perto das calorias e com a proteína cumprida
export function dayFor(cat, q, seed = 0) {
  let z = (seed + 1) * 7919; const rnd = n => { z = (z * 48271) % 2147483647; return z % n; };
  const g = c => cat.rec.filter(r => r.c === c).map(r => ({ r, f: fit(r, q) })).filter(x => x.f.ok), P = g('p'), R = g('r'), L = [...g('l'), ...g('s')];
  if (!P.length || R.length < 2 || !L.length) return null;
  let best = null;
  for (let n = 0; n < 500; n++) {
    const a = R[rnd(R.length)], b = R[rnd(R.length)]; if (a === b) continue;
    const l = [['Pequeno-almoço', P[rnd(P.length)]], ['Almoço', a], ['Lanche', L[rnd(L.length)]], ['Jantar', b]];
    let k = l.reduce((t, x) => t + x[1].f.k, 0), p = l.reduce((t, x) => t + x[1].f.p, 0);
    for (let j = 0; j < 2 && q.k - k > q.k * 0.05; j++) { const e = L[rnd(L.length)]; if (l.some(x => x[1].r === e.r)) continue; l.push([j ? 'Outro lanche' : 'Sobremesa ou lanche', e]); k += e.f.k; p += e.f.p; }
    const s = Math.abs(k / q.k - 1) + Math.max(0, 1 - p / q.p) * 3 + Math.max(0, p / q.p - 1.3);
    if (!best || s < best.s) best = { s, l, k, p };
    if (best.s < 0.02) break;
  }
  return best && best.s <= 0.06 ? best : null;
}
