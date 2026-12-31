// Marmitas: widget para a app Scriptable. O nome deste guião tem de ser Marmitas.
const APP = '__APP__';
const MODO = ''; // o guião "Marmitas Treino" é uma cópia deste com 'treino' aqui
const fm = FileManager.local(), file = fm.joinPath(fm.documentsDirectory(), 'marmitas-widget.json');
const Q = args.queryParameters || {}, inApp = !config.runsInWidget;
const read = () => { try { return fm.fileExists(file) ? JSON.parse(fm.readString(file)) : null; } catch (e) { return null; } };
// q: treinos escolhidos aqui e que a Marmitas ainda não confirmou
let box = read() || { q: [] }, data = null;
const keep = () => fm.writeString(file, JSON.stringify(box));
if (Q.d) try { const x = JSON.parse(Q.d); if (x.v === 1) { box = { x, q: box.q.filter(y => !(x.k || []).includes(y.i)), at: box.at }; keep(); } } catch (e) { console.error(e); }
data = box.x || null;

// Cores da Marmitas: três do fundo, texto, linha, botões e se é escura
const P = { verde: ['#a9ecc9', '#d9f5e4', '#bfeef6', '#0c3b28', '#0b7a4b', '#0b7a4b'], poente: ['#ffc596', '#ffe3cf', '#dcc3fa', '#2a1426', '#c04a1c', '#b2411a'], lavanda: ['#cdbdfb', '#ebe5fc', '#c3dbfc', '#1d1636', '#6246c4', '#6246c4'], rosa: ['#ffc2d3', '#fde6ec', '#fbd0e8', '#30131f', '#b92f62', '#b92f62'], titanio: ['#d9cfc1', '#ebe7e0', '#d5dce2', '#22201d', '#665c4f', '#665c4f'], preto: ['#3a3e4a', '#17181c', '#2a2433', '#f5f5f7', '#d5dceb', '#5c6675', 1], bordeaux: ['#7a1832', '#3a0b18', '#5e1f1d', '#fdf2f3', '#ff8fa6', '#b02e4e', 1], noite: ['#1c4a94', '#0c1833', '#33206a', '#f1f6ff', '#8fbcff', '#2f66c8', 1] };
const Z = P[data && data.c] || P.verde, [, , , INK, G, FILL, DARK] = Z;
const col = (h, a) => new Color(h, a === undefined ? 1 : a), ink = a => col(INK, a), soft = () => col('#ffffff', DARK ? 0.14 : 0.6);
const day = k => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); };
const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12), dow = (today.getDay() + 6) % 7;
const gap = (a, b) => Math.round((b - a) / 864e5);
const pad = v => String(v).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

// ---------- Avisos ----------
// O iPhone aceita 64 avisos à espera. Aqui são menos de 60, para os próximos 30 dias, e renovam-se sozinhos.
async function notices() {
  if (!data || !data.n || (!inApp && box.at && Date.now() - box.at < 3 * 864e5)) return;
  const old = (await Notification.allPending()).map(n => n.identifier).filter(i => i && i.indexOf('marmitas-') === 0);
  if (old.length) await Notification.removePending(old);
  const T = { p: ['⚖️ Dia de pesagem', 'De manhã, antes de comer.'], r: ['🍱 Como correu o dia?', 'Regista as refeições, a água e o treino.'], d: ['❄️ Tirar do congelador', 'Passa as marmitas de amanhã para o frigorífico.'], c: ['💾 Cópia dos dados', 'Guarda uma cópia dos teus dados. Está no Perfil.'] };
  for (let i = 0; i < 30; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i, 12), w = (d.getDay() + 6) % 7;
    const on = { p: gap(day(data.s), d) % 2 === 0, r: true, d: w === 2 || w === 3, c: d.getDate() === 1 };
    for (const k in on) {
      if (!on[k] || !data.n[k]) continue;
      const h = data.n[k].split(':').map(Number), at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h[0], h[1]);
      if (at <= now) continue;
      const n = new Notification(); n.identifier = 'marmitas-' + k + '-' + key(d); n.title = T[k][0]; n.body = T[k][1]; n.sound = 'default'; n.openURL = 'webapp://' + APP; n.setTriggerDate(at);
      await n.schedule();
    }
  }
  box.at = Date.now(); keep();
}

