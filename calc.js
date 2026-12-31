// Contas da app. Sem ecrãs nem armazenamento, para poderem ser testadas sozinhas.
const two = n => String(n).padStart(2, '0');
export const key = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const add = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
export const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const dow = k => (parse(k).getDay() + 6) % 7; // 0 = segunda
export const monday = k => add(k, -dow(k));
export const num = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return x > 0 ? x : 0; };

export const ageOn = (p, day) => p.age + Math.max(0, Math.floor(diff(p.ageOn, day) / 365.25));
export const bmi = (p, w) => w / (p.h / 100) ** 2;

// Objetivos. r = % do peso por semana (negativo = perder), cap = desvio máximo em relação ao gasto,
// lo/hi = zona da avaliação em % por semana. Fontes no ecrã "Em que se baseia".
export const GOALS = {
  devagar: { r: -0.25, cap: 0.2, lo: 0.12, hi: 1 },
  perder: { r: -0.5, cap: 0.2, lo: 0.25, hi: 1 },
  rapido: { r: -1, cap: 0.25, lo: 0.35, hi: 1 },
  manter: { r: 0, cap: 0 },
  ganhar: { r: 0.25, cap: 0.1 },
};
// Trabalho e treinos em separado. 1,4 é o mínimo da FAO para uma vida sentada.
// Até 3 treinos não somam nada: preferimos contar por baixo e subir na avaliação.
export const JOB = { p: 1.4, m: 1.55, f: 1.7 }, TRAIN = { 0: 0, 4: 0.1, 6: 0.2 };
export const activity = (job, tr) => Math.round((JOB[job] + TRAIN[tr]) * 100) / 100;
const base = (p, w, day) => 10 * w + 6.25 * p.h - 5 * ageOn(p, day) + (p.sx === 'h' ? 5 : -161);
const minimum = (p, b) => Math.ceil(Math.max(b, p.sx === 'h' ? 1500 : 1200) / 10) * 10;

// Em "pessoal" a pessoa escolhe as calorias: o sentido vem da diferença para o gasto.
export function goalOf(p, w, day) {
  if (p.goal !== 'pessoal') return GOALS[p.goal] ?? GOALS.perder;
  const d = p.kc / (base(p, w, day) * p.act) - 1;
  return d < -0.05 ? { r: -0.25, lo: 0.12, hi: 1 } : d > 0.05 ? { r: 0.25 } : { r: 0 };
}
// Limites do que se pode escolher: 1% do peso por semana, o mínimo, e 20% acima do gasto
export function bounds(p, w, day) {
  const b = base(p, w, day), t = b * p.act, lo = bmi(p, w) < 18.5 ? t : t - w * 11;
  const min = Math.max(minimum(p, b), Math.ceil(lo / 10) * 10);
  return [min, Math.max(min, Math.floor(t * 1.2 / 10) * 10)];
}

// Mifflin-St Jeor x atividade x objetivo.
// Mínimo: o maior entre o corpo em repouso e 1500 (homem) ou 1200 (mulher).
export function needs(p, w, day, adj = 0) {
  const b = base(p, w, day), t = b * p.act, floor = minimum(p, b), g = goalOf(p, w, day);
  const low = bmi(p, w) < 18.5 && g.r <= 0; // abaixo do peso: nunca reduzir
  let want;
  if (p.goal === 'pessoal') { const [lo, hi] = bounds(p, w, day); want = Math.max(lo, Math.min(hi, p.kc + adj)); }
  else {
    const step = Math.min(w * Math.abs(g.r) / 100 * 7700 / 7, t * g.cap) * Math.sign(g.r);
    want = low ? (g.r < 0 ? t : Math.min(Math.max(t, t + adj), t * 1.2)) : Math.min(t + step + adj, g.r < 0 ? t : t * 1.2);
  }
  const k = Math.max(floor, Math.round(want / 10) * 10);
  return { b, t, floor, low, k, g, def: Math.max(0, t - k), up: Math.max(0, k - t), p: Math.round(2 * Math.min(w, 30 * (p.h / 100) ** 2)) };
}

export const weights = days => Object.keys(days).filter(d => days[d].w).sort().map(d => [d, days[d].w]);

