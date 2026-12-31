// Resumo da semana, avisos e dados do widget. Só contas, sem ecrãs.
import * as C from './calc.js';
import { SPORTS } from './dados.js';
const avg = l => l.length ? l.reduce((a, x) => a + x, 0) / l.length : null;
// Ao domingo resume a semana que acaba; nos outros dias, a última completa
export const summaryWeek = T => C.dow(T) === 6 ? C.monday(T) : C.add(C.monday(T), -7);
export function summary(s, m) {
  if (!s.start || C.add(m, 6) < s.start) return null;
  const days = k => Array.from({ length: 7 }, (_, i) => s.days[C.add(k, i)] || {}), D = days(m), ws = l => l.filter(x => x.w).map(x => x.w);
  const a = ws(D), b = ws(days(C.add(m, -7))), tr = D.filter(x => x.train?.sp), pl = s.plans.filter(p => p.from <= C.add(m, 6)).at(-1) || s.plans[0];
  // Um dia com uma só refeição escrita não mostra a proteína desse dia
  const pr = D.filter(x => (x.meals || []).length > 1).map(x => x.meals.reduce((t, y) => t + y.p, 0));
  const r = { m, w: avg(a), nw: a.length, dw: a.length > 1 && b.length > 1 ? avg(a) - avg(b) : null, tr: tr.length, min: tr.reduce((t, x) => t + Object.values(x.train.sp).reduce((q, y) => q + (y.min || 0), 0), 0), p: avg(pr), np: pr.length, meta: pl.p, food: D.filter(x => x.food).length };
  r.tip = r.nw < 3 ? 'Pesa-te de 2 em 2 dias. Assim a média fica mais certa.' : r.food < 5 ? 'Marca se comeste perto da meta em pelo menos 5 dias. É isso que permite avaliar o plano.' : r.np > 2 && r.p < r.meta * 0.9 ? 'Junta uma fonte de proteína ao pequeno-almoço ou ao lanche.' : !r.tr ? 'Escolhe já os dias de treino da próxima semana.' : 'Continua assim. A próxima semana pode ser igual a esta.';
  return r;
}
// Avisos: horas de cada um, ou vazio se estiver desligado
export const AV = { p: ['Dia de pesagem', 'De 2 em 2 dias', '08:00'], r: ['Atualizar os dados', 'Todos os dias', '21:30'], d: ['Descongelar', 'Quarta e quinta', '21:00'], c: ['Guardar uma cópia', 'No dia 1 de cada mês', '11:00'] };
export const hours = x => Object.fromEntries(Object.entries(AV).map(([k, v]) => [k, x?.[k] === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(x?.[k]) ? x[k] : v[2]]));
// O widget só recebe formas: a linha do peso vai de 0 a 1, sem quilos nem calorias.
export function widgetData(s, T, n, c = 'verde') {
  const m = C.monday(T), tr = C.trend(C.weights(s.days)).slice(-30), v = tr.map(x => x[1]), lo = Math.min(...v), hi = Math.max(...v), r = Math.max(hi - lo, 1), f = tr[0]?.[0];
  const h = s.days[T]?.train;
  return { v: 1, s: s.start, m, c, h: [T, h?.sp ? Object.keys(h.sp) : h?.rest ? [''] : []], n: hours(n), t: Array.from({ length: 7 }, (_, i) => { const x = s.days[C.add(m, i)]?.train; return x?.sp ? 2 : x?.rest ? 1 : 0; }), w: tr.map(x => [C.diff(f, x[0]), Math.round((x[1] - (lo + hi) / 2) / r * 1000) / 1000 + 0.5]) };
}
export const widgetUrl = d => 'scriptable:///run?scriptName=Marmitas&d=' + encodeURIComponent(JSON.stringify(d));
// Treinos escolhidos no widget. Nunca troca o que já está escrito e ignora o que não conhece.
export function takeTrain(s, T, text, seen = []) {
  let l; try { l = JSON.parse(text); } catch { return { n: 0, ids: [] }; }
  const ids = []; let n = 0;
  for (const x of Array.isArray(l) ? l.slice(0, 60) : []) {
    if (!x || !Number.isSafeInteger(x.i) || x.i <= 0) continue; ids.push(x.i);
    if (seen.includes(x.i) || !/^\d{4}-\d{2}-\d{2}$/.test(x.d) || C.key(C.parse(x.d)) !== x.d || x.d > T || x.d < s.start || C.diff(x.d, T) > 60) continue;
    const d = s.days[x.d] ??= {}, sp = d.train?.sp;
    // Sem tempo escolhido fica sem tempo: a app nunca o inventa
    if (x.s === '') { if (!d.train) { d.train = { rest: true }; n++; } }
    else if (SPORTS.includes(x.s) && Number.isInteger(x.m) && x.m >= 0 && x.m <= 600 && !sp?.[x.s]) { d.train = { sp: { ...sp, [x.s]: x.m ? { min: x.m } : {} }, ef: d.train?.ef || 'Médio' }; n++; }
    if (!Object.keys(d).length) delete s.days[x.d];
  }
  return { n, ids };
}
