import * as C from './calc.js';
import * as X from './extra.js';
import * as D from './dados.js';
import { STUDIES, CHOICES } from './estudos.js';
import { mesa } from './mesa.js';

const $ = q => document.querySelector(q);
const I = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.600 18.400 7 17M17 7l1.400-1.400"/>', up: '<path d="M4 17l5-5 4 3 7-8"/><path d="M15 7h5v5"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',
  Corrida: '<circle cx="15" cy="4.500" r="1.800"/><path d="M7 9l4-2 3 2-2.500 5 3.500 2.500V21M11.500 14L9 17H5M14 9l2 2.500h3"/>', Caminhada: '<circle cx="12.500" cy="4.500" r="1.800"/><path d="M12 8v6l3 3 1 4M12 14l-2 3-2 4M12 8l-3 2-1 3M12 8l3 3 2 1"/>', 'Ginásio': '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>', Hyrox: '<path d="M13 3L5 13.500h6L10 21l8-10.500h-6z"/>', Bicicleta: '<circle cx="6" cy="16" r="3.500"/><circle cx="18" cy="16" r="3.500"/><path d="M6 16l4-7h5l3 7M10 9l3 7H6M14 6h2"/>', 'Natação': '<path d="M3 18c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0M5 14l6-5 4 5M11 9l3-2"/><circle cx="18" cy="10" r="1.800"/>', Jogo: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M3.500 12h17"/>', Outro: '<path d="M12 5v14M5 12h14"/>',
  cor: '<path d="M12 3c4 4.500 6 7.300 6 10.500a6 6 0 0 1-12 0C6 10.300 8 7.500 12 3zM9 14a3 3 0 0 0 3 3"/>', luz: '<path d="M9 18h6M10 21h4M8 14.500a6 6 0 1 1 8 0c-.7.700-1 1.500-1 2.500H9c0-1-.3-1.800-1-2.500z"/>', leg: '<path d="M5 19C4 10 10 5 19 5c0 9-5 15-14 14zM5 19l7-7"/>', more: '<path d="M12 5v14M5 12h14"/>', less: '<path d="M5 12h14"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', save: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19h14"/>',
};
I.sino = '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15z"/><path d="M10 20.500h4"/>'; I.cal = '<rect x="4" y="5.500" width="16" height="14.500" rx="4"/><path d="M8 3v4M16 3v4M4 10.500h16"/>'; I.bag = '<path d="M5.500 8.500h13l-1 11.500h-11z"/><path d="M9 8.500V7a3 3 0 0 1 6 0v1.500"/>';
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nf = (v, d = 0) => v.toLocaleString('pt-PT', { minimumFractionDigits: d, maximumFractionDigits: d });
const sg = (v, d = 1) => (v > 0.0499 ? '+' : v < -0.0499 ? '−' : '') + nf(Math.abs(v), d);
const WD = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'], SD = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const fdate = d => C.parse(d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' });
const dayName = d => d === T ? 'Hoje' : d === C.add(T, -1) ? 'Ontem' : WD[C.dow(d)];
const hm = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
const km = v => v.toLocaleString('pt-PT', { maximumFractionDigits: 2 }) + ' km';
const lt = v => v.toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
const slT = v => v ? `${Math.floor(v)} h${v % 1 ? ' 30' : ''}` : 'Desliza para registar';
const KM = ['Corrida', 'Caminhada', 'Bicicleta', 'Natação'], WATER = 2, VEG = 3;
const seg = (a, on, l) => `<div class="seg">${l.map(([v, t]) => `<button class="${on == v ? 'on' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${on == v}">${t}</button>`).join('')}</div>`;
const step = (a, x, lab) => `<button class="ic mini sage" data-a="${a}" data-v="${x}" aria-label="${lab}">${ic(x < 0 ? 'less' : 'more')}</button>`;

let s, T = C.key(new Date()), pics = [];
const U = { tab: 0, day: T, dm: 'treino', range: 1, wk: 0, wd: null, view: 'f', sel: null };
const urls = new Map();
const pic = p => { if (!urls.has(p.id)) urls.set(p.id, URL.createObjectURL(new Blob([p.buf], { type: 'image/jpeg' }))); return urls.get(p.id); };
const dropUrl = id => { URL.revokeObjectURL(urls.get(id)); urls.delete(id); };
const plan = () => s.plans.at(-1);
const day = (d = U.day) => s.days[d] || {};
const persist = () => D.save(s).catch(() => toast('Não consegui guardar. Faz uma cópia no Perfil.', 5000));
function put(o, d = U.day) {
  const x = { ...day(d), ...o };
  for (const k in x) if (x[k] === undefined || x[k] === null) delete x[k];
  if (Object.keys(x).length) s.days[d] = x; else delete s.days[d];
  return persist();
}
let tt;
function toast(m, ms = 2000) { $('#toast').textContent = m; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), ms); }
let back;
function open(h, t = '', lock = false) {
  if (!$('#sheet').classList.contains('on')) back = document.activeElement;
  $('#sheet').innerHTML = `<div class="fx sb shd"><h2>${t}</h2>${lock ? '' : '<button class="pill" data-a="close" style="color:var(--gd)">Fechar</button>'}</div>${h}`;
  $('#sheet').setAttribute('aria-label', t); $('#sheet').dataset.lock = lock ? 1 : '';
  $('#sheet').scrollTop = 0; $('#sheet').classList.add('on'); $('#dim').classList.add('on');
  $('#view').inert = $('#nav').inert = true; $('#sheet').focus({ preventScroll: true });
}
function shut() {
  if (!$('#sheet').classList.contains('on')) return;
  document.activeElement?.blur();
  $('#sheet').classList.remove('on'); $('#dim').classList.remove('on'); $('#view').inert = $('#nav').inert = false;
  if (back?.isConnected) back.focus({ preventScroll: true });
}

const F = mesa({ get s() { return s; }, get T() { return T; }, go: t => go(t), row: (...a) => row(...a), draw: () => draw(), $, ic, esc, nf, seg, toast, persist, put, day, plan, open, shut, U, WD, SD });

// ---------- Treinos ----------
const tot = sp => Object.values(sp || {}).reduce((a, x) => ({ min: a.min + (x.min || 0), km: a.km + (x.km || 0) }), { min: 0, km: 0 });
const sumT = x => [x.min ? hm(x.min) : '', x.km ? km(x.km) : ''].filter(Boolean).join(', ');
const dmin = x => Math.round(C.num(x.h) * 60 + C.num(x.min));
const okT = () => { const v = Object.values(U.dr.sp); return v.length > 0 && v.every(x => (dmin(x) || C.num(x.km)) && dmin(x) <= 1440 && C.num(x.km) <= 500); };
function pace(n) {
  const x = U.dr.sp[n], m = dmin(x), k = C.num(x.km); if (!m || !k) return '';
  if (n === 'Bicicleta') return nf(k / m * 60, 1) + ' km/h';
  const q = Math.round(m / k * (n === 'Natação' ? 0.1 : 1) * 60);
  return `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}${n === 'Natação' ? ' por 100 m' : ' por km'}`;
}
function draft(add) {
  const t = day().train, sp = {};
  for (const [n, x] of Object.entries(t?.sp || {})) sp[n] = { h: x.min >= 60 ? String(Math.floor(x.min / 60)) : '', min: x.min % 60 ? String(x.min % 60) : '', km: x.km ? String(x.km).replace('.', ',') : '' };
  if (add) sp[add] ??= {};
  U.dr = { sp, ef: t?.ef || 'Médio' };
}
function trainH() {
  const d = U.dr, on = Object.keys(d.sp);
  const f = (n, k, u, l, m, p) => `<label class="fld"><input inputmode="${k === 'km' ? 'decimal' : 'numeric'}" maxlength="${m}" placeholder="${p}" value="${esc(d.sp[n][k])}" data-t="${n},${k}" aria-label="${l} de ${n}">${u}</label>`;
  return `<div class="chips" style="margin-top:4px">${D.SPORTS.map(n => `<button class="${d.sp[n] ? 'on' : ''}" data-a="sp" data-v="${n}" aria-pressed="${!!d.sp[n]}">${ic(n)}${n}</button>`).join('')}</div>
${on.map(n => `<div class="mini" style="margin-top:12px"><div class="fx sb"><b style="font-size:18px">${n}</b><span class="mut" id="pc-${n}">${pace(n)}</span></div><div class="fx" style="margin-top:8px;gap:8px">${f(n, 'h', 'h', 'Horas', 2, '0')}${f(n, 'min', 'min', 'Minutos', 3, '0')}${KM.includes(n) ? f(n, 'km', 'km', 'Quilómetros', 6, '0,00') : ''}</div></div>`).join('')}
${on.length ? `<div style="margin-top:12px">${seg('ef', d.ef, ['Leve', 'Médio', 'Forte'].map(x => [x, x]))}</div>` : '<p class="mut" style="text-align:center;margin-top:16px">Escolhe um ou mais desportos.</p>'}
<button class="pill pr wide" id="tsv" data-a="tsave" ${okT() ? '' : 'disabled'}>Guardar treino</button>${day().train ? '<button class="pill lnk bad" data-a="tdel">Apagar este registo</button>' : ''}`;
}
const openT = () => open(`<div id="trb">${trainH()}</div>`, U.day === T ? 'Treino de hoje' : `Treino, ${dayName(U.day).toLowerCase()}`);
const reT = () => { const y = $('#sheet').scrollTop; $('#trb').innerHTML = trainH(); $('#sheet').scrollTop = y; };