// Média dos 7 dias até cada pesagem: tira os altos e baixos da água.
export function trend(ws) {
  return ws.map(([d], i) => {
    let s = 0, n = 0;
    for (let j = i; j >= 0 && diff(ws[j][0], d) < 7; j--) { s += ws[j][1]; n++; }
    return [d, s / n];
  });
}

export function slope(ws) { // kg por dia, por regressão linear
  if (ws.length < 2) return 0;
  const x = ws.map(([d]) => diff(ws[0][0], d)), y = ws.map(a => a[1]);
  const mx = x.reduce((a, b) => a + b) / x.length, my = y.reduce((a, b) => a + b) / y.length;
  const sxx = x.reduce((a, v) => a + (v - mx) ** 2, 0);
  return sxx ? x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / sxx : 0;
}

// Sábado do fim de semana sobre o qual perguntar
export const weekendOf = day => { const n = dow(day); return n >= 5 ? add(day, 5 - n) : add(monday(day), -2); };

const FOOD = { sim: 1, quase: 0.5, nao: 0 };

// Avaliação no fim do período. Os limites 0,25% e 1%, os 45% de pesagens, os 70% de comida e os passos de 100 e 150 kcal
// são escolhas prudentes da app. As fontes dos estudos estão no ecrã "Em que se baseia".
export function evaluate(s, today) {
  const c = s.plans.at(-1), P = s.profile, first = diff(s.start, c.from) < 14;
  const n = Math.max(0, diff(c.from, today)), days = [];
  for (let i = 0; i < n; i++) days.push(add(c.from, i));
  const get = d => s.days[d] || {};
  const wd = days.filter(d => get(d).w).length, fd = days.filter(d => get(d).food in FOOD);
  const adh = fd.length ? fd.reduce((a, d) => a + FOOD[get(d).food], 0) / fd.length : 0;
  const all = days.filter(d => get(d).w).map(d => [d, get(d).w]);
  const pts = first ? all.filter(([d]) => diff(c.from, d) >= 7) : all; // a primeira semana é muita água
  const last = all.filter(([d]) => diff(d, days.at(-1)) < 7);
  const w1 = last.length ? last.reduce((a, x) => a + x[1], 0) / last.length : c.w;
  const pc = pts.length > 1 ? -slope(pts) * 7 / w1 * 100 : 0;
  const wks = Object.keys(s.weekends).filter(d => d >= c.from && d < today && s.weekends[d].f);
  const off = wks.filter(d => s.weekends[d].f === 'Muito fora').length;
  const before = s.waist.filter(x => x.d <= c.from).at(-1), after = s.waist.filter(x => x.d > c.from).at(-1);
  const waist = before && after ? after.cm - before.cm : null;
  const r = { n, wd, ld: fd.length, adh, pc, w0: c.w, w1, off, wks: wks.length, waist, k0: c.k, adj: c.adj };
  const nx = needs(P, w1, today, c.adj), g = nx.g;
  const keep = code => ({ ...r, code, k: c.k, p: c.p });
  const to = (code, target) => {
    const adj = target - needs(P, w1, today).k, q = needs(P, w1, today, adj);
    return { ...r, code, k: q.k, p: q.p, adj };
  };
  if (!n || wd < n * 0.45 || fd.length < n * 0.7 || pts.length < 6) return keep('dados');
  if (g.r === 0) {
    if (pc > 0.25) return to('m-desce', c.k + 100);
    if (pc >= -0.25) return keep('m-ok');
    if (off >= 2) return keep('fds');
    if (adh < 0.7) return keep('plano');
    return c.k <= nx.floor ? keep('minimo') : to('m-sobe', c.k - 100);
  }
  if (g.r > 0) {
    if (pc < -0.5) return to('g-rapido', c.k - 100);
    if (pc <= -0.1) return keep('g-ok');
    if (adh < 0.7) return keep('plano');
    return to('g-parado', c.k + 100);
  }
  if (nx.low) return { ...r, code: 'baixo', k: nx.k, p: nx.p, adj: 0 };
  if (pc > g.hi) return to('rapido', c.k + 150);
  if (pc >= g.lo) return { ...r, code: 'ritmo', k: Math.min(c.k, nx.k), p: nx.p };
  if (waist !== null && waist <= -2) return keep('cintura');
  if (off >= 2) return keep('fds');
  if (adh < 0.7) return keep('plano');
  if (c.k <= nx.floor) return keep('minimo');
  return to('ajuste', c.k - 100);
}
