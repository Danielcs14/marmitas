// Resumo da semana. Só contas, sem ecrãs.
import * as C from './calc.js';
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