// ---------- Hoje ----------
const M = {
  treino: ['Treino', d => tot(day(d).train?.sp).min, v => v ? hm(v) : '0 min', 'sum', 0, 60],
  km: ['Distância', d => tot(day(d).train?.sp).km, km, 'sum', 0, 8],
  agua: ['Água', d => day(d).water || 0, v => lt(v) + ' L', 'avg', WATER],
  sono: ['Sono', d => day(d).sleep || 0, v => { const m = Math.round(v * 60); return m ? hm(m) : '0 h'; }, 'avg', 7],
  leg: ['Legumes', d => day(d).veg || 0, v => nf(v, v % 1 ? 1 : 0) + (v === 1 ? ' dose' : ' doses'), 'avg', VEG],
  prot: ['Proteína', d => F.eaten(d).p, v => nf(v) + ' g', 'avg', () => plan().p],
  kcal: ['Calorias', d => F.eaten(d).k, v => nf(v) + ' kcal', 'avg', () => plan().k],
  peso: ['Peso', d => day(d).w || 0, v => nf(v, 1) + ' kg', 'last', 0],
};
const daysOf = m => SD.map((_, i) => C.add(m, i));
function dash() {
  const [, get, f, how, g0, min0] = M[U.dm], g = typeof g0 === 'function' ? g0() : g0, ds = daysOf(C.monday(U.day)), v = ds.map(get), i = C.dow(U.day), has = v.filter(Boolean);
  const lo = Math.min(...has) - 0.6, hi = Math.max(...has) + 0.3, mx = Math.max((g || min0) * 1.15, ...v);
  const ht = x => !x ? 0 : how === 'last' ? (x - lo) / (hi - lo) * 100 : Math.max(6, x / mx * 100);
  const sum = v.reduce((a, x) => a + x, 0), tr = C.trend(C.weights(s.days)).at(-1);
  const side = how === 'sum' ? ['total da semana', f(sum)] : how === 'avg' ? ['média dos dias registados', has.length ? f(sum / has.length) : '–'] : ['tendência', tr ? f(tr[1]) : '–'];
  const n = C.diff(s.start, T) + 1, tw = Object.values(s.days).filter(x => x.train?.sp).length, fd = Object.keys(s.days).filter(d => d >= s.start).length;
  return `<div class="gl c"><h2>O teu progresso</h2><div class="sh" style="margin:12px -20px 14px;padding:0 20px">${Object.entries(M).map(([a, x]) => `<button class="pill ${a === U.dm ? 'on' : 'mini'}" data-a="dm" data-v="${a}" aria-pressed="${a === U.dm}">${x[0]}</button>`).join('')}</div>
<div class="fx sb"><div><b style="font-size:30px;letter-spacing:-1px;line-height:1.1">${v[i] ? f(v[i]) : how === 'sum' ? f(0) : 'Por registar'}</b><span class="mut" style="display:block">${dayName(U.day).toLowerCase()}${g ? ', meta ' + f(g) : ''}</span></div><div style="text-align:right"><b style="font-size:18px">${side[1]}</b><span class="mut" style="display:block">${side[0]}</span></div></div>
<div class="wkb m-${U.dm}" style="margin-top:12px">${ds.map((d, j) => `<button class="${j === i ? 'on' : ''}" data-a="day" data-v="${d}" ${d > T ? 'disabled' : ''} aria-label="${WD[j]}: ${v[j] ? f(v[j]) : 'sem registo'}"><span><i style="height:${ht(v[j])}%"></i></span>${SD[j]}</button>`).join('')}</div>
<div class="hr" style="margin-top:14px"><div class="fx sb"><b>90 dias</b><span class="mut">${n < 90 ? `faltam ${90 - n}` : 'completos'}</span></div><div class="bar" style="margin:8px 0 12px"><i style="width:${Math.min(100, n / 90 * 100)}%"></i></div><div class="fx sb">${[[tr ? sg(tr[1] - s.plans[0].w) + ' kg' : '–', 'desde o início'], [tw, tw === 1 ? 'treino' : 'treinos'], [`${fd} de ${n}`, 'dias registados']].map(([a, b]) => `<div><b style="font-size:19px">${a}</b><span class="mut" style="display:block">${b}</span></div>`).join('')}</div></div></div>`;
}
const DONE = x => [['Peso', x.w], ['Comida', x.food], ['Água', x.water], ['Legumes', x.veg], ['Sono', x.sleep], ['Treino', x.train]];
function tip(x) {
  if (!x.w) return 'Pesa-te de manhã, antes de comer e sempre da mesma forma. Quanto mais dias, mais certa fica a avaliação.';
  if (x.sleep && x.sleep < 7) return 'Dormiste pouco. Se der, deita-te mais cedo hoje.';
  if (!x.food) return 'No fim do dia, marca como correu a comida. Conta para a avaliação.';
  if (!x.veg) return 'Junta uma dose de legumes à próxima refeição.';
  if ((x.water || 0) < WATER) return `Faltam ${lt(WATER - (x.water || 0))} L para a tua meta de água.`;
  return DONE(x).every(a => a[1]) ? 'Tudo registado. Bom descanso!' : 'Vais bem. Falta só marcar o resto do dia.';
}
const wkEnd = () => C.weekendOf(U.day);
const row = (a, i, t, u, r) => `<button class="gl c fx w100" style="text-align:left" data-a="${a}"><span class="ic sage dk">${ic(i)}</span><span class="f1"><b>${t}</b><span class="mut" style="display:block">${u}</span></span>${r || ic('r')}</button>`;
function weekendCard() {
  const d = wkEnd(), w = s.weekends[d]; if (C.add(d, 1) < s.start) return '';
  const now = C.dow(U.day) > 4, any = w && (w.f || Object.values({ ...w.sat, ...w.sun }).some(Boolean));
  return row('we', any ? 'ok' : 'luz', now ? 'O que comeste no fim de semana?' : 'Como correu o fim de semana?', any ? (w.f ? w.f : 'Refeições escritas') : 'Escreve o que comeste e como correu', any ? '<b class="dk">Editar</b>' : '');
}
const GOAL_IN = { perder: 'perder só gordura', rapido: 'perder o máximo de peso', devagar: 'perder peso e manter a massa', pessoal: 'a meta que escolheste', manter: 'manter o peso', ganhar: 'ganhar massa' };
const evalReady = () => T >= plan().next;
function hoje() {
  const x = day(), c = plan(), done = DONE(x).filter(a => a[1]).length, n = C.diff(s.start, U.day) + 1, t = x.train, first = t?.sp && Object.keys(t.sp)[0];
  return `<div class="top"><div><p>${U.day === T ? `${esc(s.profile.name)}, dia ${n}${n <= 90 ? ' de 90' : ''}` : fdate(U.day)}</p><h1>${U.day === T ? WD[C.dow(T)] + (C.dow(T) < 5 ? '-feira' : '') : dayName(U.day)}</h1></div><button class="ic gl" data-a="tab" data-v="4" aria-label="O meu perfil">${ic('me')}</button></div>
<div class="fx sb" style="margin:-6px 0 12px"><button class="ar gl" data-a="day" data-v="${C.add(U.day, -1)}" ${U.day <= s.start ? 'disabled' : ''} aria-label="Dia anterior">${ic('l')}</button>${U.day === T ? `<span class="mut">${T > s.start ? 'Falta algo de ontem? Volta atrás.' : 'O teu primeiro dia'}</span>` : '<button class="dn" data-a="day" data-v="hoje">Voltar a hoje</button>'}<button class="ar gl" data-a="day" data-v="${C.add(U.day, 1)}" ${U.day >= T ? 'disabled' : ''} aria-label="Dia seguinte">${ic('r')}</button></div>
${s.profile.job ? '' : row('job', 'me', 'Acerta as tuas calorias', '2 perguntas novas: trabalho e treinos')}
${evalReady() && U.day === T ? `<button class="gl c fx trd" data-a="av"><span class="ic" style="background:rgba(255,255,255,.22)">${ic('up')}</span><span class="f1"><b style="font-size:19px">A tua avaliação está pronta</b><span style="display:block;font-size:14px;opacity:.92">Vê o que resultou</span></span></button>` : ''}
<div class="gl c">${F.ring()}</div>
${F.hojeMeals()}
<div class="gl c"><b>Comeste perto da meta?</b><div class="chips k3" style="margin-top:10px">${[['sim', 'Sim'], ['quase', 'Quase'], ['nao', 'Hoje não']].map(([v, l]) => `<button class="${x.food === v ? 'on' : ''}" data-a="food" data-v="${v}" aria-pressed="${x.food === v}">${v === 'nao' && U.day !== T ? 'Não' : l}</button>`).join('')}</div></div>
<button class="gl c fx w100" data-a="pesar"><span class="f1"><b>Peso</b><span class="mut" style="display:block">${x.w ? 'Guardado' : 'Toca para registar'}</span></span><b style="font-size:22px">${x.w ? nf(x.w, 1) + ' kg' : ''}</b>${ic(x.w ? 'ok' : 'r')}</button>
${t ? `<button class="gl c fx trd" data-a="train"><span class="ic" style="background:rgba(255,255,255,.22)">${ic(first || 'ok')}</span><span class="f1"><b style="font-size:19px">${t.rest ? 'Dia de descanso' : Object.keys(t.sp).join(' e ')}</b><span style="display:block;font-size:14px;opacity:.92">${t.rest ? 'Também faz parte do plano' : `${sumT(tot(t.sp)) || 'Falta o tempo'}, ${t.ef.toLowerCase()}`}</span></span><b>Editar</b></button>` : `<div class="gl c"><div class="fx sb"><h2>Treinaste${U.day === T ? ' hoje' : ''}?</h2><button class="dn" data-a="rest">Descansei</button></div><div class="chips" style="margin-top:8px">${['Hyrox', 'Corrida', 'Ginásio'].map(n => `<button data-a="trq" data-v="${n}">${ic(n)}${n}</button>`).join('')}<button data-a="train">${ic('more')}Outro</button></div></div>`}
<div class="gl c"><div class="fx sb"><h2>Hábitos</h2><span class="mut">${done} de 6 registos</span></div><div style="margin-top:12px"><div class="fx sb"><span><b>Água</b><span class="mut" style="display:block">${lt(x.water || 0)} de ${lt(WATER)} L</span></span><span class="fx" style="gap:10px"><button class="lf dk" ${x.water ? '' : 'disabled'} data-a="wat" data-v="-0.25" aria-label="Tirar 250 ml de água">${ic('less')}</button><span class="mut">250 ml</span><button class="lf on" style="transform:none" data-a="wat" data-v="0.25" aria-label="Juntar 250 ml de água">${ic('more')}</button></span></div><div class="bar" style="margin-top:12px"><i style="width:${Math.min(100, (x.water || 0) / WATER * 100)}%;background:linear-gradient(90deg,#6fd0f2,#1f86c4)"></i></div></div>
<div class="hr fx sb"><span><b>Legumes</b><span class="mut" style="display:block">${x.veg || 0} de ${VEG} doses</span></span><span class="fx" style="gap:8px">${[1, 2, 3].map(i => `<button class="lf ${x.veg >= i ? 'on' : ''}" data-a="leg" data-v="${i}" aria-label="${i} doses de legumes" aria-pressed="${x.veg >= i}">${ic('leg')}</button>`).join('')}</span></div>
<div class="hr"><div class="fx sb"><b>Sono</b><b id="sl" style="color:var(--slt)">${slT(x.sleep)}</b></div><input type="range" class="slp" id="slp" min="0" max="12" step="0.5" value="${x.sleep || 0}" style="--f:${(x.sleep || 0) / 12 * 100}%" aria-label="Horas de sono"></div></div>
${C.dow(T) === 6 && U.day === T && X.summary(s, X.summaryWeek(T)) ? row('res', 'up', 'O resumo da tua semana', 'Peso, treinos, proteína e uma sugestão') : ''}
${weekendCard()}
<div class="gl c fx" style="align-items:flex-start"><span class="ic sage dk">${ic('luz')}</span><p class="f1"><b>Dica</b><span style="display:block;margin-top:2px">${tip(x)}</span></p></div>
${C.diff(s.lastBackup || s.start, T) >= 14 ? row('copia', 'save', 'Faz uma cópia dos teus dados', s.lastBackup ? `A última foi a ${fdate(s.lastBackup)}` : 'Ainda não tens nenhuma') : ''}
${widRow()}${dash()}`;
}