// ---------- Treinos ----------
const S = ['Ginásio', 'Hyrox', 'Corrida', 'Caminhada'], IC = ['dumbbell.fill', 'flame.fill', 'figure.run', 'figure.walk', 'bed.double.fill'], LB = [...S, 'Descanso'], M = [30, 45, 60, 90], K = key(today);
const mine = () => box.q.filter(x => x.d === K), saved = () => data && data.h && data.h[0] === K ? data.h[1] : []; // os que já estão na Marmitas
const isOn = i => i === 4 ? !doneN() && (mine().some(x => !x.s) || saved().includes('')) : mine().some(x => x.s === S[i]) || saved().includes(S[i]);
const doneN = () => new Set([...mine().map(x => x.s), ...saved()].filter(Boolean)).size;
const noTime = () => mine().filter(x => x.s && !x.m).pop();
function tick(i) {
  const s = i === 4 ? '' : S[i], had = mine().some(x => x.s === s);
  if (!had && isOn(i)) return; // já está na Marmitas: muda-se lá
  box.q = box.q.filter(x => x.d !== K || (x.s !== s && x.s !== '' && s !== ''));
  if (!had) box.q.push({ i: Date.now(), d: K, s, m: 0 });
  keep();
}
function setMin(m) { const x = noTime(); if (x) { x.m = m; keep(); } }
// Toque no próprio widget
if (args.widgetAction && args.widgetAction.id) { const [a, v] = String(args.widgetAction.id).split(':'); if (a === 't' && LB[+v]) tick(+v); if (a === 'm' && M.includes(+v)) setMin(+v); }
// Menu, para o widget pequeno e para quando se abre o guião
async function train() {
  const a = new Alert(); a.title = 'O que treinaste hoje?'; LB.forEach((x, i) => a.addAction((isOn(i) ? '✓ ' : '') + x)); a.addCancelAction('Cancelar');
  const i = await a.presentSheet(); if (i < 0) return; tick(i);
  if (i === 4 || !noTime() || noTime().s !== S[i]) return;
  const b = new Alert(); b.title = S[i]; b.message = 'Quanto tempo?'; M.forEach(x => b.addAction(x + ' min')); b.addAction('Outro'); b.addCancelAction('Agora não');
  const j = await b.presentSheet(); if (j < 0) return; let m = M[j];
  if (j === M.length) { const f = new Alert(); f.title = 'Quantos minutos?'; f.addTextField('Ex.: 75', '').setNumberPadKeyboard(); f.addAction('Guardar'); f.addCancelAction('Cancelar'); if (await f.presentAlert() < 0) return; m = parseInt(f.textFieldValue(0), 10); if (!(m > 0 && m <= 600)) return; }
  setMin(m);
}
// O guião do treino cria-se sozinho, para aparecer na lista dos widgets
function second() {
  if (MODO || !module.filename) return;
  const l = FileManager.local(), d = l.isFileStoredIniCloud(module.filename) ? FileManager.iCloud() : l, me = d.readString(module.filename), to = module.filename.slice(0, module.filename.lastIndexOf('/') + 1) + 'Marmitas Treino.js';
  const tx = '// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: green; icon-glyph: dumbbell;\n' + me.replace(/^\/\/ (Variables used|These must|icon-color).*\n/gm, '').replace("const MODO = '';", "const MODO = 'treino';");
  if (!d.fileExists(to) || d.readString(to) !== tx) d.writeString(to, tx);
}

// ---------- Desenho ----------

