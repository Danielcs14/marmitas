// Ecrãs da comida: refeições do Hoje, Plano, Cozinhar, Lanches, Receitas e Compras.
import * as C from './calc.js';
import * as D from './dados.js';
import * as F from './comida.js';
import { PRECO, LOJA, DATA } from './precos.js';
import { abre, limpa } from './cofre.js';

export function mesa(X) {
  const { $, ic, esc, nf, seg, toast, persist, put, day, plan, open, shut, draw, U, WD, SD } = X;
  const ck = `<span class="ck">${ic('ok')}</span>`, lnp = v => v.toLocaleString('pt-PT', { maximumFractionDigits: 2 });
  const VS = { dose: 'doses', fatia: 'fatias', bola: 'bolas', barra: 'barras', bolacha: 'bolachas', muffin: 'muffins', crepe: 'crepes', panqueca: 'panquecas', tortita: 'tortitas', bagel: 'bagels', tosta: 'tostas', unidade: 'unidades', taco: 'tacos', torrada: 'torradas' };
  const cnt = (n, w) => `${lnp(n)} ${n <= 1 ? w : VS[w] || w}`;
  Object.assign(U, { pw: null, pd: null, sub: 0, cc: 'r', cq: '', dp: 0, seen: [], lf: 'p', lo: false, car: null, idea: 0 });
  let cat = null; const urls = new Map(), bufs = {};
  const S = () => X.s, T = () => X.T, Q = () => { const c = plan(); return { k: c.k, p: c.p }; };
  const R = id => cat?.by[id];
  const who = () => S().other ? esc(S().other) : 'Outra pessoa';
  const wk = (k = wkey()) => S().weeks[k], wkey = () => U.pw ??= F.planWeek(T());
  const img = id => { if (!bufs[id]) return ''; if (!urls.has(id)) urls.set(id, URL.createObjectURL(new Blob([bufs[id]], { type: 'image/jpeg' }))); return urls.get(id); };
  const bg = id => { const u = img(id); return u ? `background-image:url(${u})` : 'background:linear-gradient(140deg,var(--p1),var(--p2))'; };
  const save = () => { persist(); draw(); };
  const stp = (a, v, step, lab, txt, w = 78) => `<span class="fx" style="gap:8px"><button class="ic sage" data-a="${a}" data-v="${v},-${step}" aria-label="Menos: ${lab}">${ic('less')}</button><b style="font-size:20px;min-width:${w}px;text-align:center" class="nm">${txt}</b><button class="ic sage" data-a="${a}" data-v="${v},${step}" aria-label="Mais: ${lab}">${ic('more')}</button></span>`;
  const re = h => { const y = $('#sheet').scrollTop, b = $('#shb'); if (b) { b.innerHTML = h; $('#sheet').scrollTop = y; } };
  const box = (h, t) => open(`<div id="shb">${h}</div>`, t);

  // ---------- Ficheiro das receitas ----------
  function use(p) { cat = { pr: PRECO, ing: p.ing, rec: p.rec, by: Object.fromEntries(p.rec.map(r => [r.id, r])) }; for (const k in bufs) delete bufs[k]; for (const u of urls.values()) URL.revokeObjectURL(u); urls.clear(); Object.assign(bufs, p.im); }
  async function load() { try { const p = await D.readRecipes(); if (p) use(p); } catch { /* a app funciona sem receitas */ } }
  let busy = false;
  async function unlock() {
    const c = $('#cod')?.value || ''; if (busy) return;
    if (limpa(c).length !== 12) return toast('O código tem 12 letras e números.', 3500);
    busy = true; toast('A abrir as receitas…', 20000);
    try {
      let b, t, p;
      try { const r = await fetch('receitas.bin', { cache: 'no-store' }); if (!r.ok) throw 0; b = await r.arrayBuffer(); } catch { return toast('Não consegui ir buscar as receitas. Vê se tens internet e tenta outra vez.', 4500); }
      try { t = await abre(b, c); } catch { return toast('Esse código não está certo. Confirma e tenta outra vez.', 4500); }
      try { p = F.readPack(t); } catch { return toast('Não consegui ler as receitas. Atualiza a app e tenta outra vez.', 4500); }
      try { await D.putRecipes(p); } catch (e) { return toast(e.message === 'ocupado' ? 'A app está aberta noutra janela. Fecha-a e tenta outra vez.' : 'Não consegui guardar as receitas. Vê se tens espaço no telemóvel.', 4500); }
      use(p); shut(); draw(); toast(`${p.rec.length} receitas prontas`);
    } finally { busy = false; }
  }
  const codeB = () => `<label style="display:block;margin:12px 0"><span class="mut">Código</span><span class="fld"><input id="cod" maxlength="20" placeholder="xxxx-xxxx-xxxx" style="font-size:17px" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></span></label><button class="pill pr wide" data-a="unl">Abrir as receitas</button>`;
  const noCat = () => `<div class="gl c"><h2>Abre as receitas</h2><p style="margin-top:6px">Escreve o código das receitas. Só precisas de o fazer uma vez neste telemóvel.</p>${codeB()}</div>`;

  // ---------- Hoje ----------
  const CARD = [['pa', 'Pequeno-almoço'], ['al', 'Almoço'], ['la', 'Lanche'], ['ja', 'Jantar']];
  const cards = () => CARD.filter(([k]) => S().snk || k === 'al' || k === 'ja' || (day().meals || []).some(m => m.s === k));
  // O que está planeado para esta refeição
  function planned(d, k) {
    const w = S().weeks[C.monday(d)], i = C.dow(d); if (!w || !cat) return null;
    if (k === 'al' || k === 'ja') {
      if (i > 4) return null; const v = w.r[w.sl[i * 2 + (k === 'ja' ? 1 : 0)]], r = R(v.id); if (!r) return null;
      return { id: r.id, n: r.n, k: Math.round(r.k * v.me + w.v.me * F.VK), p: Math.round(r.p * v.me + w.v.me * F.VP), u: cnt(v.me, r.w) };
    }
    if (!S().snk) return null;
    const l = Object.keys(w.ls).filter(x => R(x) && (R(x).c === 'p') === (k === 'pa')); if (!l.length) return null;
    const r = R(l[i % l.length]); return { id: r.id, n: r.n, k: Math.round(r.k * r.u), p: Math.round(r.p * r.u), u: cnt(r.u, r.w) };
  }
  const eaten = (d = U.day) => (S().days[d]?.meals || []).reduce((a, m) => ({ k: a.k + m.k, p: a.p + m.p }), { k: 0, p: 0 });
  function ring() {
    const e = eaten(), c = plan(), r = (R0, f, col) => { const l = 2 * Math.PI * R0; return `<circle cx="66" cy="66" r="${R0}" fill="none" style="stroke:rgba(var(--a),.14)" stroke-width="12"/><circle class="r" cx="66" cy="66" r="${R0}" fill="none" style="stroke:${col}" stroke-width="12" stroke-linecap="round" opacity="${f ? 1 : 0}" stroke-dasharray="${l}" stroke-dashoffset="${l * (1 - Math.min(1, f))}" transform="rotate(-90 66 66)"/>`; };
    const left = c.k - e.k, lp = c.p - e.p;
    return `<div class="fx"><svg width="118" height="118" viewBox="0 0 132 132" role="img" aria-label="${nf(e.k)} de ${nf(c.k)} kcal, ${nf(e.p)} de ${c.p} g de proteína">${r(58, e.k / c.k, 'var(--ln)')}${r(42, e.p / c.p, '#2795c9')}</svg><div class="f1" style="padding-left:6px"><div class="big" style="font-size:36px">${nf(e.k)}</div><p class="mut">de ${nf(c.k)} kcal</p><p style="margin-top:9px;font-weight:700;font-size:20px;color:var(--blu)">${nf(e.p)} g</p><p class="mut">de ${c.p} g de proteína</p></div></div>${e.k ? `<p class="mut" style="margin-top:12px">${left > 0 ? `Podes comer mais ${nf(left)} kcal` : 'Chegaste às calorias de hoje'}${lp > 0 ? `. Faltam ${nf(lp)} g de proteína.` : '. Proteína cumprida.'}</p>` : ''}`;
  }
  function hojeMeals() {
    const L = cards(), ms = day().meals || [], ex = ms.filter(m => m.s === 'ex'), i = Math.min(U.car?.d === U.day ? U.car.i : next(), L.length - 1), fut = C.dow(U.day) > 4;
    return `<div class="fx sb" style="margin:18px 4px 10px"><h2 id="cht"></h2><span class="fx" style="gap:6px"><button class="ar gl" id="cl" data-a="mv" data-v="-1" aria-label="Refeição anterior">${ic('l')}</button><button class="ar gl" id="cr" data-a="mv" data-v="1" aria-label="Refeição seguinte">${ic('r')}</button></span></div>
<div id="car" data-i="${i}">${L.map(([k, t]) => {
      const m = ms.find(x => x.s === k), p = planned(U.day, k), x = m || p, id = x?.id && R(x.id) ? x.id : null;
      return `<article class="ph-c ${m ? 'd' : ''}" style="${id ? bg(id) : 'background:linear-gradient(140deg,var(--p1),var(--p2))'}"><span class="top-l">${t}</span><h2 style="font-size:24px">${x ? esc(x.n) : fut && (k === 'al' || k === 'ja') ? 'Fim de semana livre' : k === 'pa' ? 'O que vais comer de manhã?' : k === 'la' ? 'Escolhe um lanche' : 'Ainda sem plano'}</h2><p style="font-size:14.5px;margin-top:2px">${x ? `${nf(x.k)} kcal, ${nf(x.p)} g de proteína${!m && p.u ? `, ${p.u}` : ''}` : 'Escolhe uma receita ou escreve o que comeste'}</p><div class="fx" style="margin-top:13px">${x ? `<button class="pill f1 ${m ? 'gp' : 'solid'}" style="text-align:center" data-a="${m ? 'mdel' : 'comi'}" data-v="${m ? ms.indexOf(m) : k}">${m ? 'Comido, anular' : 'Já comi'}</button>${id ? `<button class="pill gp" data-a="rec" data-v="${id}">Receita</button>` : ''}` : `<button class="pill f1 solid" style="text-align:center" data-a="pick" data-v="${k}">Escolher</button>`}</div></article>`;
    }).join('')}</div>
<div class="fx sb" style="margin:-4px 2px 10px"><button class="dn" data-a="pick" data-v="" id="alt">Comi outra coisa</button><button class="dn" data-a="pick" data-v="ex">Juntar extra</button></div>
${ex.length ? `<div class="gl c" style="padding-block:6px">${ex.map(m => `<div class="lrw fx sb"><span class="f1"><b>${esc(m.n)}</b><span class="mut" style="display:block">${nf(m.k)} kcal, ${nf(m.p)} g de proteína</span></span><button class="dn" data-a="mdel" data-v="${ms.indexOf(m)}" aria-label="Tirar ${esc(m.n)}">Tirar</button></div>`).join('')}</div>` : ''}${ice()}`;
  }
  // Quarta e quinta: passar as marmitas do dia seguinte para o frigorífico
  function ice() {
    const w = S().weeks[C.monday(U.day)], i = C.dow(U.day); if (!w || !w.ok.length || i !== 2 && i !== 3) return '';
    const on = day().ice; return `<button class="gl c fx w100 ${on ? 'd' : ''}" style="text-align:left" data-a="ice" aria-pressed="${!!on}">${ck}<span class="f1"><b>Descongelar para ${i === 2 ? 'quinta' : 'sexta'}</b><span class="mut" style="display:block">${on ? 'Já estão no frigorífico' : 'Passa 4 marmitas do congelador para o frigorífico'}</span></span></button>`;
  }
  function next() { const l = cards(), ms = day().meals || [], n = l.findIndex(([k]) => !ms.some(m => m.s === k)); return n < 0 ? l.length - 1 : n; }
  const vis = () => { const c = $('#car'), m = c.scrollLeft + c.clientWidth / 2; let b = 0, d = 1e9; [...c.children].forEach((e, i) => { const x = Math.abs(e.offsetLeft + e.clientWidth / 2 - m); if (x < d) { d = x; b = i; } }); return b; };
  function slide(i, now) { const c = $('#car'); if (!c) return; i = Math.max(0, Math.min(c.children.length - 1, i)); const e = c.children[i]; c.scrollTo({ left: e.offsetLeft - (c.clientWidth - e.clientWidth) / 2, behavior: now ? 'instant' : 'smooth' }); }
  function seen() {
    const c = $('#car'); if (!c) return; const i = vis(), l = cards(); U.car = { d: U.day, i }; const [k, t] = l[i], m = (day().meals || []).some(x => x.s === k);
    $('#cht').textContent = (m ? 'Já comeste: ' : i === next() && U.day === T() ? 'A seguir: ' : 'Refeição: ') + t.toLowerCase(); $('#cl').disabled = !i; $('#cr').disabled = i === l.length - 1; $('#alt').dataset.v = k; $('#alt').style.visibility = m || !planned(U.day, k) ? 'hidden' : '';
  }
  function carousel() {
    const c = $('#car'); if (!c) return; let st = null, mv = false, raf;
    slide(+c.dataset.i, true); seen();
    c.onscroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(seen); };
    c.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.button) { st = [e.clientX, c.scrollLeft, vis()]; mv = false; } };
    c.onpointermove = e => { if (!st) return; const x = e.clientX - st[0]; if (!mv && Math.abs(x) > 6) { mv = true; c.setPointerCapture(e.pointerId); c.style.scrollSnapType = 'none'; } if (mv) c.scrollLeft = st[1] - x; };
    c.onpointerup = c.onpointercancel = e => { if (st && mv) { const x = e.clientX - st[0]; slide(st[2] + (x < -45 ? 1 : x > 45 ? -1 : 0)); setTimeout(() => { c.style.scrollSnapType = ''; }, 420); } st = null; };
    c.addEventListener('click', e => { if (mv) { e.stopPropagation(); mv = false; } }, true);
  }
  function log(k, m) { const l = (day().meals || []).filter(x => k === 'ex' || x.s !== k); if (l.length > 19) return toast('Já tens muitos registos neste dia'); put({ meals: [...l, { s: k, ...m }] }); draw(); if (k !== 'ex') { const n = next(); setTimeout(() => slide(n), 450); } }
  // Escolher o que se comeu
  function pickH() {
    const k = U.pk, w = S().weeks[C.monday(U.day)], mine = w && cat ? [...new Set([...w.r.map(v => v.id), ...(S().snk ? Object.keys(w.ls) : [])])].filter(R) : [];
    return `<div class="fx" style="align-items:flex-end;gap:8px"><label class="f1"><span class="mut">O que comeste</span><span class="fld"><input id="mn" maxlength="60" placeholder="Ex.: sopa e pão" style="font-size:17px" autocomplete="off"></span></label></div><div class="two" style="margin-top:10px"><label><span class="mut">Calorias</span><span class="fld"><input id="mk" inputmode="numeric" placeholder="0" maxlength="4">kcal</span></label><label><span class="mut">Proteína</span><span class="fld"><input id="mp" inputmode="decimal" placeholder="0" maxlength="5">g</span></label></div><p class="mut" style="margin-top:8px">Vê no rótulo ou na ementa. Se não souberes a proteína, deixa vazio.</p><button class="pill pr wide" data-a="msave" id="mgo" disabled>Guardar</button>
${cat ? `<h2>Ou escolhe uma receita</h2>${mine.length && !U.pq ? mine.map(id => pickR(R(id))).join('') : ''}<div class="fld" style="margin:12px 0 6px"><input id="pq" type="search" style="font-size:17px" placeholder="Procurar receita" value="${esc(U.pq)}" aria-label="Procurar receita"></div><div id="pql">${pickL()}</div>` : ''}<input type="hidden" id="pk" value="${k}">`;
  }
  const pickR = r => { const f = F.fit(r, Q()); return `<button class="lrw fx w100" style="text-align:left" data-a="peat" data-v="${r.id}"><span class="th sm" style="${bg(r.id)}"></span><span class="f1"><b>${esc(r.n)}</b><span class="mut" style="display:block">${cnt(f.m, r.w)}: ${nf(f.k)} kcal, ${nf(f.p)} g prot.</span></span>${ic('more')}</button>`; };
  const fold = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const find = q => { const t = fold(q.trim()); return cat.rec.filter(r => fold(r.n + ' ' + r.i.join(' ')).includes(t)); };
  const pickL = () => { if (!U.pq.trim()) return ''; const l = find(U.pq).slice(0, 12); return l.length ? l.map(pickR).join('') : '<p class="mut">Nada encontrado. Experimenta outro nome.</p>'; };
  function peatH() { const { r, n } = U.pe, st = F.stepOf(r); return `<div class="fx sb"><span class="f1"><b style="font-size:18px">${esc(r.n)}</b><span class="mut" style="display:block">${nf(r.k * n)} kcal, ${nf(r.p * n)} g de proteína</span></span></div><div class="fx sb" style="margin:18px 0"><b>Quanto comeste?</b>${stp('pn', '', st, 'quantidade', cnt(n, r.w), 92)}</div><button class="pill pr wide" data-a="pok">Guardar</button>`; }

  // ---------- Plano ----------
  const kcal = v => { const r = R(v.id); return `${nf(r.k * v.me)} kcal, ${nf(r.p * v.me)} g de proteína`; };
  const part = (w, i, k) => { const g = F.grams(w, i, k); return g ? nf(g) + ' g' : cnt(Math.round(w.r[i][k] * 100) / 100, R(w.r[i].id).w); };
  const bar2 = v => `<span class="b2"><i style="width:${v.me / (v.me + v.she) * 100}%"></i></span>`;
  const split = (w, i) => `<button class="spb" data-a="div" data-v="${i}"><span class="fx sb"><span>Tu <b>${part(w, i, 'me')}</b></span><span class="mut">Dividir</span><span>${who()} <b>${part(w, i, 'she')}</b></span></span>${bar2(w.r[i])}${F.vegT(w) ? `<span class="fx sb mut" style="margin-top:6px;font-size:13px"><span>${w.v.me ? `+ ${w.v.me} g de legumes` : ''}</span><span>${w.v.she ? `+ ${w.v.she} g de legumes` : ''}</span></span>` : ''}</button>`;
  const weekSeg = () => { const a = C.monday(T()), b = C.add(a, 7); if (wkey() !== a && wkey() !== b) U.pw = F.planWeek(T()); return `<div class="seg" style="margin-bottom:12px">${[[a, 'Esta semana'], [b, 'Próxima semana']].map(([v, t]) => `<button class="${U.pw === v ? 'on' : ''}" data-a="pw" data-v="${v}" aria-pressed="${U.pw === v}">${t}</button>`).join('')}</div>`; };
  const noPlan = () => `<div class="gl c"><h2>Ainda sem plano</h2><p style="margin:6px 0 2px">A app escolhe 3 receitas pelas tuas metas. Depois podes trocar o que quiseres.</p><button class="pill pr wide" data-a="sug">Sugerir 3 receitas</button></div>`;
  const whole = w => w.r.every(v => R(v.id));
  function semana() {
    const w = wk(); if (!w) return weekSeg() + noPlan();
    if (!whole(w)) return weekSeg() + `<div class="gl c"><p>Este plano tem receitas que não estão neste telemóvel.</p>${codeB()}<button class="pill lnk" data-a="sug">Fazer um plano novo</button></div>`;
    const d = U.pd ?? (C.monday(T()) === wkey() ? C.dow(T()) : 0), date = i => C.parse(C.add(wkey(), i)).getDate();
    const card = (j, t) => { const i = w.sl[j], v = w.r[i], r = R(v.id), warn = d > 2 && !r.fz; return `<div class="gl c" style="padding:12px"><button class="fx w100" data-a="rec" data-v="${r.id}"><span class="th" style="${bg(r.id)}"></span><span class="f1"><span class="mut">${t}</span><b style="display:block;font-size:18px;letter-spacing:-.3px;line-height:1.2">${esc(r.n)}</b><span class="mut">${kcal(v)}</span></span></button>${warn ? `<p class="tip" style="margin:10px 0 0">Esta receita não congela bem. Fica melhor de segunda a quarta.</p>` : ''}${split(w, i)}<button class="dn" style="width:100%;margin-top:4px" data-a="slot" data-v="${j}">Mudar esta refeição</button></div>`; };
    return `${weekSeg()}<div class="days">${SD.map((x, i) => `<button class="${i === d ? 'on' : ''}" data-a="pd" data-v="${i}" aria-label="${WD[i]}">${x}<b>${date(i)}</b></button>`).join('')}</div>${d > 4 ? idea(d) : `<div class="fx sb" style="margin:0 4px 10px"><h2>${C.add(wkey(), d) === T() ? 'Hoje' : WD[d]}</h2><span class="tag ${d > 2 ? 'ice' : ''}">${d > 2 ? 'Vem do congelador' : 'No frigorífico'}</span></div>${card(d * 2, 'Almoço')}${card(d * 2 + 1, 'Jantar')}`}
<div class="gl c"><div class="fx sb"><h2>As 3 receitas</h2><span class="mut">20 marmitas</span></div>${w.r.map((v, i) => { const r = R(v.id), n = F.count(w, i) * 2, o = F.fit(r, Q()).ok; return `<div class="lrw fx"><button class="fx f1" data-a="rec" data-v="${r.id}"><span class="th sm" style="${bg(r.id)}"></span><span class="f1"><b>${esc(r.n)}</b><span class="mut" style="display:block">${n} marmitas${o ? ', aconselhada' : ''}</span></span></button><button class="dn" data-a="swap" data-v="${i}">Trocar</button></div>`; }).join('')}<button class="pill sage wide dk" data-a="sug">Outra sugestão</button></div>
<button class="gl c fx w100" style="text-align:left" data-a="vege"><span class="ic sage dk">${ic('leg')}</span><span class="f1"><b>Mais legumes</b><span class="mut" style="display:block">${F.vegT(w) ? w.v.s.join(', ') : 'Juntar às marmitas'}</span></span><b class="dk">Mudar</b></button>${sendB}`;
  }
  function idea(d) {
    const l = cat.rec.filter(r => r.c === 'r').map(r => ({ r, f: F.fit(r, Q()) })).filter(x => !x.r.bad && !x.r.no && (!x.r.m || x.f.ok) && x.f.s < 3), x = l[(U.idea * 5 + d * 3) % l.length]; if (!x) return '';
    return `<div class="ph-c rc" style="height:270px;${bg(x.r.id)}"><span class="top-l">Só sugestão</span><h2>${esc(x.r.n)}</h2><p style="font-size:14.5px;margin:3px 0 12px">Fim de semana livre, sem obrigação.</p><div class="fx"><button class="pill gp" data-a="rec" data-v="${x.r.id}">Receita</button><button class="pill gp" data-a="idea">Outra ideia</button></div></div>`;
  }
  const order = w => [0, 1, 2].filter(i => F.count(w, i)).sort((a, b) => R(w.r[b].id).t - R(w.r[a].id).t);
  const daysOf = (w, i) => { const g = m => [0, 1, 2, 3, 4].filter(d => w.sl[d * 2 + m] === i), f = (l, t) => l.length ? `${t}: ${l.length === 5 ? 'segunda a sexta' : l.map(d => SD[d].toLowerCase()).join(', ')}` : ''; return [f(g(0), 'Almoço'), f(g(1), 'Jantar')].filter(Boolean).join('. '); };
  function cozinhar() {
    const w = wk(); if (!w || !whole(w)) return weekSeg() + (w ? '' : noPlan());
    const o = order(w), tot = o.length + (F.vegT(w) ? 1 : 0), done = o.filter(i => w.ok.includes(w.r[i].id)).length + (F.vegT(w) && w.ok.includes('v') ? 1 : 0), fr = [0, 1, 2].reduce((a, i) => a + F.cold(w, i), 0) * 2, c = resume();
    return `${weekSeg()}${c ? X.row('cres', 'r', `Continuar: ${esc(R(c.id).n)}`, `Ficaste no passo ${Math.min(c.i + 1, R(c.id).s.length)}`) : ''}<h2 style="margin:0 4px 3px;font-size:22px">${wkey() > T() ? 'Para cozinhar no domingo' : 'Vais cozinhar'}</h2><p class="mut" style="margin:0 4px 14px">Segue esta ordem. Toca num prato para abrir o guião.</p>${o.map((i, j) => { const r = R(w.r[i].id), ok = w.ok.includes(r.id); return `<button class="ph-c rc" style="${bg(r.id)}" data-a="rec" data-v="${r.id}"><span class="top-l">${ok ? 'Feito' : `${j + 1}.º a fazer`}</span><h2>${esc(r.n)}</h2><span style="font-size:14.5px;margin-top:3px">${F.count(w, i) * 2} marmitas. ${daysOf(w, i)}</span></button>`; }).join('')}${F.vegT(w) ? X.row('vgr', 'leg', 'Legumes assados', w.ok.includes('v') ? 'Feito' : 'Para juntar às marmitas, 25 min', w.ok.includes('v') ? ic('ok') : '') : ''}<div class="gl c"><div class="fx sb"><h2>Depois de cozinhar</h2><span class="mut">${done} de ${tot} feitos</span></div><p class="mut" style="margin:4px 0 10px">Guarda tudo no frio em menos de 2 horas.</p><div class="two"><div class="mini"><b>${fr}</b><span class="mut">no frigorífico, segunda a quarta</span></div><div class="mini" style="color:var(--ice)"><b>${20 - fr}</b><span class="mut">no congelador, quinta e sexta</span></div></div></div>`;
  }
  // Pequeno-almoço e lanches, só de quem usa este telemóvel
  function lanches() {
    const w = wk(), ch = w ? Object.keys(w.ls).filter(R) : [], l = cat.rec.filter(r => U.lf === 'p' ? r.c === 'p' : U.lf === 'l' ? r.c === 'l' : r.c === 's').map(r => ({ r, f: F.fit(r, Q()) })).sort((a, b) => b.f.ok - a.f.ok || a.r.pg - b.r.pg);
    return `${weekSeg()}${w ? `<div class="gl c"><div class="fx sb"><h2>A tua semana</h2><span class="tag">só para ti</span></div>${ch.length ? `${ch.map(id => { const r = R(id), n = w.ls[id] * r.d, q = Math.floor(n / r.u); return `<div class="lrw"><button class="fx w100" style="text-align:left" data-a="rec" data-v="${id}"><span class="th sm" style="${bg(id)}"></span><span class="f1"><b>${esc(r.n)}</b><span class="mut" style="display:block">${w.ok.includes(id) ? 'Feito. ' : ''}${cnt(n, r.w)}, dá para ${q} ${q === 1 ? 'vez' : 'vezes'}</span></span></button><div class="fx sb" style="margin-top:6px"><span class="mut">Quantas receitas</span>${stp('ls', id, 1, esc(r.n), w.ls[id], 34)}</div></div>`; }).join('')}<p class="mut" style="margin-top:8px">Aparecem no Hoje. As compras ficam à parte.</p>` : '<p class="mut" style="margin-top:4px">Ainda não escolheste. Toca em + numa receita.</p>'}</div>` : noPlan()}
${seg('lf', U.lf, [['p', 'Pequeno-almoço'], ['l', 'Lanches'], ['s', 'Sobremesas']])}<div class="gl c" style="margin-top:12px;padding-block:6px">${l.map(({ r, f }) => `<div class="lrw fx"><button class="fx f1" data-a="rec" data-v="${r.id}"><span class="th sm" style="${bg(r.id)}"></span><span class="f1"><b>${esc(r.n)}</b><span class="mut" style="display:block">${cnt(f.m, r.w)}: ${nf(f.k)} kcal, ${nf(f.p)} g prot.</span>${f.ok ? '<span class="okl">Aconselhada</span>' : r.bad ? '<span class="mut">Calorias a confirmar</span>' : ''}</span></button>${w && !w.ls[r.id] ? `<button class="ic sage dk" data-a="ls" data-v="${r.id},1" aria-label="Juntar ${esc(r.n)}">${ic('more')}</button>` : ''}</div>`).join('')}</div>`;
  }
  // ---------- Receitas ----------
  const CG = [['r', 'Almoço e jantar'], ['p', 'Pequeno-almoço'], ['l', 'Lanches'], ['s', 'Sobremesas'], ['m', 'Molhos']];
  const recRow = ({ r, f }, a = 'rec', v = r.id) => `<div class="lrw"><button class="fx w100" style="text-align:left" data-a="${a}" data-v="${v}"><span class="th sm" style="${bg(r.id)}"></span><span class="f1"><b>${esc(r.n)}</b><span class="mut" style="display:block">${cnt(f.m, r.w)}: ${nf(f.k)} kcal, ${nf(f.p)} g prot.</span>${f.ok ? '<span class="okl">Aconselhada</span>' : r.bad ? '<span class="mut">Calorias a confirmar</span>' : ''}</span>${ic('r')}</button></div>`;
  function catL() {
    const l = (U.cq.trim() ? find(U.cq) : cat.rec.filter(r => r.c === U.cc)).map(r => ({ r, f: F.fit(r, Q()) })).sort((a, b) => b.f.ok - a.f.ok || a.r.pg - b.r.pg), n = l.filter(x => x.f.ok).length;
    return `<p class="mut" style="margin:0 4px 8px">${l.length} ${l.length === 1 ? 'receita' : 'receitas'}, ${n} ${n === 1 ? 'aconselhada' : 'aconselhadas'} para ti</p>${l.length ? `<div class="gl c" style="padding-block:6px">${l.map(x => recRow(x)).join('')}</div>` : '<div class="gl c"><p>Nada encontrado. Experimenta outro nome ou ingrediente.</p></div>'}`;
  }
  function catalogo() {
    const q = Q(), d = F.dayFor(cat, q, U.dp);
    return `${d ? `<div class="gl c"><div class="fx sb"><h2>Um dia à tua medida</h2><span class="tag">calculado</span></div><p class="mut" style="margin-top:3px">Escolhido pelas tuas metas de calorias e proteína.</p>${d.l.map(([t, { r, f }]) => `<div class="lrw"><button class="fx w100" style="text-align:left" data-a="rec" data-v="${r.id}"><span class="th sm" style="${bg(r.id)}"></span><span class="f1"><span class="mut">${t}</span><b style="display:block">${esc(r.n)}</b><span class="mut">${cnt(f.m, r.w)}, ${nf(f.k)} kcal, ${nf(f.p)} g prot.</span></span></button></div>`).join('')}<div class="two" style="margin:8px 0 12px"><div class="mini"><b>${nf(d.k)} kcal</b><span class="mut" style="display:block">meta ${nf(q.k)}</span></div><div class="mini"><b>${nf(d.p)} g</b><span class="mut" style="display:block">proteína, meta ${q.p}</span></div></div><button class="pill sage w100 dk" data-a="dp">Outra sugestão</button></div>` : ''}<div class="fld" style="margin:18px 0 12px"><input id="cq" type="search" style="font-size:17px" placeholder="Procurar nome ou ingrediente" value="${esc(U.cq)}" aria-label="Procurar receita"></div><div class="sh" id="cch">${CG.map(([v, t]) => `<button class="pill gl ${U.cc === v ? 'on' : ''}" data-a="cc" data-v="${v}" aria-pressed="${U.cc === v}">${t}</button>`).join('')}</div><div id="ctl">${catL()}</div>`;
  }
  // Quantidades: do plano (marmitas), dos lanches da semana, ou uma receita
  function scale(r) { const w = wk(), i = w ? w.r.findIndex(v => v.id === r.id) : -1; if (i >= 0 && F.count(w, i)) return { w, i, f: F.doses(w, i) / r.d }; return { w, i: -1, f: w?.ls[r.id] || 1 }; }
  const amount = (r, c, f) => { const [n, u] = cat.ing[c], q = r.q.find(v => v[0] === c)[1]; return [n, F.qty(q * f, u, true)]; };
  function recipe(id) {
    const r = R(id); if (!r) return; const f = F.fit(r, Q()), { w, i, f: k } = scale(r), sc = i >= 0 || k > 1, main = r.c === 'r';
    open(`<div class="ph-c" style="height:210px;margin:4px 0 14px;padding:18px;display:flex;flex-direction:column;justify-content:flex-end;${bg(id)}"><h1 style="font-size:27px">${esc(r.n)}</h1><p style="font-size:14.5px">${i >= 0 ? `${F.count(w, i) * 2} marmitas` : cnt(r.d * k, r.w)}${r.t ? `, ${r.t} min` : ''}. ${r.b ? 'Livro de doces' : 'Ebook'}, pág. ${r.pg}</p></div>
<div class="fx sb" style="text-align:center;margin:0 6px 12px">${[[nf(r.k), 'kcal'], [lnp(r.p) + ' g', 'proteína'], [lnp(r.h) + ' g', 'hidratos'], [lnp(r.g) + ' g', 'gordura']].map(([a, b]) => `<span><b style="font-size:19px">${a}</b><span class="mut" style="display:block">${b}</span></span>`).join('')}</div><p class="mut" style="text-align:center;margin-bottom:12px">Por ${esc(r.w)}</p>
${main ? `<p class="tip"><b>Para ti: ${cnt(i >= 0 ? Math.round(w.r[i].me * 100) / 100 : f.m, r.w)}.</b> São ${nf(i >= 0 ? r.k * w.r[i].me : f.k)} kcal e ${nf(i >= 0 ? r.p * w.r[i].me : f.p)} g de proteína.</p>` : ''}${r.bad ? '<p class="tip"><b>Calorias a confirmar.</b> O valor do ebook não bate certo com a proteína, os hidratos e a gordura.</p>' : ''}${main && !r.m ? '<p class="tip"><b>Melhor feita no dia.</b> Não aguenta bem vários dias em marmita.</p>' : ''}${r.ad ? `<p class="tip">${esc(r.ad)}. A paprika, o alho e o limão dão o sabor.</p>` : ''}
<button class="pill pr w100" data-a="cs" data-v="${id}">${i >= 0 ? 'Começar a cozinhar' : 'Começar a fazer'}</button>
${main && i < 0 && w ? `<button class="pill sage wide dk" style="margin-top:10px" data-a="into" data-v="${id}">Pôr no plano da semana</button>` : ''}${!main && r.c !== 'm' && S().snk && w ? `<div class="mini fx sb" style="margin-top:12px"><span class="f1"><b style="font-size:16px">Só para ti</b><span class="mut">Receitas esta semana</span></span>${w.ls[id] ? stp('lsr', id, 1, esc(r.n), w.ls[id], 34) : `<button class="ic sage dk" data-a="lsr" data-v="${id},1" aria-label="Juntar">${ic('more')}</button>`}</div>` : ''}
${i >= 0 ? `<div style="margin-top:8px">${split(w, i)}</div>` : ''}<h2>Ingredientes</h2>${sc ? `${r.q.map(([c]) => { const [n, q] = amount(r, c, k); return `<div class="li fx sb"><span>${esc(n)}</span><b>${q}</b></div>`; }).join('')}${r.x.map(t => `<div class="li fx sb"><span>${esc(t)}</span><b>× ${lnp(Math.round(k * 10) / 10)}</b></div>`).join('')}${r.z.length ? `<div class="li mut">${r.z.map(esc).join('. ')}</div>` : ''}` : r.i.map(y => /:$/.test(y) ? `<p style="font-weight:600;margin:12px 0 2px">${esc(y)}</p>` : `<div class="li">${esc(y)}</div>`).join('')}
${r.alt ? `<p class="tip" style="margin-top:12px"><b>Sem proteína em pó?</b> Por receita, usa ${esc(r.alt)}. A proteína baixa.</p>` : ''}<h2>Guião</h2>${r.s.map(([a, b, , , n], j) => `<div class="gs"><b>${j + 1}</b><span>${a ? `<b>${esc(a)}</b>` : ''}<span style="display:block;margin-top:2px">${esc(b)}</span>${n ? `<span class="mut" style="display:block;margin-top:4px">${esc(n)}</span>` : ''}</span></div>`).join('')}${r.gd ? `<p class="tip"><b>Guardar.</b> ${esc(r.gd)}</p>` : ''}`);
  }
  // Dividir a comida entre os dois
  function divH() {
    const w = wk(), i = U.di, v = w.r[i], r = R(v.id), st = F.stepOf(r);
    return `<p class="mut">Por marmita. As compras e os ingredientes mudam com a divisão.</p>${[['me', 'Tu', `${nf(r.k * v.me)} kcal, ${nf(r.p * v.me)} g de proteína`], ['she', who(), '']].map(([k, t, u]) => `<div class="fx sb" style="padding:12px 0"><span class="f1"><b style="font-size:18px">${t}</b><span class="mut" style="display:block">${u}</span></span>${stp('dv', k, st, t, cnt(Math.round(v[k] * 100) / 100, r.w), 84)}</div>`).join('')}${bar2(v)}<p class="tip" style="margin-top:14px">${S().other ? `${who()} vê` : 'A outra pessoa vê'} na sua app quantas doses são boas para as metas dela. Aqui só escreves o número.</p><label><span class="mut">Com quem divides</span><span class="fld" style="margin-top:4px"><input id="oth" maxlength="20" placeholder="Nome" value="${esc(S().other)}" autocomplete="off" style="font-size:17px"></span></label><button class="pill pr wide" data-a="close">Pronto</button>`;
  }
  function vegH() {
    const v = wk().v, line = (k, t) => `<div class="fx sb" style="padding:12px 0"><span class="f1"><b style="font-size:18px">${t}</b><span class="mut" style="display:block">${v[k] ? k === 'me' ? `mais ${nf(v[k] * F.VK)} kcal` : 'por marmita' : 'sem extra'}</span></span>${stp('vg', k, 50, t, v[k] + ' g', 74)}</div>`;
    return `<p class="mut">Por marmita, além da receita. A porção de carne fica igual, por isso a proteína não baixa.</p>${line('me', 'Tu')}${line('she', who())}<b>Quais?</b><div class="chips k3" style="margin:10px 0 14px">${F.VEG.map(x => `<button class="${v.s.includes(x) ? 'on' : ''}" data-a="vs" data-v="${x}" aria-pressed="${v.s.includes(x)}">${x}</button>`).join('')}</div><p class="tip">Calorias aproximadas. Já entram na lista de compras.</p><button class="pill pr w100" data-a="close">Pronto</button>`;
  }
  function vegR() {
    const w = wk(), e = F.vegT(w) / w.v.s.length / 0.8;
    open(`<p class="tip" style="margin-top:4px">Sugestão da app. Esta não é do ebook.</p><h2>Ingredientes para a semana</h2>${w.v.s.map(v => `<div class="li fx sb"><span>${v}</span><b>${F.qty(e, 'g')}</b></div>`).join('')}<h2>Guião</h2>${[['Liga o forno', 'A 200 °C, com o tabuleiro lá dentro.'], ['Corta e tempera', 'Pedaços do mesmo tamanho, um fio de azeite, sal e alho em pó.'], ['Assa', '20 a 25 minutos, a virar a meio. Se for muito, usa dois tabuleiros. Os espinafres salteiam-se à parte, 2 minutos.'], ['Divide', [w.v.me ? `${w.v.me} g em cada marmita tua` : '', w.v.she ? `${w.v.she} g em cada marmita de ${S().other ? who() : 'quem come contigo'}` : ''].filter(Boolean).join(' e ') + '.']].map((x, i) => `<div class="gs"><b>${i + 1}</b><span><b>${x[0]}</b><span style="display:block;margin-top:2px">${x[1]}</span></span></div>`).join('')}<p class="tip">Para quinta e sexta, prefere brócolos e feijão-verde: aguentam melhor o congelador do que a courgette.</p><button class="pill pr w100" data-a="vok">${w.ok.includes('v') ? 'Marcar por fazer' : 'Está feito'}</button>`, 'Legumes assados');
  }
  const TABS = () => [['0', 'Semana'], ['1', 'Cozinhar'], ...(S().snk ? [['2', 'Lanches']] : []), ['3', 'Receitas']];
  function plano() {
    if (!S().snk && U.sub === 2) U.sub = 0;
    return `<div class="top"><div><p>${cat ? U.sub === 3 ? `${cat.rec.length} receitas` : U.sub === 2 ? 'Pequeno-almoço e lanches, só para ti' : '3 receitas, 20 marmitas' : 'As vossas marmitas'}</p><h1>Plano</h1></div></div>${cat ? `<div class="s4" style="margin-bottom:14px">${seg('sub', U.sub, TABS())}</div>${[semana, cozinhar, lanches, catalogo][U.sub]()}` : noCat()}`;
  }

  // ---------- Cozinhar passo a passo ----------
  const CK = 'marmitas-cozinha', keepC = () => { try { U.ck ? localStorage.setItem(CK, JSON.stringify(U.ck)) : localStorage.removeItem(CK); } catch { /* só perde o passo */ } };
  const resume = () => { try { const c = JSON.parse(localStorage.getItem(CK)); return c && R(c.id) && c.w === wkey() && Number.isInteger(c.i) && c.i >= 0 && c.i <= R(c.id).s.length ? c : null; } catch { return null; } };
  let wake, snd;
  function cookOpen(c) { U.ck = c; keepC(); shut(); $('#cook').classList.add('on'); $('#view').inert = $('#nav').inert = true; cook(); navigator.wakeLock?.request('screen').then(l => { if (U.ck) wake = l; else l.release(); }).catch(() => {}); }
  function cookClose(done) { U.ck = null; U.tm = null; if (done) keepC(); $('#cook').classList.remove('on'); $('#view').inert = $('#nav').inert = false; wake?.release().catch(() => {}); wake = null; draw(); }
  function cook() {
    const c = U.ck, r = R(c.id), n = r.s.length, end = c.i >= n, { w, i, f } = scale(r), x = r.s[c.i];
    let body;
    if (end && i < 0) body = `<p class="mut">${esc(r.n)}</p><h2>Está pronto</h2><p class="tx">${esc(r.gd || (r.c === 'r' ? 'Se sobrar, guarda no frigorífico até 3 dias.' : 'O que sobrar vai para o frigorífico, numa caixa fechada.'))}</p>`;
    else if (end) {
      const k = F.count(w, i), fr = F.cold(w, i) * 2, fz = k * 2 - fr, v = w.r[i];
      body = `<p class="mut">${esc(r.n)}</p><h2>Divide as marmitas</h2><p class="tx" style="margin-bottom:10px">Pesa a comida toda, sem o tacho.</p><label class="fld"><input id="pot" inputmode="numeric" maxlength="5" placeholder="Peso total" value="${w.pot[r.id] || ''}" aria-label="Peso total em gramas">g</label><div class="fx sb" style="margin-top:14px"><b>Quem leva mais?</b></div><input type="range" id="shr" min="30" max="70" step="1" value="${Math.round(v.me / (v.me + v.she) * 100)}" aria-label="Divisão entre os dois"><div class="fx sb mut"><span>Mais para ${who() === 'Outra pessoa' ? 'a outra pessoa' : who()}</span><span>Mais para ti</span></div><div id="pr">${potH(w, i)}</div><p class="tip"><b>${fr ? `${fr} no frigorífico` : ''}${fr && fz ? ' e ' : ''}${fz ? `${fz} no congelador` : ''}.</b> Escreve o dia em cada tampa e guarda em menos de 2 horas.</p>`;
    } else body = `<p class="mut">Passo ${c.i + 1} de ${n}</p>${x[0] ? `<h2>${esc(x[0])}</h2>` : ''}<p class="tx">${esc(x[1])}</p>${x[2].length ? `<div class="box">${x[2].map(([q, part]) => { const [nm, a] = amount(r, q, f * (part > 1 ? 1 : part)); return `<div class="li fx sb" style="font-size:17px"><span>${esc(nm)}</span><b>${a}${part > 1 ? ' ao todo' : ''}</b></div>`; }).join('')}</div>` : ''}${x[3] ? `<button class="pill sage w100 dk" style="margin-bottom:12px" data-a="ts" data-v="${x[3]}">Iniciar temporizador, ${x[3]} min</button>` : ''}${x[4] ? `<p class="tip">${esc(x[4])}</p>` : ''}${!c.i && f > 2 ? '<p class="tip">É muita comida. Usa o tacho maior ou faz em várias vezes.</p>' : ''}`;
    $('#cook').innerHTML = `<div class="ckh" style="${bg(r.id)}"><button class="pill solid" data-a="cx">Sair</button><span id="tmr"></span></div><div class="ckb"><div class="prog">${r.s.map((_, j) => `<i class="${j <= c.i ? 'd' : ''}"></i>`).join('')}</div>${body}</div><div class="ckf"><button class="pill sage dk" ${c.i ? '' : 'disabled style="opacity:.4"'} data-a="cn" data-v="-1">Anterior</button><button class="pill pr" data-a="${end ? 'cf' : 'cn'}" data-v="1">${end ? 'Concluir' : 'Seguinte'}</button></div>`;
    tick();
  }
  const potH = (w, i) => { const k = F.count(w, i), a = F.grams(w, i, 'me'), b = F.grams(w, i, 'she'), v = w.r[i], r = R(v.id); return `<div class="two" style="margin:10px 0 12px">${[['para ti', a], [`para ${who() === 'Outra pessoa' ? 'a outra pessoa' : who()}`, b]].map(([t, g]) => `<div class="box" style="padding:14px 16px;margin:0"><span class="mut">${k} ${t}</span><b style="display:block;font-size:26px">${g ? nf(g) + ' g' : '–'}</b></div>`).join('')}</div><p class="mut" style="margin-bottom:12px">Cada marmita tua: ${nf(r.k * v.me)} kcal e ${nf(r.p * v.me)} g de proteína.</p>`; };
  function beep() { try { for (const t of [0, 0.35, 0.7]) { const o = snd.createOscillator(), g = snd.createGain(); o.frequency.value = 880; g.gain.value = 0.2; o.connect(g).connect(snd.destination); o.start(snd.currentTime + t); o.stop(snd.currentTime + t + 0.2); } } catch { /* sem som */ } }
  function tick() {
    if (!U.tm) return; const q = Math.round((U.tm - Date.now()) / 1000), e = $('#tmr');
    if (q <= 0) { U.tm = null; if (e) e.innerHTML = ''; beep(); return toast('O tempo acabou', 6000); }
    if (e) e.innerHTML = `<button class="pill solid" style="font-variant-numeric:tabular-nums" data-a="tx" aria-label="Parar temporizador">${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}</button>`;
  }
  setInterval(tick, 500);

  // ---------- Compras ----------
  const shopOf = k => { const l = S().shops, a = S().at[k]; return l.includes(a) ? a : l[0]; };
  const eur = v => `${v.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`, haveIt = (w, x) => (w.have || []).includes(x.k);
  const dia = () => C.parse(DATA).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  const allL = w => [...F.shop(w, cat).l, ...F.shopSnacks(w, cat).l];
  // De onde vem o preço de um produto, e porquê
  function priceI(x) {
    const p = PRECO[x.id]; if (!p) return `<p class="mut">Não encontrei o preço deste produto à venda. Não entra no total.</p>`;
    const [, , c, sz, st, n, u, why] = p, [ln, base] = LOJA[st], pc = x.b ? F.packs(x) : 0;
    return `<p><b>${esc(n)}</b>, ${ln}</p><p class="mut">${sz === 'kg' ? `${eur(c)} por kg` : `${eur(c)}, ${sz}`}${sz !== 'kg' && (x.u === 'g' || x.u === 'ml') && !/100 g faz/.test(why) ? `. Sai a ${eur(x.e * 1000)} por ${x.u === 'g' ? 'kg' : 'litro'}` : ''}</p><p style="margin-top:6px">Precisam de ${F.qty(x.q, x.u)}${pc ? `: ${pc} ${pc === 1 ? 'embalagem' : 'embalagens'}` : ''}. <b>${eur(F.cost(x))}</b></p>${why ? `<p class="mut" style="margin-top:4px">${why}</p>` : ''}<a href="${base}${u}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:10px 0;color:var(--gd);font-weight:600">Ver no site do ${ln}</a>`;
  }
  const line = (x, w, multi, sh) => `<div class="meal fx ${w.got.includes(x.k) ? 'd' : ''}" style="min-height:48px;padding:4px 0"><button class="fx f1" style="min-height:44px" data-a="got" data-v="${esc(x.k)}" aria-pressed="${w.got.includes(x.k)}">${ck}<span class="f1 nm">${esc(x.n)}<span class="mut" style="display:block">${x.u ? F.qty(x.q, x.u) : `Para ${esc(x.r)}`}</span></span></button>${x.u && cat.pr ? `<button class="dn" style="font-variant-numeric:tabular-nums;white-space:nowrap" data-a="pre" data-v="${esc(x.k)}" aria-label="Preço de ${esc(x.n)}">${haveIt(w, x) ? 'Tenho' : x.np ? 'Sem preço' : eur(F.cost(x))}</button>` : ''}${multi ? `<button class="att" data-a="at" data-v="${esc(x.k)}">${sh}</button>` : ''}</div>`;
  function budget(w) {
    const l = F.shop(w, cat).l, t = F.sum(l, w.have), us = F.sum(l, w.have, F.used), lim = w.bud * 1.2;
    return `<div class="fx sb"><div><div class="big">${nf(t)}<small> €</small></div><p class="mut">a pagar na caixa</p></div><div style="text-align:right"><b style="font-size:20px">${w.bud} €</b><p class="mut">margem até ${nf(lim)} €</p></div></div><div class="bar" style="margin-top:14px"><i style="width:${Math.min(100, t / lim * 100)}%"></i></div><p class="mut" style="margin-top:9px">${t > lim ? `Passa ${nf(Math.max(1, t - lim))} €. Sobe o valor ou pede outra sugestão.` : t > w.bud ? 'Dentro da margem para variações de preço.' : 'Cabe no orçamento.'}${t - us > 1 ? ` Esta semana gastam ${nf(us)} € de comida. O resto das embalagens fica para depois.` : ''}</p>`;
  }
  const lBar = w => { const l = F.shopSnacks(w, cat).l, t = F.sum(l, w.have), us = F.sum(l, w.have, F.used), d = t - w.lb; return `<div class="fx sb"><span><b style="font-size:26px;letter-spacing:-.8px">${nf(t)} €</b><span class="mut" style="display:block">a pagar na caixa</span></span><span style="text-align:right"><b style="font-size:18px">${w.lb} €</b><span class="mut" style="display:block">só para ti</span></span></div><div class="bar" style="margin:10px 0 8px"><i style="width:${Math.min(100, t / w.lb * 100)}%"></i></div><p class="mut">${d > 0.5 ? `Passa ${nf(Math.max(1, Math.round(d)))} €. Marca o que já tens em casa, tira uma receita ou sobe o valor.` : 'Cabe neste orçamento.'}${t - us > 1 ? ` Esta semana gastas ${nf(us)} €. O resto fica para depois.` : ''}</p>`; };
  function compras() {
    const top = `<div class="top"><div><p>Para os dois</p><h1>Compras</h1></div></div>`; if (!cat) return top + noCat();
    const w = wk(); if (!w || !whole(w)) return top + weekSeg() + noPlan();
    const { l, x } = F.shop(w, cat), sh = S().shops, multi = sh.length > 1, secs = multi ? sh : [...new Set(['Talho e peixaria', 'Fruta e legumes', 'Laticínios e ovos', 'Mercearia', ...l.map(v => v.s)])], ls = F.shopSnacks(w, cat), nl = Object.keys(w.ls).length, got = l.filter(v => w.got.includes(v.k)).length;
    return `${top}${weekSeg()}<div class="sh">${D.SHOPS.map(n => `<button class="pill gl ${sh.includes(n) ? 'on' : ''}" data-a="shop" data-v="${n}" aria-pressed="${sh.includes(n)}">${n}</button>`).join('')}</div><div class="gl c"><div id="ba">${budget(w)}</div><input type="range" min="30" max="200" step="5" value="${w.bud}" id="bud" aria-label="Orçamento da semana"><p class="mut">Preços do Pingo Doce e do Continente, vistos a ${dia()}. Conta embalagens inteiras.${l.some(v => v.np) || x.length ? ' Alguns produtos não têm preço.' : ''}</p><button class="pill sage wide dk" data-a="prs">De onde vêm os preços</button></div>
<div class="fx sb" style="margin:0 4px 10px"><h2>Lista</h2><span class="mut">${got} de ${l.length}</span></div>${multi ? '<p class="mut" style="margin:0 4px 10px">Toca no nome da loja para mudar o produto de sítio.</p>' : ''}${secs.map(c => { const q = l.filter(v => (multi ? shopOf(v.k) : v.s) === c); return q.length ? `<div class="gl c" style="padding-block:9px"><div class="fx sb" style="padding:8px 0 2px"><b>${esc(c)}</b><span class="mut">${q.filter(v => w.got.includes(v.k)).length} de ${q.length}</span></div>${q.map(v => line(v, w, multi, c)).join('')}</div>` : ''; }).join('')}
<div class="gl c" style="padding-block:9px"><b style="display:block;padding:8px 0 2px">Vê se tens em casa</b>${x.map(v => line(v, w)).join('')}<p class="mut" style="padding:6px 0 8px">Azeite, sal, pimenta, paprika, alho em pó, orégãos e salsa.</p></div>${sendB}
${S().snk ? `<div class="gl c" style="margin-top:14px"><button class="fx sb w100" style="text-align:left;min-height:44px" data-a="lo" aria-expanded="${U.lo}"><span><b style="font-size:18px">Pequeno-almoço e lanches, só para ti</b><span class="mut" style="display:block">${U.lo ? 'Toca para esconder' : nl ? `${nl} ${nl === 1 ? 'receita' : 'receitas'}. Toca para ver` : 'Nada escolhido'}</span></span><span style="display:grid;transition:.25s;transform:rotate(${U.lo ? 90 : 0}deg)">${ic('r')}</span></button>${U.lo ? `${nl ? `<div id="lba" style="margin-top:12px">${lBar(w)}</div><input type="range" id="lbud" min="5" max="60" step="5" value="${w.lb}" aria-label="Orçamento dos lanches">${[...ls.l, ...ls.x].map(v => line(v, w)).join('')}` : ''}<button class="pill sage wide dk" data-a="lan">Escolher receitas</button>` : ''}</div>` : ''}`;
  }

  // ---------- Enviar por mensagem: nunca leva pesos, calorias nem os lanches ----------
  const dm = d => C.parse(d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' });
  const planT = w => `Marmitas de ${dm(wkey())} a ${dm(C.add(wkey(), 4))}\n\n` + [0, 1, 2, 3, 4].map(d => `${WD[d]}\nAlmoço: ${R(w.r[w.sl[d * 2]].id).n}\nJantar: ${R(w.r[w.sl[d * 2 + 1]].id).n}`).join('\n\n');
  function listT(w) {
    const { l, x } = F.shop(w, cat), multi = S().shops.length > 1, g = {}; for (const v of l) if (!w.got.includes(v.k) && !haveIt(w, v)) (g[multi ? shopOf(v.k) : v.s] ??= []).push(`- ${v.n}, ${F.qty(v.q, v.u)}`);
    const c = x.filter(v => !w.got.includes(v.k)).map(v => `- ${v.n}`); if (c.length) g['Ver se há em casa'] = [...new Set(c)];
    return 'Compras\n\n' + (Object.entries(g).map(([k, v]) => `${k}\n${v.join('\n')}`).join('\n\n') || 'Já está tudo comprado.');
  }
  const sendB = `<button class="pill sage wide dk" data-a="send" style="margin-bottom:12px">Enviar por mensagem</button>`;

  // ---------- Ações ----------
  // Mudar as quantidades desfaz o peso da comida já registado para essa receita
  const setRec = (w, i, v) => { const old = w.r[i].id; if (old !== v.id) { delete w.pot[old]; w.ok = w.ok.filter(x => x !== old); } w.r[i] = v; };
  const lsAdd = v => { const [id, d] = v.split(','), w = wk(); if (!w) return false; const n = (w.ls[id] || 0) + +d; if (n > 7) { toast('Máximo de 7 por semana'); return false; } if (n > 0) { if (!w.ls[id] && Object.keys(w.ls).length > 19) { toast('Já tens 20 receitas'); return false; } w.ls[id] = n; } else delete w.ls[id]; return true; };
  const swapL = i => { const w = wk(), l = cat.rec.filter(r => r.c === 'r' && !w.r.some(v => v.id === r.id)).map(r => ({ r, f: F.fit(r, Q()) })).sort((a, b) => b.f.ok - a.f.ok || !!b.r.m - !!a.r.m || a.f.s - b.f.s); return l.map(x => recRow(x, 'swok', `${i},${x.r.id}`)).join(''); };
  const mk = (id, old) => { const r = R(id), f = F.fit(r, Q()); return { id, me: f.m, she: r.w === 'dose' ? (old && R(old.id)?.w === 'dose' ? old.she : 1) : Math.max(1, Math.round(f.m * 0.75)) }; };
  const A = {
    comi: k => { const p = planned(U.day, k); if (p) log(k, { n: p.n, k: p.k, p: p.p, id: p.id }); },
    mdel: v => { const l = [...(day().meals || [])]; l.splice(+v, 1); put({ meals: l.length ? l : null }); draw(); },
    mv: v => slide(vis() + +v), rec: recipe, ice: () => { put({ ice: day().ice ? null : true }); draw(); },
    pick: k => { U.pk = k; U.pq = ''; box(pickH(), k === 'ex' ? 'Juntar extra' : CARD.find(c => c[0] === k)[1]); },
    msave: () => { const n = $('#mn').value.trim(), k = Math.round(C.num($('#mk').value)), p = Math.round(C.num($('#mp').value)); if (!n || !k) return; if (k > 6000 || p > 500) return toast('Confirma os números'); shut(); log(U.pk, { n, k, p }); toast('Refeição guardada'); },
    peat: id => { const r = R(id); U.pe = { r, n: F.fit(r, Q()).m }; box(peatH(), 'Quantidade'); },
    pn: v => { const n = U.pe.n + +v.split(',')[1]; U.pe.n = Math.max(F.stepOf(U.pe.r), Math.min(20, n)); re(peatH()); },
    pok: () => { const { r, n } = U.pe; shut(); log(U.pk, { n: r.n, k: Math.round(r.k * n), p: Math.round(r.p * n), id: r.id }); toast('Refeição guardada'); },
    sub: v => { U.sub = +v; draw(); $('#view').scrollTop = 0; }, pw: v => { U.pw = v; U.pd = null; U.seen = []; draw(); }, pd: v => { U.pd = +v; draw(); }, idea: () => { U.idea++; draw(); },
    sug: () => {
      const w = wk(); if (w && w.ok.length && U.sure !== wkey()) { U.sure = wkey(); return toast('Já cozinhaste parte deste plano. Toca outra vez para mudar.', 4000); } U.sure = null;
      const last = S().weeks[C.add(wkey(), -7)], ref = w || Object.entries(S().weeks).sort().at(-1)?.[1], she = ref?.r.find(v => R(v.id)?.w === 'dose')?.she;
      if (w) U.seen.push(...w.r.map(v => v.id));
      const r = F.suggest(cat, Q(), { she: she ? Math.max(0.25, Math.round(she * 4) / 4) : 1, bud: ref?.bud, v: ref?.v, avoid: last ? last.r.map(v => v.id) : [], seen: U.seen });
      if (!r) return toast('Não encontrei 3 receitas. Escolhe em Receitas.', 3500);
      const n = F.newWeek(r, ref); if (w) { n.ls = w.ls; n.got = w.got.filter(k => k[0] === 'L'); n.ok = w.ok.filter(k => w.ls[k]); }
      S().weeks[wkey()] = n; save(); toast(w ? 'Plano mudado' : 'Plano pronto');
    },
    swap: i => { open(`<p class="mut" style="margin-bottom:6px">As aconselhadas para as tuas metas vêm primeiro.</p>${swapL(+i)}`, 'Trocar receita'); },
    swok: v => { const [i, id] = v.split(','), w = wk(); setRec(w, +i, mk(id, w.r[+i])); shut(); save(); toast('Receita trocada'); },
    into: id => open(`<p class="mut" style="margin-bottom:6px">Qual queres tirar?</p>${wk().r.map((v, i) => recRow({ r: R(v.id), f: { m: v.me, k: R(v.id).k * v.me, p: R(v.id).p * v.me } }, 'swok', `${i},${id}`)).join('')}`, 'Pôr no plano'),
    slot: j => { const w = wk(); U.sj = +j; open(`${w.r.map((v, i) => `<button class="lrw fx w100" style="text-align:left" data-a="slok" data-v="${i}"><span class="th sm" style="${bg(v.id)}"></span><span class="f1"><b>${esc(R(v.id).n)}</b><span class="mut" style="display:block">${kcal(v)}</span></span>${w.sl[+j] === i ? ic('ok') : ''}</button>`).join('')}<p class="mut" style="margin-top:10px">As quantidades e as compras acertam-se sozinhas.</p>`, `${WD[+j >> 1]}, ${+j % 2 ? 'jantar' : 'almoço'}`); },
    slok: i => { const w = wk(), o = w.sl[U.sj]; if (o !== +i) { for (const x of [o, +i]) delete w.pot[w.r[x].id]; w.sl[U.sj] = +i; } shut(); save(); },
    div: i => { U.di = +i; box(divH(), 'Dividir a comida'); },
    dv: v => { const [k, d] = v.split(','), w = wk(), x = w.r[U.di], st = Math.abs(+d), n = Math.round((x[k] + +d) / st) * st; const tot = x.me + x.she, y = k === 'me' ? 'she' : 'me';
      if (w.pot[x.id]) { const a = Math.max(st, Math.min(tot - 0.25, n)); if (tot - a < 0.25) return; x[k] = a; x[y] = Math.round((tot - a) * 100) / 100; } // já cozinhada: o total não muda
      else x[k] = Math.max(st, Math.min(8, n));
      re(divH()); save(); },
    vege: () => box(vegH(), 'Mais legumes'), vg: v => { const [k, d] = v.split(','), w = wk(); w.v[k] = Math.max(0, Math.min(300, w.v[k] + +d)); re(vegH()); save(); },
    vs: v => { const w = wk(); if (w.v.s.includes(v)) { if (w.v.s.length > 1) w.v.s = w.v.s.filter(x => x !== v); } else w.v.s.push(v); re(vegH()); save(); },
    vgr: vegR, vok: () => { const w = wk(); w.ok = w.ok.includes('v') ? w.ok.filter(x => x !== 'v') : [...w.ok, 'v']; shut(); save(); },
    ls: v => { if (lsAdd(v)) save(); }, lsr: v => { if (lsAdd(v)) { save(); const y = $('#sheet').scrollTop; recipe(v.split(',')[0]); $('#sheet').scrollTop = y; } }, lf: v => { U.lf = v; draw(); },
    lan: () => { U.sub = 2; X.go(1); }, dp: () => { U.dp++; draw(); }, cc: v => { U.cc = v; U.cq = ''; draw(); },
    cs: id => cookOpen({ id, i: 0, w: wkey() }), cres: () => { const c = resume(); if (c) cookOpen(c); }, cx: () => cookClose(false),
    cn: v => { U.ck.i = Math.max(0, U.ck.i + +v); keepC(); cook(); },
    cf: () => { const r = R(U.ck.id), { w, i } = scale(r); if (w && (i >= 0 || w.ls[r.id]) && !w.ok.includes(r.id)) w.ok.push(r.id); cookClose(true); persist(); toast('Está feito'); },
    ts: v => { try { snd ??= new (window.AudioContext || window.webkitAudioContext)(); snd.resume(); } catch { /* sem som */ } U.tm = Date.now() + v * 6e4; tick(); toast('Deixa a app aberta para ouvires o aviso', 3000); }, tx: () => { U.tm = null; $('#tmr').innerHTML = ''; },
    pre: k => { const w = wk(), x = allL(w).find(v => v.k === k); if (x) open(`${priceI(x)}<button class="pill ${haveIt(w, x) ? 'sage dk' : 'pr'} wide" data-a="hav" data-v="${esc(k)}">${haveIt(w, x) ? 'Afinal não tenho' : 'Já tenho em casa'}</button>`, x.n); },
    hav: k => { const w = wk(); w.have = haveIt(w, { k }) ? w.have.filter(v => v !== k) : [...(w.have || []), k]; shut(); save(); },
    prs: () => { const w = wk(), a = allL(w).filter((x, i, l) => l.findIndex(v => v.id === x.id) === i); open(`<p>Vi cada preço nos sites do Pingo Doce e do Continente a ${dia()}. São preços normais da marca da loja, sempre que há.</p><p class="mut" style="margin:8px 0 12px">Os preços mudam e podem ser diferentes na tua loja. Na Mercadona e no Lidl não os consegui ver. O peso de cada peça de fruta ou legume é o que a loja indica.</p>${a.map(x => `<div class="lrw"><b style="display:block;font-size:18px">${esc(x.n)}</b>${priceI(x)}</div>`).join('')}`, 'De onde vêm os preços'); },
    got: k => { const w = wk(); w.got = w.got.includes(k) ? w.got.filter(x => x !== k) : [...w.got, k]; save(); },
    shop: n => { const s = S(); if (s.shops.includes(n)) { if (s.shops.length > 1) s.shops = s.shops.filter(x => x !== n); } else s.shops.push(n); save(); },
    at: k => { const l = S().shops; S().at[k] = l[(l.indexOf(shopOf(k)) + 1) % l.length]; save(); }, lo: () => { U.lo = !U.lo; draw(); },
    unl: unlock,
    send: () => open(`<p>Não leva pesos, calorias nem os teus lanches.</p><button class="pill pr wide" data-a="sgo" data-v="pl">Plano e compras</button><button class="pill sage dk wide" data-a="sgo" data-v="l">Só as compras</button>`, 'Enviar por mensagem'),
    sgo: async v => {
      const w = wk(), text = (v === 'pl' ? planT(w) + '\n\n' : '') + listT(w);
      try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('Copiado. Cola na mensagem.', 3000); } shut(); } catch (e) { if (e.name !== 'AbortError') toast('Não consegui enviar. Tenta outra vez.', 3500); }
    },
    snk: () => { S().snk = !S().snk; save(); },
  };
  let nt;
  function input(t) {
    if (t.id === 'cq') { U.cq = t.value; $('#ctl').innerHTML = catL(); }
    else if (t.id === 'pq') { U.pq = t.value; $('#pql').innerHTML = pickL(); }
    else if (['mn', 'mk', 'mp'].includes(t.id)) { if (t.id !== 'mn') t.value = t.value.replace(/[^0-9.,]/g, ''); $('#mgo').disabled = !$('#mn').value.trim() || !C.num($('#mk').value); }
    else if (t.id === 'bud') { wk().bud = +t.value; $('#ba').innerHTML = budget(wk()); }
    else if (t.id === 'lbud') { wk().lb = +t.value; $('#lba').innerHTML = lBar(wk()); }
    else if (t.id === 'oth') { S().other = t.value.trim().slice(0, 20); clearTimeout(nt); nt = setTimeout(save, 400); }
    else if (t.id === 'pot' || t.id === 'shr') {
      const { w, i } = scale(R(U.ck.id)), v = w.r[i];
      if (t.id === 'pot') { t.value = t.value.replace(/\D/g, ''); const g = +t.value; if (g >= 200 && g <= 20000) w.pot[v.id] = g; else delete w.pot[v.id]; }
      else { const s = v.me + v.she; v.me = Math.round(s * t.value) / 100; v.she = Math.round((s - v.me) * 100) / 100; }
      $('#pr').innerHTML = potH(w, i); clearTimeout(nt); nt = setTimeout(persist, 300);
    } else return false;
    return true;
  }
  const change = t => { if (t.id === 'bud' || t.id === 'lbud') { persist(); return true; } return false; };
  const settings = () => `<div class="gl c" style="padding-block:8px"><button class="li fx sb" style="min-height:56px;text-align:left" data-a="snk" aria-pressed="${S().snk}"><span class="f1"><b>Pequeno-almoço e lanches</b><span class="mut" style="display:block">${S().snk ? 'Ligado, só neste telemóvel' : 'Desligado'}</span></span><span class="sw ${S().snk ? 'on' : ''}"></span></button><div class="li"><b>Receitas</b><span class="mut" style="display:block">${cat ? `${cat.rec.length} guardadas neste telemóvel` : 'Ainda não estão neste telemóvel'}</span>${cat ? '' : codeB()}</div></div>`;
  return { load, ring, hojeMeals, carousel, eaten, plano, compras, settings, A, input, change };
}