// ---------- Peso ----------
function weighH(d) {
  const w = C.weights(s.days); U.wday = d;
  U.w = day(d).w || w.filter(x => x[0] <= d).at(-1)?.[1] || w[0]?.[1] || plan().w;
  U.mn = Math.max(35, Math.floor(U.w) - 10); U.mx = Math.min(250, Math.floor(U.w) + 11);
  return `<div class="fx" style="justify-content:center;gap:22px;margin-top:10px">${step('w', -0.1, 'Menos 100 gramas')}<div class="big" id="wv">${nf(U.w, 1)}</div>${step('w', 0.1, 'Mais 100 gramas')}</div><div class="ruler" style="${$('#sheet').classList.contains('on') ? 'margin-inline:0' : ''}"><div class="scr" id="scr"></div></div><button class="pill pr w100" data-a="wsave">${day(d).w ? 'Corrigir' : 'Guardar'}</button>${day(d).w && C.weights(s.days).length > 1 ? '<button class="pill lnk bad" data-a="wdel">Apagar este peso</button>' : ''}`;
}
function ruler() {
  const e = $('#scr'); if (!e) return;
  const st = 9, N = (U.mx - U.mn) * 10, h = e.clientWidth / 2; let t = '', drag = null;
  for (let i = 0; i <= N; i++) { const x = h + i * st; t += `<path d="M${x} 6v${i % 10 ? i % 5 ? 14 : 22 : 32}" style="stroke:var(--ink)" stroke-opacity="${i % 10 ? 0.25 : 0.6}" stroke-width="1.500"/>${i % 10 ? '' : `<text x="${x}" y="58" text-anchor="middle" font-size="13" style="fill:var(--mut)">${U.mn + i / 10}</text>`}`; }
  e.innerHTML = `<svg width="${N * st + 2 * h}" height="74" aria-hidden="true">${t}</svg>`; e.scrollLeft = (U.w - U.mn) * 10 * st;
  e.onscroll = () => { if (!e.isConnected || !$('#wv')) return; U.w = Math.max(U.mn, Math.min(U.mx, Math.round(U.mn * 10 + e.scrollLeft / st) / 10)); $('#wv').textContent = nf(U.w, 1); };
  e.onpointerdown = q => { if (q.pointerType === 'mouse') { drag = [q.clientX, e.scrollLeft]; e.setPointerCapture(q.pointerId); } };
  e.onpointermove = q => { if (drag) e.scrollLeft = drag[1] - (q.clientX - drag[0]); };
  e.onpointerup = e.onpointercancel = () => { drag = null; };
}

// ---------- Progresso ----------
function pace28() {
  const w = C.weights(s.days).filter(([d]) => C.diff(s.start, d) >= 7 && C.diff(d, T) < 28);
  if (w.length < 8 || C.diff(w[0][0], w.at(-1)[0]) < 10) return null;
  return C.slope(w);
}
function chart() {
  const ws = C.weights(s.days), tr = C.trend(ws), from = U.range === 0 ? C.add(T, -6) : ws[0][0];
  const vis = ws.map((x, i) => [x[0], x[1], tr[i][1]]).filter(x => x[0] >= from);
  if (!vis.length) return '<p class="mut" style="text-align:center;padding:50px 0">Sem pesagens nestes 7 dias.</p>';
  const end = U.range === 2 ? C.add(s.start, 89) > T ? C.add(s.start, 89) : T : T, span = Math.max(1, C.diff(from, end)), sl = U.range === 2 ? pace28() : null;
  const min18 = 18.5 * (s.profile.h / 100) ** 2, last = tr.at(-1), to = sl ? Math.max(Math.min(min18, last[1]), last[1] + sl * C.diff(last[0], end)) : last[1];
  const all = [...vis.flatMap(x => [x[1], x[2]]), to], H = Math.max(...all) + 0.4, L = Math.min(...all) - 0.4;
  const x = d => 8 + C.diff(from, d) / span * 300, y = v => 12 + (H - v) / (H - L) * 138, i = Math.min(U.sel ?? vis.length - 1, vis.length - 1);
  U.vis = vis; U.x = x;
  const line = 'M' + vis.map(p => `${x(p[0])} ${y(p[2])}`).join('L');
  return `<svg id="ch" viewBox="0 0 352 160" style="display:block;width:100%;pointer-events:none;font-size:11px" role="img" aria-label="Gráfico do peso, tendência ${nf(last[1], 1)} quilos"><defs><linearGradient id="gr" x2="0" y2="1"><stop style="stop-color:var(--b1)" stop-opacity=".4"/><stop offset="1" style="stop-color:var(--b1)" stop-opacity="0"/></linearGradient></defs>
${[0, 0.5, 1].map(f => { const v = H - (H - L) * f; return `<line x1="0" x2="312" y1="${y(v)}" y2="${y(v)}" style="stroke:rgba(var(--a),.14)"/><text x="350" y="${y(v) + 4}" text-anchor="end">${nf(v, 1)}</text>`; }).join('')}
${vis.length > 1 ? `<path d="${line}L${x(vis.at(-1)[0])} 150L${x(vis[0][0])} 150Z" fill="url(#gr)"/><path d="${line}" fill="none" style="stroke:var(--ln)" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
${sl && end > last[0] ? `<path id="proj" d="M${x(last[0])} ${y(last[1])}L${x(end)} ${y(to)}" style="stroke:var(--ln)" stroke-width="2.500" stroke-dasharray="2 7" stroke-linecap="round" fill="none"/>` : ''}
${vis.map(p => `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="2.600" style="fill:var(--ln)" opacity=".38"/>`).join('')}<line x1="${x(vis[i][0])}" x2="${x(vis[i][0])}" y1="8" y2="150" style="stroke:var(--ln)" opacity=".35"/><circle cx="${x(vis[i][0])}" cy="${y(vis[i][2])}" r="7" fill="#fff" style="stroke:var(--ln)" stroke-width="3.500"/></svg>`;
}
function head() {
  const v = U.vis || [], p = v[Math.min(U.sel ?? v.length - 1, v.length - 1)]; if (!p) return '';
  return `<div class="fx sb"><div><div class="big">${nf(p[2], 1)}<small> kg</small></div><p class="mut">tendência, ${p[0] === T ? 'hoje' : fdate(p[0])}</p></div><div style="text-align:right"><b style="font-size:20px">${nf(p[1], 1)} kg</b><p class="mut">na balança</p></div></div>`;
}
const drawChart = () => { $('#cw').innerHTML = chart(); $('#hd').innerHTML = head(); };
function scrub() {
  const c = $('#cw'); if (!c) return;
  const f = e => { const g = $('#ch'); if (!g) return; const b = g.getBoundingClientRect(), X = (e.clientX - b.left) / b.width * 352; let k = 0; U.vis.forEach((p, i) => { if (Math.abs(U.x(p[0]) - X) < Math.abs(U.x(U.vis[k][0]) - X)) k = i; }); U.sel = k; drawChart(); };
  c.onpointerdown = f; c.onpointermove = e => { if (e.buttons || e.pointerType === 'mouse') f(e); };
  c.onpointerleave = c.onpointercancel = () => { U.sel = null; drawChart(); };
}
function weekT() {
  const m = C.add(C.monday(T), U.wk * 7), ds = daysOf(m), sp = ds.map(d => day(d).train?.sp), t = sp.map(tot), mx = Math.max(60, ...t.map(x => x.min)), by = {};
  const sum = t.reduce((a, x) => ({ min: a.min + x.min, km: a.km + x.km }), { min: 0, km: 0 }), i = U.wd ?? (U.wk ? 0 : C.dow(T)), dd = day(ds[i]);
  sp.forEach(x => Object.entries(x || {}).forEach(([n, v]) => { by[n] ??= { min: 0, km: 0 }; by[n].min += v.min || 0; by[n].km += v.km || 0; }));
  return `<div class="gl c"><div class="fx sb"><h2>Treinos</h2><span class="fx" style="gap:6px"><button class="ar sage dk" data-a="wk" data-v="-1" ${m <= s.start ? 'disabled' : ''} aria-label="Semana anterior">${ic('l')}</button><button class="ar sage dk" data-a="wk" data-v="1" ${U.wk ? '' : 'disabled'} aria-label="Semana seguinte">${ic('r')}</button></span></div><p class="mut">${U.wk ? `Semana de ${fdate(m)}` : 'Esta semana'}</p>
<div class="fx sb" style="margin:14px 0 6px">${[[sp.filter(Boolean).length, 'dias de treino'], [hm(sum.min), 'tempo'], [km(sum.km), 'distância']].map(([a, b]) => `<div><b style="font-size:23px;letter-spacing:-.6px">${a}</b><span class="mut" style="display:block">${b}</span></div>`).join('')}</div>
<div class="wkb">${SD.map((n, j) => `<button class="${j === i ? 'on' : ''}" data-a="wd" data-v="${j}" aria-label="${WD[j]}: ${t[j].min} minutos"><span><i style="height:${t[j].min ? Math.max(10, t[j].min / mx * 100) : 0}%"></i></span>${n}</button>`).join('')}</div>
<p style="text-align:center;margin:8px 0 6px"><b>${WD[i]}</b> ${sp[i] ? `${Object.keys(sp[i]).join(' e ')}, ${sumT(t[i])}` : dd.train?.rest ? 'descanso' : ds[i] > T ? 'ainda por fazer' : 'sem registo'}</p>
${Object.entries(by).map(([n, v]) => `<div class="li fx"><span style="color:var(--gd)">${ic(n)}</span><span class="f1">${n}</span><b>${sumT(v)}</b></div>`).join('')}</div>`;
}
function evalCard() {
  const c = plan(), n = Math.max(0, C.diff(c.from, T)), all = C.diff(c.from, c.next), ds = Array.from({ length: Math.min(n + 1, all) }, (_, i) => day(C.add(c.from, i))), left = C.diff(T, c.next);
  return `<div class="gl c"><h2>Avaliação</h2><p class="mut" style="margin-top:3px">${left > 0 ? `${left === 1 ? 'Amanhã' : `Daqui a ${left} dias`} vemos o que resultou e refazemos as contas.` : 'Está pronta. Vê o que resultou.'}</p><div class="bar" style="margin:12px 0 14px"><i style="width:${Math.min(100, n / all * 100)}%"></i></div>
<div class="fx sb">${[[ds.filter(x => x.w).length, 'pesagens'], [ds.filter(x => x.food).length, 'dias de comida'], [Object.keys(s.weekends).filter(d => d >= c.from && s.weekends[d].f).length, 'fins de semana']].map(([a, b]) => `<div><b style="font-size:18px">${a}${b === 'fins de semana' ? '' : ` de ${ds.length}`}</b><span class="mut" style="display:block">${b}</span></div>`).join('')}</div>
${left > 0 ? '' : '<button class="pill pr wide" data-a="av">Ver a avaliação</button>'}${s.plans.length > 1 ? '<button class="pill sage dk wide" data-a="hist">As metas até hoje</button>' : ''}</div>`;
}
const VIEWS = [['f', 'Frente'], ['l', 'Lado'], ['c', 'Costas']];
const mine = () => pics.filter(p => p.view === U.view).sort((a, b) => a.d < b.d ? -1 : 1);
function photosH() {
  const p = mine(), a = p[0], b = p.length > 1 ? p.at(-1) : null, inp = l => `<input type="file" accept="image/*" data-f="${U.view}" aria-label="${l}">`;
  const box = (q, t) => `<div class="fto" style="background-image:url(${pic(q)})" role="img" aria-label="${t}, ${fdate(q.d)}"><span class="top-l">${t}, ${C.parse(q.d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })}</span></div>`;
  const add = t => `<label class="fto vz"><span class="ic sage dk">${ic('more')}</span><b>${t}</b><span class="mut">Juntar foto</span>${inp('Juntar foto, ' + t)}</label>`;
  return `<div class="gl c" id="fts"><h2>Fotos</h2><p class="mut" style="margin:3px 0 12px">Ficam só neste iPhone.</p>${seg('pv', U.view, VIEWS)}<div class="two" style="margin-top:12px">${a ? box(a, 'Início') : add('Início')}${b ? box(b, 'Agora') : a && a.d < T ? add('Agora') : `<div class="fto vz" style="cursor:default"><b>Agora</b><span class="mut" style="text-align:center;padding:0 14px">${a ? 'Volta na próxima avaliação' : 'Começa pela primeira'}</span></div>`}</div>