function line(c, pts, color, w) {
  const p = new Path(); pts.forEach((q, i) => i ? p.addLine(new Point(q[0], q[1])) : p.move(new Point(q[0], q[1])));
  c.addPath(p); c.setStrokeColor(color); c.setLineWidth(w); c.strokePath();
  for (const q of [pts[0], pts[pts.length - 1]]) { c.setFillColor(color); c.fillEllipse(new Rect(q[0] - w / 2, q[1] - w / 2, w, w)); }
}
function ring(c, x, y, r, w, f) {
  c.setStrokeColor(col(G, 0.16)); c.setLineWidth(w); c.strokeEllipse(new Rect(x - r, y - r, 2 * r, 2 * r));
  if (f <= 0) return;
  const n = Math.max(2, Math.ceil(90 * f)), pts = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + 2 * Math.PI * f * i / n; pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
  line(c, pts, col(G), w);
}
function chart(c, x, y, w, h, l) {
  const span = Math.max(1, l[l.length - 1][0]), pts = l.map(q => [x + q[0] / span * w, y + (1 - q[1]) * h]), a = new Path();
  a.move(new Point(pts[0][0], y + h + 8)); pts.forEach(q => a.addLine(new Point(q[0], q[1]))); a.addLine(new Point(pts[pts.length - 1][0], y + h + 8)); a.closeSubpath();
  c.addPath(a); c.setFillColor(col(G, 0.16)); c.fillPath();
  line(c, pts, col(G), 4);
  const e = pts[pts.length - 1]; c.setFillColor(col(G)); c.fillEllipse(new Rect(e[0] - 7, e[1] - 7, 14, 14)); c.setFillColor(Color.white()); c.fillEllipse(new Rect(e[0] - 3.5, e[1] - 3.5, 7, 7));
}
// Um círculo por dia: cheio com visto se houve treino, meio cheio se foi descanso
function week(c, x, y, w, d, t, letters) {
  for (let i = 0; i < 7; i++) {
    const cx = x + d / 2 + i * (w - d) / 6, r = new Rect(cx - d / 2, y, d, d), v = t[i];
    c.setFillColor(v === 2 ? col(FILL) : v === 1 ? col(G, 0.34) : soft()); c.fillEllipse(r);
    if (i === dow && v !== 2) { c.setStrokeColor(col(G)); c.setLineWidth(2); c.strokeEllipse(new Rect(cx - d / 2 + 1, y + 1, d - 2, d - 2)); }
    if (v === 2) line(c, [[cx - d * 0.2, y + d * 0.52], [cx - d * 0.05, y + d * 0.67], [cx + d * 0.22, y + d * 0.35]], Color.white(), Math.max(1.5, d * 0.1));
    if (letters) { c.setFont(Font.semiboldSystemFont(10)); c.setTextColor(ink(i === dow ? 1 : 0.7)); c.setTextAlignedCenter(); c.drawTextInRect('STQQSSD'[i], new Rect(cx - 12, y + d + 3, 24, 14)); }
  }
}
const draw = (w, h, f) => { const c = new DrawContext(); c.size = new Size(w, h); c.opaque = false; c.respectScreenScale = true; f(c); return c.getImage(); };
const put = (s, im, w, h) => { const i = s.addImage(im); i.imageSize = new Size(w, h); return i; };
const say = (s, t, n, a, bold) => { const x = s.addText(t); x.font = bold ? Font.boldSystemFont(n) : Font.semiboldSystemFont(n); x.textColor = ink(a); x.lineLimit = 1; x.minimumScaleFactor = 0.7; return x; };
const lines = (s, t, n, a) => { const x = say(s, t, n, a); x.lineLimit = 3; return x; };
const rowIn = (s, gapW) => { const r = s.addStack(); r.centerAlignContent(); if (gapW) r.spacing = gapW; return r; };
const colIn = s => { const r = s.addStack(); r.layoutVertically(); return r; };
const act = (s, name, id) => { if (typeof s.setAction === 'function') s.setAction(name, { id }); else s.url = RUN + '&treino=1'; };
const RUN = 'scriptable:///run?scriptName=Marmitas';
function icon(s, name, n, color) { let im = null; try { im = SFSymbol.named(name).image; } catch (e) { /* símbolo que este iPhone não tem */ } if (!im) return say(s, '•', n, 1, true); const i = put(s, im, n, n); i.tintColor = color; return i; }
// Bola que se toca: visto se está feito, desenho do treino se não
function ball(s, i, d) {
  const on = isOn(i), b = s.addStack(); b.size = new Size(d, d); b.cornerRadius = d / 2; b.backgroundColor = on ? col(FILL) : soft(); b.centerAlignContent();
  icon(b, on ? 'checkmark' : IC[i], d * 0.45, on ? Color.white() : ink(0.85));
}
const weekImg = (s, t, w) => put(s, draw(w, 38, c => week(c, 0, 1, w, 23, t, true)), w, 38);
const ringImg = (s, n, d) => put(s, draw(d, d, c => { ring(c, d / 2, d / 2, d / 2 - 5, 8, n / 90); c.setFont(Font.boldSystemFont(d * 0.3)); c.setTextColor(ink()); c.setTextAlignedCenter(); c.drawTextInRect(String(n), new Rect(0, d * 0.31, d, d * 0.4)); }), d, d);
function weight(s, w, h) {
  if (data.w.length > 1) return put(s, draw(w, h, c => chart(c, 8, 10, w - 18, h - 24, data.w)), w, h);
  const b = s.addStack(); b.size = new Size(w, h); b.cornerRadius = 12; b.backgroundColor = soft(); b.setPadding(4, 10, 4, 10); b.centerAlignContent(); lines(b, data.w.length ? 'Regista mais um peso para veres a linha' : 'Regista o teu peso para veres a linha', 12, 0.8);
}
function mins(s) { // escolher o tempo, sem abrir nada
  const r = rowIn(s, 6); say(r, 'Tempo?', 12, 1, true);
  for (const m of M) { const b = r.addStack(); b.size = new Size(48, 30); b.cornerRadius = 15; b.backgroundColor = col(FILL); b.centerAlignContent(); const x = b.addText(m + ' min'); x.font = Font.semiboldSystemFont(11); x.textColor = Color.white(); act(b, m + ' minutos', 'm:' + m); }
}
function build(size) {
  const w = new ListWidget(), g = new LinearGradient(), small = size === 'small', large = /large/i.test(size), gym = MODO || /treino/i.test(args.widgetParameter || '');
  g.colors = Z.slice(0, 3).map(x => col(x)); g.locations = [0, 0.5, 1]; g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); w.backgroundGradient = g; w.setPadding(14, 16, 14, 16);
  w.refreshAfterDate = new Date(Date.now() + 15 * 6e4); w.url = gym && small ? RUN + '&treino=1' : 'webapp://' + APP;
  if (!data) { say(w, 'Marmitas', 15, 1, true); w.addSpacer(4); lines(w, 'Abre a Marmitas, vai a Perfil, Widgets, e toca em Atualizar widget.', 13, 0.85); return w; }
  const same = gap(day(data.m), today) === dow, t = same ? data.t.slice() : [0, 0, 0, 0, 0, 0, 0], n = Math.min(90, Math.max(1, gap(day(data.s), today) + 1)), W = Math.min(330, Math.round(Device.screenSize().width * 0.845) - 32);
  for (const q of box.q) { const i = dow - gap(day(q.d), today); if (i >= 0 && i <= dow) t[i] = Math.max(t[i], q.s ? 2 : 1); }
  const N = t.filter(x => x === 2).length, sem = N === 1 ? '1 treino esta semana' : N + ' treinos esta semana', top = rowIn(w), dots = () => put(w, draw(126, 16, c => week(c, 0, 1, 126, 14, t, false)), 126, 16);
  say(top, gym ? 'Treino de hoje' : small ? 'Progresso' : 'O meu progresso', 15, 1, true); top.addSpacer();
  if (gym) {
    const d = doneN(), done = d ? d === 1 ? 'Treino feito' : d + ' treinos feitos' : isOn(4) ? 'Dia de descanso' : '';
    if (small) { w.addSpacer(); const r = rowIn(w); r.addSpacer(); const b = r.addStack(); b.size = new Size(54, 54); b.cornerRadius = 27; b.backgroundColor = col(FILL); b.centerAlignContent(); icon(b, d ? 'checkmark' : isOn(4) ? IC[4] : IC[0], 25, Color.white()); r.addSpacer(); w.addSpacer(5); const q = rowIn(w); q.addSpacer(); say(q, done || 'Toca para marcar', 12, 0.85); q.addSpacer(); w.addSpacer(); dots(); return w; }
    if (mine().length) { const p = rowIn(top); p.setPadding(4, 10, 4, 10); p.cornerRadius = 12; p.backgroundColor = soft(); say(p, 'Passar para a Marmitas', 11, 1); p.url = RUN + '&envia=1'; } else say(top, done || 'Toca no que fizeste', 12, 0.7);
    w.addSpacer();
    if (large) LB.forEach((x, i) => {
      const r = rowIn(w, 12), q = mine().find(y => y.s === S[i]); ball(r, i, 36); say(r, x, 16, 1); r.addSpacer(); say(r, isOn(i) ? q && q.m ? q.m + ' min' : 'Feito' : 'Marcar', 13, isOn(i) ? 1 : 0.55); act(r, x, 't:' + i); w.addSpacer(6);
    }); else { const r = rowIn(w); LB.forEach((x, i) => { const b = colIn(r), h = rowIn(b); b.size = new Size(Math.floor(W / 5), 0); h.addSpacer(); ball(h, i, 40); h.addSpacer(); b.addSpacer(3); const l = rowIn(b); l.addSpacer(); say(l, x, 10, 0.85); l.addSpacer(); act(b, x, 't:' + i); }); }
    w.addSpacer(); if (noTime()) mins(w); else { if (large) { say(w, sem, 12, 0.75); w.addSpacer(4); } weekImg(w, t, W); }
    return w;
  }
  if (small) { w.addSpacer(); const r = rowIn(w, 10); ringImg(r, n, 58); const b = colIn(r); say(b, 'Dia ' + n, 14, 1, true); say(b, 'de 90', 12, 0.7); w.addSpacer(); say(w, sem, 11, 0.75); w.addSpacer(4); dots(); return w; }
  say(top, 'Dia ' + n + ' de 90', 12, 0.75); w.addSpacer();
  if (large) {
    say(w, 'Peso, últimas pesagens', 12, 0.75); w.addSpacer(4); weight(w, W, 96); w.addSpacer();
    const r = rowIn(w, 14); ringImg(r, n, 64); const b = colIn(r); say(b, n < 90 ? 'Faltam ' + (90 - n) + ' dias' : 'Chegaste ao fim', 17, 1, true); say(b, 'Objetivo de 90 dias', 12, 0.75); w.addSpacer(); say(w, sem, 12, 0.75); w.addSpacer(4); weekImg(w, t, W); return w;
  }
  const r = rowIn(w); weight(r, W - 66, 50); r.addSpacer(); ringImg(r, n, 52); w.addSpacer(); weekImg(w, t, W);
  return w;
}
const menu = inApp && data && (Q.treino || (MODO && !Q.d && !Q.envia));
if (inApp) try { second(); } catch (e) { console.error(e); }
if (menu) await train();
try { await notices(); } catch (e) { console.error(e); }
const widget = build(config.widgetFamily || 'medium');
Script.setWidget(widget);
if (inApp && (Q.d || Q.envia) && box.q.length) { // entrega à Marmitas os treinos escolhidos no widget
  const t = JSON.stringify(box.q); Pasteboard.copyString(t); Safari.open('webapp://' + APP + '?reg=' + encodeURIComponent(t));
} else if (menu) { try { App.close(); } catch (e) { await widget.presentMedium(); } }
else if (inApp) await widget.presentMedium();
Script.complete();