${b && b.d < T ? `<label class="pill sage dk wide fb">Juntar foto de hoje${inp('Juntar foto de hoje')}</label>` : ''}${p.length ? '<button class="pill lnk" data-a="pall">Ver ou apagar fotos</button>' : ''}<p class="mut" style="margin-top:10px">Mesma luz, mesma distância e roupa parecida. Uma vez em cada avaliação chega.</p></div>`;
}
function progresso() {
  const ws = C.weights(s.days), tr = C.trend(ws).at(-1), sl = pace28(), wa = s.waist.at(-1), pc = sl === null ? null : -sl * 7 / tr[1] * 100;
  const G = C.goalOf(s.profile, tr?.[1] ?? plan().w, T);
  const pt = pc === null ? 'Ritmo: precisa de 2 a 3 semanas de peso' : G.r >= 0 ? G.r === 0 ? Math.abs(pc) <= 0.25 ? 'por semana. Estável' : pc > 0 ? 'por semana. Está a descer' : 'por semana. Está a subir' : pc < -0.5 ? 'por semana. Está rápido demais' : pc <= -0.1 ? 'por semana. Bom ritmo' : 'por semana. Ainda não sobe' : pc > 1 ? 'por semana. Está rápido demais' : pc >= G.lo ? 'por semana. Bom ritmo' : pc > -0.1 ? 'por semana. Quase parado' : 'por semana. Está a subir';
  return `<div class="top"><div><p>Só tu vês este ecrã</p><h1>Progresso</h1></div></div>
${ws.length ? `<div class="gl c"><div id="hd"></div><div id="cw" style="touch-action:pan-y;cursor:crosshair;margin:12px 0 8px"></div>${seg('range', U.range, [[0, '7 dias'], [1, 'Até hoje'], [2, '90 dias']])}${U.range === 2 ? `<p class="mut" style="margin-top:9px">${sl !== null ? 'O tracejado é uma estimativa ao ritmo atual.' : 'A estimativa aparece com 2 a 3 semanas de peso.'}</p>` : ''}</div>` : '<div class="gl c"><p>Ainda sem pesagens.</p></div>'}
<div class="gl c"><div class="fx sb"><h2>Peso de hoje</h2><span class="mut">${day(T).w ? 'guardado' : 'desliza a régua'}</span></div>${weighH(T)}</div>
<div class="two" style="margin-bottom:12px"><div class="gl c tile"><span class="big" style="font-size:32px">${tr ? sg(tr[1] - s.plans[0].w) : '–'}<small> kg</small></span><span class="mut">desde o início</span></div><div class="gl c tile"><span class="big" style="font-size:32px">${pc === null ? '–' : sg(-pc)}<small> %</small></span><span class="mut">${pt}</span></div>
<button class="gl c tile" data-a="waist"><span class="big" style="font-size:32px">${wa ? nf(wa.cm, wa.cm % 1 ? 1 : 0) : '–'}<small> cm</small></span><span class="mut">cintura. Toca para medir</span></button><div class="gl c tile"><span class="big" style="font-size:32px">${wa ? nf(wa.cm / s.profile.h, 2) : '–'}</span><span class="mut">cintura a dividir pela altura. Objetivo: menos de 0,50</span></div></div>
${sumCard()}${evalCard()}<div id="wkc">${weekT()}</div>${photosH()}`;
}

// ---------- Resumo, lembretes e widget ----------
function sumH(r) {
  return `<p class="mut">${fdate(r.m)} a ${fdate(C.add(r.m, 6))}</p><div class="two" style="margin:12px 0">${[['Peso médio', r.w ? nf(r.w, 1) + ' kg' : 'Sem dados', r.dw === null ? r.nw === 1 ? '1 pesagem' : `${r.nw} pesagens` : `${sg(r.dw)} kg do que na anterior`], ['Treinos', r.tr, r.min ? hm(r.min) : 'dias de treino'], ['Proteína por dia', r.p === null ? 'Sem dados' : nf(r.p) + ' g', `meta ${r.meta} g`], ['Comida marcada', `${r.food} de 7`, 'dias']].map(([a, b, c]) => `<div class="mini"><span class="mut">${a}</span><b>${b}</b><span class="mut">${c}</span></div>`).join('')}</div><p class="tip"><b>Para a próxima semana.</b> ${r.tip}</p>`;
}
function sumCard() { const r = X.summary(s, X.summaryWeek(T)); return `<div class="gl c"><h2>Resumo da semana</h2>${r ? sumH(r) : '<p class="mut" style="margin-top:3px">O primeiro chega no domingo.</p>'}</div>`; }
// O que já foi para a Scriptable fica só neste telemóvel, e só para o primeiro perfil
const WK = 'marmitas-widget', wGet = (k = WK) => { try { return localStorage.getItem(k); } catch { return null; } }, wSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* só volta a lembrar */ } };
const wJ = (k, d) => { try { return JSON.parse(wGet(k)) ?? d; } catch { return d; } }, AVK = 'marmitas-avisos', SEEN = 'marmitas-widget-vistos', hrs = () => X.hours(wJ(AVK)), seen = () => { const l = wJ(SEEN, []); return Array.isArray(l) ? l : []; };
const canW = () => !D.current && !/Android/.test(navigator.userAgent);
const wNow = () => JSON.stringify(X.widgetData(s, T, hrs(), COR.corNow())), wBtn = (c, t) => `<a class="pill ${c} wide" style="display:grid;place-items:center;text-decoration:none;color:${c === 'pr' ? '#fff' : 'var(--g)'}" data-a="wgo" href="${esc(X.widgetUrl({ ...X.widgetData(s, T, hrs(), COR.corNow()), k: seen() }))}">${t}</a>`;
const widRow = () => { const o = wGet(); return !canW() || o === null || o === wNow() ? '' : `<div class="gl c"><b>O widget está desatualizado</b><p class="mut">A Scriptable abre, atualiza-o e podes voltar.</p>${wBtn('sage dk', 'Atualizar widget')}</div>`; };
let wCode = null;
async function widSheet() {
  const li = (n, t) => `<div class="li"><b>${n}.</b> ${t}</div>`;
  open(`<p>O <b>Progresso</b> mostra a linha do peso, os 90 dias e os treinos, sem os teus quilos. No <b>Treino</b> marcas o que fizeste, no próprio widget.</p>${wBtn('pr', 'Atualizar widget')}<h3 style="margin:20px 0 4px">Só na primeira vez</h3>${li(1, 'Instala a <b>Scriptable</b> na App Store. É grátis.')}${li(2, 'Toca aqui para copiar o código.')}<button class="pill sage dk wide" data-a="wcp">Copiar o código</button>${li(3, 'Na Scriptable toca em <b>+</b> e cola o código. Muda o nome, em cima, para <b>Marmitas</b>. Se já a tens, abre-a nos três pontinhos, apaga tudo e cola.')}${li(4, 'Volta aqui e toca em <b>Atualizar widget</b>.')}${li(5, 'No ecrã principal junta um widget da Scriptable, tamanho médio ou grande.')}${li(6, 'Carrega nele, toca em Editar widget e em <b>Script</b>. Escolhe <b>Marmitas</b> para o progresso ou <b>Marmitas Treino</b> para marcar treinos.')}<p class="mut" style="margin-top:12px">O iPhone pode demorar uns minutos a mostrar as mudanças.</p><button class="pill lnk" data-a="wpaste">Os treinos do widget não chegaram?</button>`, 'Widgets');
  try { const r = await fetch('widget-iphone.js'); if (r.ok) wCode = (await r.text()).replace('__APP__', location.host + location.pathname.replace(/index\.html$/, '')); } catch { /* o botão avisa */ }
}
function avH() {
  const h = hrs();
  return `<p>Aparecem no telemóvel mesmo com a Marmitas fechada. Vêm em nome da Scriptable e não mexem no teu calendário.</p><div style="margin:12px 0">${Object.entries(X.AV).map(([k, [t, u, d]]) => `<div class="li fx" style="min-height:58px;gap:8px"><span class="f1"><b>${t}</b><span class="mut" style="display:block">${u}</span></span>${h[k] ? `<input type="time" data-n="${k}" value="${h[k]}" aria-label="Hora: ${t}" style="font:inherit;font-weight:600;border:0;border-radius:12px;padding:7px 9px;background:var(--sf2);color:inherit">` : ''}<button data-a="avt" data-v="${k}" aria-pressed="${!!h[k]}" aria-label="${t}" style="flex:none;width:50px;min-height:44px;display:grid;align-items:center"><span class="sw ${h[k] ? 'on' : ''}"></span></button></div>`).join('')}</div>${wGet() === null ? `<p class="tip">Precisas da Scriptable, que também faz os widgets. Só tens de a preparar uma vez.</p><button class="pill pr wide" data-a="wid">Preparar a Scriptable</button>` : wBtn('pr', 'Guardar os avisos')}<p class="mut" style="margin-top:10px">Ficam marcados para 30 dias. Renovam-se quando usas o widget ou guardas aqui.</p>`;
}
const avSheet = () => open(`<div id="avb">${avH()}</div>`, 'Avisos'), avSet = (k, v) => { const h = hrs(); h[k] = v; wSet(AVK, JSON.stringify(h)); if ($('#avb')) $('#avb').innerHTML = avH(); draw(); };
async function getTrain(text) {
  if (!s.profile || D.current) return toast('Abre primeiro o teu perfil principal.', 4000);
  const r = X.takeTrain(s, T, text, seen()); if (r.n) await persist(); if (r.ids.length) wSet(SEEN, JSON.stringify([...new Set([...seen(), ...r.ids])].slice(-60)));
  if (r.ids.length) wSet(WK, wNow()); draw(); toast(r.n ? r.n === 1 ? '1 treino do widget guardado' : `${r.n} treinos do widget guardados` : 'Não há treinos novos do widget', 3500);
}

// ---------- Perfis ----------
async function profSheet() {
  let l; try { l = await D.profiles(); } catch { return toast('Não consegui ler os perfis. Tenta outra vez.', 4000); }
  open(`<p>Cada perfil tem os seus registos, fotos e plano. As receitas são de todos.</p><div style="margin:12px 0">${l.map(p => `<button class="li fx w100" style="min-height:56px;text-align:left" data-a="pgo" data-v="${p.id}" ${p.id === D.current ? 'aria-current="true"' : ''}><span class="dk" style="display:grid">${ic('me')}</span><b class="f1">${esc(p.n || 'Por preencher')}</b>${p.id === D.current ? `<span class="dk" style="display:grid">${ic('ok')}</span>` : '<span class="mut">Abrir</span>'}</button>`).join('')}</div><button class="pill pr wide" data-a="pnew">Novo perfil</button><p class="mut" style="margin-top:10px">Quem usar este telemóvel consegue abrir todos os perfis.</p>`, 'Perfis');
}
function wipeSheet() {
  U.wp = 0; open(`<p>Apaga os registos, o peso, os planos e as fotos de <b>${esc(s.profile.name)}</b> neste telemóvel.${D.current ? ' O perfil também desaparece.' : ' Depois respondes às perguntas de novo.'} As receitas${D.current ? '' : ' e os outros perfis'} ficam.</p><p class="tip" style="margin-top:12px"><b>Não dá para anular.</b> Se tiveres dúvidas, guarda primeiro uma cópia.</p><button class="pill sage dk wide" data-a="copia">Guardar uma cópia</button><button class="pill lnk bad" data-a="wok">Apagar tudo</button>`, D.current ? 'Apagar este perfil' : 'Começar de novo');
}

// ---------- Avaliação ----------
const per = () => s.profile.per;
const E = {
  'm-ok': ['O teu peso está estável', ['Era este o objetivo.'], ['Nada. Fica tudo igual.']],
  'm-desce': ['Estás a perder peso sem querer', ['Registaste bem, por isso vimos isto a tempo.'], ['Sobe um pouco as calorias.', 'Se continuares a descer sem explicação, fala com o teu médico.']],
  'm-sobe': ['O peso está a subir um pouco', ['Cumpriste o plano e registaste bem.'], ['Desce só um pouco as calorias.', 'Confirma o que é fácil esquecer: azeite, molhos e bebidas.']],
  'g-ok': ['Estás a ganhar a um bom ritmo', ['O peso sobe devagar, como queremos.'], ['Mantém os treinos de força e a proteína.']],
  'g-rapido': ['Estás a ganhar depressa demais', ['Registaste bem, por isso vimos isto a tempo.'], ['Desce um pouco as calorias, para ganhar menos gordura.', 'Mantém os treinos de força.']],
  'g-parado': ['Ainda não estás a ganhar', ['Cumpriste o plano e registaste bem.'], ['Sobe um pouco as calorias.', 'Mantém os treinos de força e a proteína.']],
  dados: ['Ainda não dá para avaliar', ['Já tens alguns registos, é um começo.'], ['Pesa-te de manhã, pelo menos de 2 em 2 dias.', 'Marca a comida pelo menos 5 dias por semana.', 'As calorias ficam iguais até haver dados.']],
  baixo: ['Já não precisas de descer mais', ['O teu peso está abaixo do recomendado para a tua altura.'], ['A partir de agora a meta é manter o peso.', 'Fala com o teu médico ou nutricionista.']],
  rapido: ['Estás a descer depressa demais', ['Registaste bem, por isso vimos isto a tempo.'], ['Sobe um pouco as calorias, para proteger o músculo.', 'Mantém a proteína e os treinos de força.', 'Se continuar assim ou te sentires mal, fala com o teu médico.']],
  ritmo: ['Está a resultar, continua', ['O teu peso desce a um bom ritmo.'], ['Pesas menos, por isso gastas um pouco menos.']],
  cintura: ['A cintura está a descer', ['O peso mexeu pouco, mas a cintura baixou.'], ['Mantém tudo igual e volta a medir na próxima avaliação.']],
  fds: ['O plano resulta melhor durante a semana', ['Nos fins de semana marcaste “muito fora” mais do que uma vez.'], ['As calorias ficam iguais. Cortar mais não resolvia.', 'Escolhe 1 refeição livre e planeia as outras.']],
  plano: ['Primeiro, tornar o plano mais fácil', ['Continuaste a registar, e isso ajuda.'], ['As calorias ficam iguais.', 'Escolhe os 2 dias mais difíceis e prepara a comida na véspera.']],
  minimo: ['Já estás no mínimo seguro', ['Cumpriste o plano e registaste bem.'], ['A app não desce mais. Fala com um nutricionista.']],
  ajuste: ['Vamos ajustar um pouco', ['Cumpriste o plano e registaste bem.'], ['Desce só um pouco as calorias.', 'Confirma o que é fácil esquecer: azeite, molhos e bebidas.', 'Mantém a proteína.']],
};
const SLOT = [['pa', 'Pequeno-almoço'], ['al', 'Almoço'], ['ja', 'Jantar'], ['ex', 'Lanches e bebidas']];
const ateH = w => [['Sábado', w.sat], ['Domingo', w.sun]].map(([n, m]) => { const l = SLOT.filter(([k]) => m?.[k]).map(([k, t]) => `${t}: ${esc(m[k])}`); return l.length ? `<b>${n}.</b> ${l.join('. ')}` : ''; }).filter(Boolean).join('<br>');
function evalSheet() {
  const c = plan(), r = U.ev = C.evaluate(s, T), [t, good, chg] = E[r.code], li = l => l.map(x => `<div class="li">${x}</div>`).join(''), dk = r.k - r.k0;
  const we = Object.keys(s.weekends).filter(d => d >= c.from && ateH(s.weekends[d])).sort();
  const extra = r.code !== 'dados' && r.off > 1 && r.code !== 'fds' ? ['Os fins de semana foram o mais difícil. Planeia uma refeição livre.'] : [];
  const energy = Object.keys(s.weekends).filter(d => d >= c.from && (s.weekends[d].h === 'Muita' || s.weekends[d].e === 'Baixa')).length > 1 ? ['Tiveste muita fome ou pouca energia. Espalha a proteína pelo dia e fala com um nutricionista se continuar.'] : [];
  open(`<h1 style="font-size:25px;line-height:1.15;margin-bottom:12px">${t}</h1><div class="two"><div class="mini"><b style="font-size:20px">${nf(r.w0, 1)} → ${nf(r.w1, 1)}</b><span class="mut" style="display:block">kg${r.code === 'dados' ? '' : `, ${sg(-r.pc, 2)}% por semana`}</span></div><div class="mini"><b style="font-size:20px">${r.waist === null ? 'Falta medir' : sg(r.waist) + ' cm'}</b><span class="mut" style="display:block">na cintura</span></div></div>
<div style="margin:12px 0 4px"><div class="li fx sb"><span>Dias com peso</span><b>${r.wd} de ${r.n}</b></div><div class="li fx sb"><span>Dias com comida marcada</span><b>${r.ld} de ${r.n}</b></div><div class="li fx sb"><span>Perto da meta, nesses dias</span><b>${r.ld ? nf(r.adh * 100) + '%' : '–'}</b></div><div class="li fx sb"><span>Fins de semana muito fora</span><b>${r.wks ? `${r.off} de ${r.wks}` : '–'}</b></div></div>
${r.waist === null ? '<button class="pill sage dk w100" style="margin:6px 0" data-a="waist" data-v="av">Medir a cintura agora</button>' : ''}
<h2>O que resultou</h2>${li(good)}<h2>O que mudar</h2>${li([...(r.code === 'ritmo' && !dk ? ['Nada. Fica tudo igual.'] : chg), ...extra, ...energy])}
${we.length ? `<h2>O que comeste nos fins de semana</h2>${we.map(d => `<div class="li"><span class="mut">${fdate(d)}</span><br>${ateH(s.weekends[d])}</div>`).join('')}` : ''}
<div class="mini fx sb" style="margin:16px 0"><span><span class="mut">Calorias por dia</span><b style="display:block;font-size:22px">${nf(r.k0)}${dk ? ' → ' + nf(r.k) : ''}</b></span><span class="tag">${dk ? (dk > 0 ? 'mais ' : 'menos ') + nf(Math.abs(dk)) : 'igual'}</span></div>
<button class="pill pr w100" data-a="avok" data-v="1">${dk ? 'Aceitar' : 'Continuar'} e começar mais ${per()} semanas</button>${dk && ['ajuste', 'ritmo', 'm-sobe', 'g-rapido', 'g-parado'].includes(r.code) ? '<button class="pill lnk" data-a="avok" data-v="0">Manter como está</button>' : ''}<button class="pill lnk" data-a="src">Em que se baseia</button>`, 'Avaliação');
}
const WHY = { 'm-ok': 'Peso estável', 'm-desce': 'Subiu um pouco', 'm-sobe': 'Desceu um pouco', 'g-ok': 'A ganhar bem', 'g-rapido': 'Desceu um pouco', 'g-parado': 'Subiu um pouco', inicio: 'Início', perfil: 'Mudaste o perfil', manter: 'Mantiveste', dados: 'Faltavam dados', baixo: 'Manter o peso', rapido: 'Subiu um pouco', ritmo: 'A resultar', cintura: 'A cintura desceu', fds: 'Fins de semana', plano: 'Plano por cumprir', minimo: 'Mínimo seguro', ajuste: 'Desceu um pouco' };

// ---------- Fim de semana ----------
const Q = [['f', 'Como correu?', ['Como planeado', 'Um pouco fora', 'Muito fora']], ['h', 'Fome durante a semana', ['Pouca', 'Normal', 'Muita']], ['e', 'Energia', ['Baixa', 'Normal', 'Boa']]];
function weekendSheet() {
  const w = s.weekends[U.we] || {}, m = w[U.wed] || {}, future = U.wed === 'sun' && C.add(U.we, 1) > T;
  open(`<p class="mut" style="margin-bottom:12px">${fdate(U.we)} e ${fdate(C.add(U.we, 1))}. Sem certo nem errado. Guarda sozinho.</p>${seg('wed', U.wed, [['sat', 'Sábado'], ['sun', 'Domingo']])}
${future ? '<p class="tip" style="margin-top:14px">O domingo ainda está para vir.</p>' : SLOT.map(([k, t]) => `<label style="display:block;margin-top:12px"><b>${t}</b><textarea class="ta" rows="2" maxlength="300" data-m="${k}" placeholder="O que comeste?">${esc(m[k])}</textarea></label>`).join('')}
<div class="hr">${Q.map(([k, t, l]) => `<p style="margin:12px 0 8px"><b>${t}</b></p><div class="chips k3" style="margin:0">${l.map(x => `<button class="${w[k] === x ? 'on' : ''}" data-a="ws" data-v="${k},${x}" aria-pressed="${w[k] === x}">${x}</button>`).join('')}</div>`).join('')}</div><button class="pill pr wide" data-a="close">Pronto</button>`, 'Fim de semana');
}

// ---------- Perguntas iniciais e perfil ----------
const GL = { rapido: ['Perder o máximo de peso', 'Tão depressa quanto é seguro. Dá mais fome.'], perder: ['Perder só gordura', 'Recomendado. Protege bem o músculo.'], devagar: ['Perder peso e manter a massa', 'Mais devagar, com treino de força.'], manter: ['Manter o peso', 'Ficar como estás.'], ganhar: ['Ganhar massa', 'Com treino de força. O peso sobe devagar.'], pessoal: ['Personalizar', 'Escolhes tu as calorias.'] };
const JB = { p: ['Parado', 'Sentado quase todo o dia'], m: ['De pé ou a andar', 'Loja, sala de aula, restaurante'], f: ['Físico', 'Obras, cargas, limpezas'] }, TN = { 0: 'Até 3', 4: '4 a 5', 6: '6 ou mais' };
const rateT = q => { const x = rate(q); return x[0].toUpperCase() + x.slice(1) + '.'; };
const rate = q => { const v = (q.up - q.def) * 7 / 7700; return Math.abs(v) < 0.02 ? 'peso estável' : `cerca de ${sg(v, 1)} kg por semana`; };
const inR = (v, a, b) => { const x = C.num(v); return x >= a && x <= b; };
const okS = () => { const o = U.od; return [1, GL[o.goal], o.n.trim(), inR(o.a, 18, 100) && inR(o.h, 130, 220), inR(o.w, 35, 250) && inR(o.c, 45, 200), JB[o.job] && o.tr in TN, 1, 1][U.os]; };
const HINT = ['', '', '', 'Idade entre 18 e 100, altura entre 130 e 220 cm.', 'Peso entre 35 e 250 kg, cintura entre 45 e 200 cm.'];
function ask() {
  keepDraft();
  const o = U.od, i = U.os, edit = !!s.profile;
  const f = (k, t, u, p) => `<p style="margin:14px 0 6px"><b>${t}</b></p><label class="fld"><input data-o="${k}" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="${p}" value="${esc(o[k])}" aria-label="${t}">${u}</label>`;
  const opts = (k, l) => l.map(([v, n, d]) => `<button class="mini opt ${o[k] == v ? 'on' : ''}" data-a="os" data-v="${k},${v}" aria-pressed="${o[k] == v}"><b>${n}</b><span class="mut" style="display:block">${d}</span></button>`).join('');
  let t, b;
  if (i === 0) { t = 'Olá!'; b = '<p style="font-size:17px;line-height:1.45">São 6 passos, cerca de 2 minutos. Servem para calcular as tuas calorias e a tua proteína.</p><p class="tip" style="margin-top:14px"><b>É só teu.</b> Fica neste iPhone e a outra pessoa não vê.</p><label class="pill lnk fb" style="margin-top:12px">Já tenho uma cópia<input type="file" accept=".json,application/json" data-r="1" aria-label="Escolher cópia"></label>' + (D.current ? '<button class="pill lnk" data-a="pcan">Voltar ao perfil anterior</button>' : ''); }
  if (i === 1) { t = 'Qual é o teu objetivo?'; b = opts('goal', Object.entries(GL).map(([v, [n, d]]) => [v, n, d])) + '<p class="mut" style="margin-top:12px">No fim mostramos as calorias de cada um. Podes mudar quando quiseres.</p>'; }
  if (i === 2) { t = 'Quem és?'; b = `<p style="margin:4px 0 6px"><b>Nome</b></p><label class="fld"><input data-o="n" maxlength="20" autocomplete="off" placeholder="O teu nome" value="${esc(o.n)}" aria-label="Nome"></label><p style="margin:16px 0 6px"><b>Sexo, para a fórmula</b></p>${seg('ox', o.sx, [['h', 'Homem'], ['m', 'Mulher']])}`; }
  if (i === 3) { t = 'Idade e altura'; b = f('a', 'Idade', 'anos', '18 ou mais') + f('h', 'Altura', 'cm', '170'); }
  if (i === 4) { t = 'Peso e cintura'; b = f('w', 'Peso de hoje', 'kg', '70,0') + f('c', 'Cintura', 'cm', '80') + `<p class="tip" style="margin-top:14px">${MEASURE}</p>`; }
  if (i === 5) { t = 'Como é a tua semana?'; b = `<p style="margin:0 0 8px"><b>O teu trabalho</b></p>${opts('job', Object.entries(JB).map(([v, [n, d]]) => [v, n, d]))}<p style="margin:12px 0 8px"><b>Treinos por semana</b></p><div class="chips k3" style="margin:0">${Object.entries(TN).map(([v, n]) => `<button class="${o.tr === +v ? 'on' : ''}" data-a="os" data-v="tr,${v}" aria-pressed="${o.tr === +v}">${n}</button>`).join('')}</div><p class="mut" style="margin-top:12px">Na dúvida, escolhe o mais baixo. É fácil contar atividade a mais.</p>`; }
  if (i === 6) { t = 'Quando voltamos a avaliar?'; b = opts('per', [[4, '4 semanas', 'Recomendado. O resultado é mais certo.'], [3, '3 semanas', 'Mais cedo, mas com mais margem de erro.']]) + '<p class="mut" style="margin-top:12px">Até lá, as calorias não mudam. O peso sobe e desce com a água, e poucos dias enganam.</p>'; }
  if (i === 7) {
    t = edit ? 'As tuas metas' : 'O teu ponto de partida'; const p = fromDraft(), w = C.num(o.w), rc = C.num(o.c) / p.h, [lo, hi] = C.bounds(p, w, T);
    p.kc = o.kc = Math.max(lo, Math.min(hi, o.kc || C.needs({ ...p, goal: 'perder' }, w, T).k)); const q = C.needs(p, w, T);
    b = `${q.low ? '<p class="tip" style="margin-bottom:12px"><b>O teu peso já está abaixo do recomendado para a tua altura.</b> A app não calcula perda de peso, só manter. Fala com o teu médico ou nutricionista.</p>' : ''}<div class="two"><div class="mini"><span class="mut">Por dia</span><b id="kn">${nf(q.k)} kcal</b></div><div class="mini"><span class="mut">Proteína</span><b>${q.p} g</b></div></div><p class="mut" style="margin:10px 4px 0">Gastas cerca de ${nf(q.t)} kcal por dia. <span id="kr">${rateT(q)}</span></p>
<h2>Objetivo</h2>${opts('goal', Object.entries(GL).map(([v, [n]]) => { const x = C.needs({ ...p, goal: v }, w, T); return [v, `<span class="fx sb"><span>${n}</span><span class="dk" style="white-space:nowrap">${v === 'pessoal' ? '' : nf(x.k) + ' kcal'}</span></span>`, v === 'pessoal' ? GL.pessoal[1] : rateT(x)]; })).replaceAll('<b>', '<b style="font-size:17px">')}
${o.goal === 'pessoal' ? `<div class="mini"><input type="range" id="kc" min="${lo}" max="${hi}" step="10" value="${q.k}" aria-label="Calorias por dia"><div class="fx sb mut"><span>${nf(lo)}</span><span>${nf(hi)}</span></div><p class="mut" style="margin-top:6px">Abaixo de ${nf(lo)} a app não desce, por segurança.</p></div>` : ''}
<div style="margin:14px 0"><div class="li fx sb"><span>Cintura a dividir pela altura</span><b>${nf(rc, 2)}</b></div><div class="li fx sb"><span>Próxima avaliação</span><b>daqui a ${o.per} semanas</b></div></div><p class="mut">Cintura: o objetivo é ficar abaixo de 0,50.</p><p class="tip" style="margin-top:12px">São estimativas. Se tens alguma doença ou acompanhamento médico, ou se estás grávida ou a amamentar, confirma as metas com o teu médico antes de começar.</p>`;
  }
  const last = i === 7;
  open(`${i ? `<div class="prog" style="margin:4px 0 16px">${[1, 2, 3, 4, 5, 6, 7].map(j => `<i class="${j <= i ? 'd' : ''}"></i>`).join('')}</div>` : ''}${b}${HINT[i] ? `<p class="mut" style="margin-top:12px">${HINT[i]}</p>` : ''}<div class="fx" style="margin-top:20px">${i > (edit ? 1 : 0) ? `<button class="pill sage" data-a="ob" data-v="${i - 1}">Voltar</button>` : ''}<button class="pill pr f1" style="text-align:center" id="obn" data-a="${last ? 'okO' : 'ob'}" data-v="${edit ? 7 : i + 1}" ${okS() ? '' : 'disabled'}>${last ? edit ? 'Guardar' : 'Começar' : i ? 'Seguinte' : 'Vamos a isso'}</button></div>`, t, !edit);
}
const MEASURE = '<b>Medir a cintura.</b> A meio caminho entre as costelas e o osso da anca, logo acima do umbigo. Deita o ar fora e não apertes a fita.';
const fromDraft = () => { const o = U.od; return { name: o.n.trim(), sx: o.sx, age: Math.floor(C.num(o.a)), ageOn: T, h: C.num(o.h), act: JB[o.job] && o.tr in TN ? C.activity(o.job, o.tr) : +o.act, per: +o.per, goal: o.goal || 'perder', ...(JB[o.job] && { job: o.job }), ...(o.tr in TN && { tr: o.tr }), ...(o.goal === 'pessoal' && o.kc && { kc: o.kc }) }; };
const setWaist = cm => { s.waist = [...s.waist.filter(x => x.d !== T), { d: T, cm }].sort((a, b) => a.d < b.d ? -1 : 1); };
async function finish() {
  const p = fromDraft(), w = C.num(U.od.w), old = s.profile, c = plan();
  if (old) await D.snapshot(s, 'perfil').catch(() => {});
  const same = old && ['sx', 'h', 'act', 'goal', 'kc'].every(k => old[k] === p[k]) && C.ageOn(old, T) === p.age && U.od.w === U.od.w0;
  if (same) { p.age = old.age; p.ageOn = old.ageOn; if (p.per !== old.per) c.next = C.add(c.from, p.per * 7); }
  else { const q = C.needs(p, w, T); s.plans.push({ from: T, next: C.add(T, p.per * 7), k: q.k, p: q.p, w, adj: 0, why: old ? 'perfil' : 'inicio' }); }
  if (!old) s.start = T;
  if (!old || U.od.w !== U.od.w0) put({ w: Math.round(w * 10) / 10 }, T);
  if (!old || U.od.c !== U.od.c0) setWaist(C.num(U.od.c));
  s.profile = p; await persist(); U.od = null; localStorage.removeItem(DR); U.day = T; navigator.storage?.persist?.().catch(() => {});
  shut(); go(old ? 4 : 0); toast(old ? 'Guardado' : 'Tudo pronto');
}
function perfil() {
  const p = s.profile, c = plan(), w = C.trend(C.weights(s.days)).at(-1)?.[1] ?? c.w, q = C.needs(p, w, T, c.adj), wa = s.waist.at(-1);
  const li = (st, t, v) => `<button class="li fx sb" style="min-height:48px" data-a="edit" data-v="${st}"><span>${t}</span><span class="fx" style="gap:6px"><b>${v}</b><span class="mut" style="display:grid">${ic('r')}</span></span></button>`;
  const go = (a, i, t, u) => `<button class="li fx" style="min-height:56px;text-align:left" data-a="${a}"><span class="dk" style="display:grid">${ic(i)}</span><span class="f1"><b>${t}</b><span class="mut" style="display:block">${u}</span></span><span class="mut" style="display:grid">${ic('r')}</span></button>`;
  return `<div class="top"><div><p>Perfil e definições</p><h1>${esc(p.name)}</h1></div></div>
<div class="gl c"><h2>As tuas metas</h2><div class="two" style="margin:12px 0 8px"><div class="mini"><span class="mut">Por dia</span><b>${nf(c.k)} kcal</b></div><div class="mini"><span class="mut">Proteína</span><b>${c.p} g</b></div></div><div class="li fx sb"><span class="mut">Corpo em repouso</span><b>${nf(q.b)} kcal</b></div><div class="li fx sb"><span class="mut">Com a tua atividade</span><b>${nf(q.t)} kcal</b></div><div class="li fx sb"><span class="mut">Próxima avaliação</span><b>${fdate(c.next)}</b></div></div>
<div class="gl c"><h2>Os teus dados</h2><p class="mut" style="margin:3px 0 8px">Toca numa linha para mudar.</p>${li(7, 'Objetivo', GL[p.goal][0])}${li(2, 'Nome', esc(p.name))}${li(2, 'Sexo, para a fórmula', p.sx === 'h' ? 'Homem' : 'Mulher')}${li(3, 'Idade', C.ageOn(p, T) + ' anos')}${li(3, 'Altura', nf(p.h, p.h % 1 ? 1 : 0) + ' cm')}${li(4, 'Peso, média', nf(w, 1) + ' kg')}${li(4, 'Cintura', wa ? nf(wa.cm, wa.cm % 1 ? 1 : 0) + ' cm' : 'Por medir')}${li(5, 'Trabalho', p.job ? JB[p.job][0] : 'Por responder')}${li(5, 'Treinos por semana', p.tr in TN ? TN[p.tr] : 'Por responder')}${li(6, 'Período de avaliação', p.per + ' semanas')}</div>
<div class="gl c" style="padding-block:8px">${canW() ? go('lem', 'sino', 'Avisos', 'Pesagem, registos e descongelar') + go('wid', 'up', 'Widgets no ecrã principal', 'O teu progresso e o treino de hoje') : ''}${go('copia', 'save', 'Cópia dos dados', s.lastBackup ? `Última: ${fdate(s.lastBackup)}` : 'Ainda não tens nenhuma')}${go('perfis', 'me', 'Perfis neste telemóvel', 'Criar outro ou trocar')}${go('wipe', 'less', D.current ? 'Apagar este perfil' : 'Começar de novo', 'Apagar tudo e responder às perguntas')}${go('cor', 'cor', 'Mudar de cor', COR.COR[COR.corNow()][0])}${go('src', 'luz', 'Em que se baseia', 'Os estudos e as escolhas da app')}</div>${F.settings()}<p class="mut" style="text-align:center">Não substitui um médico ou nutricionista.</p>`;
}
// Sem dados não há app: qualquer separador mostra isto e volta às perguntas
const missing = () => `<div class="top"><div><p>Antes de começar</p><h1>Faltam os teus dados</h1></div></div><div class="gl c"><p>Sem eles a app não consegue calcular as tuas calorias. As respostas que já deste ficaram guardadas.</p><button class="pill pr wide" data-a="cont">Responder às perguntas</button></div>`;
// Respostas a meio, para continuar no mesmo sítio se a app fechar
const DR = D.own('marmitas-perguntas');
const keepDraft = () => { if (!s.profile) try { localStorage.setItem(DR, JSON.stringify({ od: U.od, os: U.os })); } catch { /* só perde o rascunho */ } };
function readDraft() {
  const o = { n: '', sx: 'h', a: '', h: '', w: '', c: '', act: 1.4, per: 4, goal: '', job: '', tr: null, kc: 0 }; U.od = o; U.os = 0;
  try {
    const x = JSON.parse(localStorage.getItem(DR)); if (!x) return;
    for (const k of ['n', 'a', 'h', 'w', 'c']) if (typeof x.od[k] === 'string') o[k] = x.od[k].slice(0, k === 'n' ? 20 : 5);
    if (['h', 'm'].includes(x.od.sx)) o.sx = x.od.sx; if (JB[x.od.job]) o.job = x.od.job; if (x.od.tr in TN) o.tr = x.od.tr; if (x.od.kc > 0) o.kc = +x.od.kc; if ([3, 4].includes(x.od.per)) o.per = x.od.per; if (GL[x.od.goal]) o.goal = x.od.goal;
    const to = Math.min(7, +x.os || 0); while (U.os < to && okS()) U.os++;
  } catch { /* começa do início */ }
}

// ---------- Cópia ----------
let copy = null;
async function backupSheet() {
  copy = null;
  open(`<p>A cópia é um ficheiro com os teus registos e fotos. Guarda-o num sítio só teu, por exemplo na app Ficheiros.</p><p class="tip" style="margin-top:12px">Quem abrir esse ficheiro vê os teus dados. Não o envies a ninguém.</p><button class="pill pr wide" id="bk" data-a="bk" disabled>A preparar…</button><p class="mut" style="text-align:center;margin-top:8px">${s.lastBackup ? `Última cópia: ${fdate(s.lastBackup)}` : 'Ainda não fizeste nenhuma cópia.'}</p><div class="hr"><b>Repor uma cópia</b><p class="mut">Troca os registos deste iPhone pelos da cópia. Perguntamos antes.</p><label class="pill sage dk wide fb">Escolher ficheiro<input type="file" accept=".json,application/json" data-r="1" aria-label="Escolher cópia"></label><button class="pill lnk" id="undo" data-a="undo" hidden>Anular a última reposição</button></div>`, 'Cópia dos dados');
  D.readSnapshot('reposicao').then(x => { if (x && $('#undo')) $('#undo').hidden = false; }).catch(() => {});
  try { copy = new File([await D.backup(s)], `marmitas-copia-${T}.json`, { type: 'application/json' }); if ($('#bk')) { $('#bk').disabled = false; $('#bk').textContent = 'Guardar cópia'; } } catch { if ($('#bk')) $('#bk').textContent = 'Não consegui preparar a cópia'; }
}
async function doBackup() {
  if (!copy) return;
  try {
    if (/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare?.({ files: [copy] })) await navigator.share({ files: [copy] });
    else { const u = URL.createObjectURL(copy), a = document.createElement('a'); a.href = u; a.download = copy.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  } catch (e) { if (e.name !== 'AbortError') toast('Não consegui guardar a cópia. Tenta outra vez.'); return; }
  s.lastBackup = T; await persist(); shut(); draw(); toast('Cópia feita');
}
async function readCopy(file) {
  try { U.rs = D.readBackup(await file.text()); } catch (e) { return toast(e.message === 'versao' ? 'Esta cópia é de uma versão mais nova. Atualiza a app.' : 'Este ficheiro não é uma cópia da app.', 3500); }
  const x = U.rs.s, n = Object.keys(x.days).length;
  open(`<p>Cópia de <b>${esc(x.profile.name)}</b>, com ${n} ${n === 1 ? 'dia' : 'dias'} de registos e ${U.rs.f.length} fotos.</p>${s.profile ? `<p class="tip" style="margin-top:12px">Vai substituir os registos de <b>${esc(s.profile.name)}</b> neste iPhone. Podes anular depois. As fotos que já cá estão ficam.</p>` : ''}<button class="pill pr wide" data-a="rok">Repor esta cópia</button><button class="pill lnk" data-a="rno">Cancelar</button>`, 'Repor cópia', !s.profile);
}
async function restore() {
  const { s: x, f } = U.rs, rev = s.rev;
  try {
    if (s.profile) await D.snapshot(s, 'reposicao');
    for (const p of f) if (!pics.some(q => q.id === p.id)) await D.putPhoto(p);
    x.rev = Math.max(rev, x.rev); s = x; await D.save(s); pics = await D.photos();
  } catch { return toast('Não consegui repor a cópia. Tenta outra vez.', 4000); }
  U.rs = null; U.od = null; localStorage.removeItem(DR); U.day = T; shut(); go(0); toast('Cópia reposta');
}

// ---------- Ecrãs ----------
function nav() { $('#nav').innerHTML = `<span class="lens" style="transform:translateX(${U.tab * 100}%)"></span>${[['Hoje', 'sun'], ['Plano', 'cal'], ['Compras', 'bag'], ['Progresso', 'up'], ['Perfil', 'me']].map(([n, i], j) => `<button class="${j === U.tab ? 'on' : ''}" data-a="tab" data-v="${j}" ${j === U.tab ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('')}`; }
function draw() {
  if (!s) return;
  if (!s.profile) { $('#view').innerHTML = missing(); return; }
  const v = $('#view'), y = v.scrollTop, x = v.querySelector('.sh')?.scrollLeft; v.innerHTML = [hoje, F.plano, F.compras, progresso, perfil][U.tab]();
  if (!U.tab) F.carousel();
  if (U.tab === 3) { if ($('#cw')) { drawChart(); scrub(); } if (!$('#sheet').classList.contains('on')) ruler(); }
  v.scrollTop = y; if (x && v.querySelector('.sh')) v.querySelector('.sh').scrollLeft = x;
}
function go(t) { U.tab = t; U.sel = null; const v = $('#view'); v.classList.remove('on'); void v.offsetWidth; v.classList.add('on'); draw(); v.scrollTop = 0; nav(); }

const A = {
  ...F.A,
  lem: avSheet, wid: widSheet, res: () => { const r = X.summary(s, X.summaryWeek(T)); if (r) open(sumH(r), 'A tua semana'); }, avt: k => avSet(k, hrs()[k] ? '' : X.AV[k][2]),
  wcp: async () => { try { if (!wCode) throw 0; await navigator.clipboard.writeText(wCode); toast('Código copiado'); } catch { toast('Não consegui copiar. Fecha, abre outra vez e tenta de novo.', 3500); } },
  wpaste: async () => { try { await getTrain(await navigator.clipboard.readText()); } catch { toast('Toca primeiro em Atualizar widget e depois volta aqui.', 4000); } },
  wgo: () => { wSet(WK, wNow()); setTimeout(draw, 600); },
  perfis: profSheet, pgo: async v => { if (v === D.current) return shut(); flush(); await persist(); D.switchTo(v); location.reload(); },
  pnew: async () => { try { flush(); await persist(); await D.addProfile(); location.reload(); } catch (e) { toast(e.message === 'cheio' ? 'Já tens 12 perfis. Apaga um primeiro.' : 'Não consegui criar o perfil. Tenta outra vez.', 4000); } },
  pcan: async () => { try { await D.dropProfile(); location.reload(); } catch { toast('Não consegui voltar. Tenta outra vez.', 4000); } },
  wipe: wipeSheet, wok: async (v, b) => {
    if (!U.wp) { U.wp = 1; b.textContent = 'Toca outra vez para apagar mesmo'; return; }
    clearTimeout(mt); mt = null;
    try { if (D.current) { localStorage.removeItem(COR.corKey()); await D.dropProfile(); } else { localStorage.removeItem(COR.corKey()); await D.wipe(); for (const k of [WK, SEEN, AVK]) localStorage.removeItem(k); } localStorage.removeItem(DR); location.reload(); } catch { toast('Não consegui apagar tudo. Fecha outras janelas da app e tenta outra vez.', 4500); }
  },
  close: shut, tab: v => go(+v), day: v => { U.day = v === 'hoje' || v > T ? T : v < s.start ? s.start : v; draw(); }, dm: v => { U.dm = v; draw(); },
  food: v => { put({ food: day().food === v ? null : v }); draw(); }, wat: v => { put({ water: Math.max(0, Math.min(10, (day().water || 0) + +v)) || null }); draw(); }, leg: v => { put({ veg: day().veg === +v ? +v - 1 || null : +v }); draw(); },
  rest: () => { put({ train: { rest: true } }); draw(); }, trq: v => { draft(v); openT(); }, train: () => { draft(); openT(); },
  sp: v => { if (U.dr.sp[v]) delete U.dr.sp[v]; else U.dr.sp[v] = {}; reT(); }, ef: v => { U.dr.ef = v; reT(); },
  tsave: () => { if (!okT()) return; const sp = {}; for (const [n, x] of Object.entries(U.dr.sp)) { const m = dmin(x), k = C.num(x.km); sp[n] = { ...(m && { min: m }), ...(k && { km: k }) }; } put({ train: { sp, ef: U.dr.ef } }); shut(); draw(); toast('Treino guardado'); },
  tdel: () => { put({ train: null }); shut(); draw(); toast('Registo apagado'); },
  pesar: () => { open('<div id="wb"></div>', U.day === T ? 'Peso de hoje' : `Peso, ${dayName(U.day).toLowerCase()}`); $('#wb').innerHTML = weighH(U.day); ruler(); },
  w: v => { U.w = Math.max(U.mn, Math.min(U.mx, Math.round((U.w + +v) * 10) / 10)); $('#wv').textContent = nf(U.w, 1); const e = $('#scr'), f = e.onscroll; e.onscroll = null; e.scrollLeft = (U.w - U.mn) * 90; setTimeout(() => { e.onscroll = f; }, 80); },
  wsave: () => { put({ w: U.w }, U.wday); shut(); draw(); toast('Peso guardado'); }, wdel: () => { put({ w: null }, U.wday); shut(); draw(); toast('Peso apagado'); },
  range: v => { U.range = +v; U.sel = null; draw(); }, wk: v => { U.wk = Math.min(0, U.wk + +v); U.wd = null; $('#wkc').innerHTML = weekT(); }, wd: v => { U.wd = +v; $('#wkc').innerHTML = weekT(); },
  waist: v => { U.wb = v; U.cm = s.waist.at(-1)?.cm ?? 80; open(`<p class="tip">${MEASURE}</p><label class="fld" style="margin:16px 0"><input id="cm" inputmode="decimal" maxlength="5" value="${String(U.cm).replace('.', ',')}" aria-label="Cintura em centímetros">cm</label><button class="pill pr w100" data-a="cmok">Guardar</button>`, 'Cintura'); },
  cmok: () => { const x = Math.round(C.num($('#cm').value) * 10) / 10; if (x < 45 || x > 200) return toast('Escreve um valor entre 45 e 200 cm'); setWaist(x); persist(); shut(); draw(); toast('Cintura guardada'); if (U.wb === 'av') evalSheet(); },
  av: () => { if (evalReady()) evalSheet(); },
  avok: async v => {
    const r = U.ev; await D.snapshot(s, 'avaliacao').catch(() => {}); const w = Math.round(r.w1 * 10) / 10, yes = v === '1';
    s.plans.push({ from: T, next: C.add(T, per() * 7), k: yes ? r.k : r.k0, p: yes ? r.p : plan().p, w, adj: yes ? r.adj : plan().adj, why: yes ? r.code : 'manter' });
    await persist(); shut(); draw(); toast(`Próxima avaliação a ${fdate(plan().next)}`, 3000);
  },
  hist: () => open(s.plans.slice().reverse().map(c => `<div class="li fx sb"><span>${WHY[c.why] || 'Meta'}<span class="mut" style="display:block">desde ${fdate(c.from)}, ${nf(c.w, 1)} kg</span></span><b>${nf(c.k)} kcal</b></div>`).join(''), 'As metas até hoje'),
  cor: v => { if (v) COR.corSet(v); const y = v ? $('#sheet').scrollTop : 0; draw(); open(`<p>Escolhe a aura da app. Muda logo e só neste perfil.</p><div class="crs">${Object.entries(COR.COR).map(([k, [n]]) => `<button data-a="cor" data-v="${k}" aria-pressed="${k === COR.corNow()}"><span class="aura" data-cor="${k}">${k === COR.corNow() ? `<i>${ic('ok')}</i>` : ''}</span>${n}</button>`).join('')}</div>${canW() && wGet() !== null && wGet() !== wNow() ? `<p class="mut" style="margin-top:16px">Os widgets só mudam quando tocas aqui. A Scriptable abre e depois voltas.</p>${wBtn('pr', 'Passar a cor para os widgets')}` : ''}`, 'Mudar de cor'); $('#sheet').scrollTop = y; },
  src: () => open(`${STUDIES.map(([t, d, n, u]) => `<div class="li"><b>${t}</b><span style="display:block;margin:2px 0">${d}</span><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a></div>`).join('')}<p class="tip" style="margin-top:14px"><b>Escolhas da app, não dos estudos.</b> ${CHOICES}</p><p class="mut" style="margin-top:10px">Não substitui um médico ou nutricionista.</p>`, 'Em que se baseia'),
  we: () => { U.we = wkEnd(); U.wed = U.day === C.add(U.we, 1) || C.dow(U.day) < 5 && s.weekends[U.we]?.sat && !s.weekends[U.we]?.sun ? 'sun' : 'sat'; weekendSheet(); },
  wed: v => { U.wed = v; weekendSheet(); }, ws: v => { const [k, x] = v.split(','), y = $('#sheet').scrollTop, w = s.weekends[U.we] ??= {}; if (w[k] === x) delete w[k]; else w[k] = x; persist(); weekendSheet(); $('#sheet').scrollTop = y; draw(); },
  pv: v => { U.view = v; draw(); },
  pall: () => { U.del = null; const p = mine(); open(p.length ? `<div class="two">${p.map(q => `<div><div class="fto" style="background-image:url(${pic(q)})"><span class="top-l">${fdate(q.d)}</span></div><button class="pill lnk bad" data-a="pdel" data-v="${q.id}">Apagar</button></div>`).join('')}</div>` : '<p>Ainda sem fotos.</p>', 'Fotos'); },
  pdel: async (v, b) => { if (U.del !== v) { U.del = v; b.textContent = 'Apagar mesmo?'; return; } await D.delPhoto(v); pics = pics.filter(p => p.id !== v); dropUrl(v); draw(); A.pall(); toast('Foto apagada'); },
  cont: () => { if (!U.od) readDraft(); ask(); }, copia: backupSheet, bk: doBackup, rok: restore, rno: () => { U.rs = null; if (s.profile) shut(); else ask(); },
  undo: async () => { const cur = JSON.stringify(s), t = await D.readSnapshot('reposicao'); U.rs = { s: D.parseStored(t), f: [] }; await restore(); if (JSON.stringify(s) !== cur) toast('Reposição anulada'); },
  job: () => A.edit(5),
  edit: v => { const p = s.profile, w = String(Math.round((C.trend(C.weights(s.days)).at(-1)?.[1] ?? plan().w) * 10) / 10).replace('.', ','), c = String(s.waist.at(-1)?.cm ?? '').replace('.', ','); U.od = { n: p.name, sx: p.sx, a: String(C.ageOn(p, T)), h: String(p.h).replace('.', ','), w, w0: w, c, c0: c, act: p.act, job: p.job, tr: p.tr, kc: p.kc, per: p.per, goal: p.goal }; U.os = +v || 1; ask(); },
  ob: v => { if (+v > U.os && !okS()) return; if (+v === 7 && !U.od.goal) return A.ob(1); U.os = +v; ask(); }, ox: v => { U.od.sx = v; ask(); }, os: v => { const [k, x] = v.split(','); U.od[k] = ['goal', 'job'].includes(k) ? x : +x; const y = $('#sheet').scrollTop; ask(); $('#sheet').scrollTop = y; if (x === 'pessoal') $('#kc')?.scrollIntoView({ block: 'center' }); }, okO: finish,
  inst: () => ask(), upd: () => U.sw?.postMessage('atualizar'),
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b);
  else if (e.target.id === 'dim' && !$('#sheet').dataset.lock) shut();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').dataset.lock) shut(); });
let mt;
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (F.input(t)) return;
  if (d.o) { if (d.o !== 'n') t.value = t.value.replace(/[^0-9.,]/g, ''); U.od[d.o] = t.value; keepDraft(); $('#obn').disabled = !okS(); }
  else if (d.t) { const [n, f] = d.t.split(','); t.value = t.value.replace(f === 'km' ? /[^0-9.,]/g : /[^0-9]/g, ''); U.dr.sp[n][f] = t.value; document.getElementById('pc-' + n).textContent = pace(n); $('#tsv').disabled = !okT(); }
  else if (d.m) { const w = s.weekends[U.we] ??= {}, m = w[U.wed] ??= {}; if (t.value.trim()) m[d.m] = t.value; else delete m[d.m]; clearTimeout(mt); mt = setTimeout(() => { mt = null; persist(); draw(); }, 400); }
  else if (t.id === 'kc') { U.od.kc = +t.value; const q = C.needs(fromDraft(), C.num(U.od.w), T); $('#kn').textContent = nf(q.k) + ' kcal'; $('#kr').textContent = rateT(q); keepDraft(); }
  else if (t.id === 'slp') { $('#sl').textContent = slT(+t.value); t.style.setProperty('--f', t.value / 12 * 100 + '%'); }
  else if (t.id === 'cm') t.value = t.value.replace(/[^0-9.,]/g, '');
});
const flush = () => { if (mt) { clearTimeout(mt); mt = null; persist(); } };
document.addEventListener('change', async e => {
  const t = e.target, f = t.files?.[0];
  if (F.change(t)) return;
  if (t.dataset.n) return avSet(t.dataset.n, t.value || X.AV[t.dataset.n][2]);
  if (t.id === 'slp') { put({ sleep: +t.value || null }); draw(); }
  else if (t.dataset.m) flush();
  else if (t.dataset.r && f) { await readCopy(f); t.value = ''; }
  else if (t.dataset.f && f) {
    toast('A guardar a foto…', 8000);
    try { const view = t.dataset.f, p = { id: `${T}-${view}`, d: T, view, buf: await D.shrink(f) }; await D.putPhoto(p); dropUrl(p.id); pics = [...pics.filter(q => q.id !== p.id), p]; draw(); toast('Foto guardada'); } catch { toast('Não consegui guardar esta foto. Tenta outra.', 3500); }
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return flush();
  const n = C.key(new Date()); if (n !== T) { if (U.day === T) U.day = n; T = n; draw(); }
});
addEventListener('pagehide', flush);
addEventListener('storage', e => { if (e.key === D.STORAGE_KEY && e.newValue) try { const x = D.parseStored(e.newValue); if (x.rev > s.rev) { s = x; draw(); } } catch { /* outra janela com versão diferente */ } });

addEventListener('marmitas-pronta', async () => { if (!s) return location.reload(); pics = await D.photos().catch(() => pics); await F.load(); draw(); });

function updates() {
  if (!('serviceWorker' in navigator)) return;
  const had = !!navigator.serviceWorker.controller; let once = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; flush(); location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(r => {
    const show = w => { if (!w || !navigator.serviceWorker.controller) return; U.sw = w; if (s?.profile) open('<p>A app tem melhorias. Os teus registos ficam iguais.</p><button class="pill pr wide" data-a="upd">Atualizar</button>', 'Versão nova'); };
    show(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') show(w); }); });
  }).catch(() => {});
}
async function start() {
  try { s = await D.load(); pics = await D.photos().catch(() => []); await F.load(); } catch (e) {
    open(`<p>${e.message === 'ocupado' ? 'A app está aberta noutra janela. Fecha as duas e volta a abrir.' : e.message === 'versao' ? 'Os teus dados são de uma versão mais nova da app. Fecha a app e volta a abrir.' : 'Não consegui ler os teus registos. Não apaguei nada. Fecha a app, volta a abrir e, se continuar, pede ajuda antes de a remover.'}</p>`, 'Algo correu mal', true); return;
  }
  updates();
  if (s.profile) { go(0); const reg = new URLSearchParams(location.search).get('reg'); if (reg) { history.replaceState(null, '', location.pathname); getTrain(reg); } return; }
  readDraft(); go(0);
  const ios = /iPhone|iPad/.test(navigator.userAgent), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (ios && !app) open('<p style="font-size:17px;line-height:1.45">Primeiro, põe a app no ecrã principal. Assim os teus registos ficam no sítio certo.</p><div style="margin:14px 0"><div class="li"><b>1.</b> Toca no botão Partilhar do Safari.</div><div class="li"><b>2.</b> Escolhe “Adicionar ao ecrã principal”.</div><div class="li"><b>3.</b> Abre a app pelo ícone novo.</div></div><button class="pill lnk" data-a="inst">Só quero experimentar aqui</button>', 'Bem-vindo', true);
  else ask();
}
start();
