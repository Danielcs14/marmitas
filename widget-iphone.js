// Marmitas: widget para a app Scriptable. O nome deste guião tem de ser Marmitas.
const APP = '__APP__';
const fm = FileManager.local(), file = fm.joinPath(fm.documentsDirectory(), 'marmitas-widget.json');
const Q = args.queryParameters || {}, inApp = !config.runsInWidget;
const read = () => { try { return fm.fileExists(file) ? JSON.parse(fm.readString(file)) : null; } catch (e) { return null; } };
// q: treinos escolhidos aqui e que a Marmitas ainda não confirmou
let box = read() || { q: [] }, data = null;
const keep = () => fm.writeString(file, JSON.stringify(box));
if (Q.d) try { const x = JSON.parse(Q.d); if (x.v === 1) { box = { x, q: box.q.filter(y => !(x.k || []).includes(y.i)), at: box.at }; keep(); } } catch (e) { console.error(e); }
data = box.x || null;

const col = (h, a) => new Color(h, a === undefined ? 1 : a), G = '#0b7a4b';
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

// ---------- Registar o treino ----------
async function train() {
  const S = ['Ginásio', 'Hyrox', 'Corrida', 'Caminhada', 'Bicicleta'], a = new Alert(), k = key(today), mine = box.q.filter(x => x.d === k);
  a.title = 'O que treinaste hoje?'; S.forEach(x => a.addAction(x)); a.addAction('Descansei'); if (mine.length) a.addDestructiveAction('Tirar o que pus hoje'); a.addCancelAction('Cancelar');
  const i = await a.presentSheet(); if (i < 0) return;
  if (i === S.length + 1) box.q = box.q.filter(x => x.d !== k);
  else if (i === S.length) box.q = [...box.q.filter(x => x.d !== k), { i: Date.now(), d: k, s: '', m: 0 }];
  else {
    const M = [30, 45, 60, 90], b = new Alert(); b.title = S[i]; b.message = 'Quanto tempo?'; M.forEach(x => b.addAction(x + ' min')); b.addAction('Outro'); b.addCancelAction('Cancelar');
    const j = await b.presentSheet(); if (j < 0) return; let m = M[j];
    if (j === M.length) { const c = new Alert(); c.title = 'Quantos minutos?'; c.addTextField('Ex.: 75', '').setNumberPadKeyboard(); c.addAction('Guardar'); c.addCancelAction('Cancelar'); if (await c.presentAlert() < 0) return; m = parseInt(c.textFieldValue(0), 10); if (!(m > 0 && m <= 600)) return; }
    box.q = [...box.q.filter(x => x.d !== k || (x.s && x.s !== S[i])), { i: Date.now(), d: k, s: S[i], m }];
  }
  keep();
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
  if (l.length < 2) { line(c, [[x, y + h / 2], [x + w, y + h / 2]], col(G, 0.2), 4); return; }
  const span = Math.max(1, l[l.length - 1][0]), pts = l.map(q => [x + q[0] / span * w, y + (1 - q[1]) * h]), a = new Path();
  a.move(new Point(pts[0][0], y + h + 8)); pts.forEach(q => a.addLine(new Point(q[0], q[1]))); a.addLine(new Point(pts[pts.length - 1][0], y + h + 8)); a.closeSubpath();
  c.addPath(a); c.setFillColor(col('#12a566', 0.16)); c.fillPath();
  line(c, pts, col(G), 4);
  const e = pts[pts.length - 1]; c.setFillColor(col(G)); c.fillEllipse(new Rect(e[0] - 7, e[1] - 7, 14, 14)); c.setFillColor(Color.white()); c.fillEllipse(new Rect(e[0] - 3.5, e[1] - 3.5, 7, 7));
}
// Um círculo por dia: cheio com visto se houve treino, meio cheio se foi descanso
function week(c, x, y, w, d, t, letters) {
  for (let i = 0; i < 7; i++) {
    const cx = x + d / 2 + i * (w - d) / 6, r = new Rect(cx - d / 2, y, d, d), v = t[i];
    c.setFillColor(v === 2 ? col(G) : v === 1 ? col('#12a566', 0.34) : col('#ffffff', 0.6)); c.fillEllipse(r);
    if (i === dow && v !== 2) { c.setStrokeColor(col(G)); c.setLineWidth(2); c.strokeEllipse(new Rect(cx - d / 2 + 1, y + 1, d - 2, d - 2)); }
    if (v === 2) line(c, [[cx - d * 0.2, y + d * 0.52], [cx - d * 0.05, y + d * 0.67], [cx + d * 0.22, y + d * 0.35]], Color.white(), Math.max(1.5, d * 0.1));
    if (letters) { c.setFont(Font.semiboldSystemFont(10)); c.setTextColor(col('#0c3b28', i === dow ? 1 : 0.55)); c.setTextAlignedCenter(); c.drawTextInRect('STQQSSD'[i], new Rect(cx - 12, y + d + 3, 24, 14)); }
  }
}
// Sem treino hoje mostra um haltere; com treino, um visto; em descanso, um círculo claro
function button(c, x, y, r, v) {
  c.setFillColor(v === 1 ? col('#12a566', 0.34) : col(G)); c.fillEllipse(new Rect(x - r, y - r, 2 * r, 2 * r)); const W = Color.white();
  if (v) return line(c, [[x - r * 0.4, y + r * 0.04], [x - r * 0.1, y + r * 0.34], [x + r * 0.44, y - r * 0.3]], W, r * 0.17);
  line(c, [[x - r * 0.3, y], [x + r * 0.3, y]], W, r * 0.13);
  for (const s of [-1, 1]) { line(c, [[x + s * r * 0.32, y - r * 0.32], [x + s * r * 0.32, y + r * 0.32]], W, r * 0.15); line(c, [[x + s * r * 0.55, y - r * 0.18], [x + s * r * 0.55, y + r * 0.18]], W, r * 0.15); }
}
function build(size) {
  const w = new ListWidget(), g = new LinearGradient(); w.setPadding(0, 0, 0, 0);
  g.colors = [col('#a9ecc9'), col('#d9f5e4'), col('#bfeef6')]; g.locations = [0, 0.5, 1]; g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); w.backgroundGradient = g;
  w.url = 'scriptable:///run?scriptName=Marmitas&treino=1'; // tocar abre o menu do treino
  w.refreshAfterDate = new Date(Date.now() + 15 * 6e4);
  if (!data) { const t = w.addText('Abre a Marmitas e toca em Atualizar widget'); t.font = Font.semiboldSystemFont(13); t.textColor = col('#0c3b28'); t.centerAlignText(); return w; }
  const small = size === 'small', W = small ? 140 : 312, H = 140, c = new DrawContext(); c.size = new Size(W, H); c.opaque = false; c.respectScreenScale = true;
  const same = gap(day(data.m), today) === dow, t = same ? data.t.slice() : [0, 0, 0, 0, 0, 0, 0], f = Math.min(1, Math.max(0, (gap(day(data.s), today) + 1) / 90));
  for (const q of box.q) { const i = dow - gap(day(q.d), today); if (i >= 0 && i <= dow) t[i] = Math.max(t[i], q.s ? 2 : 1); }
  if (/treino/i.test(args.widgetParameter || '')) {
    if (small) { button(c, 70, 50, 42, t[dow]); week(c, 4, 116, 132, 16, t, false); }
    else { button(c, 46, 44, 36, t[dow]); c.setFont(Font.boldSystemFont(21)); c.setTextColor(col('#0c3b28')); c.setTextAlignedLeft(); c.drawTextInRect(['Treinaste hoje?', 'Dia de descanso', 'Treino feito'][t[dow]], new Rect(98, 31, 210, 28)); week(c, 4, 92, 304, 30, t, true); }
  } else if (small) { ring(c, 70, 52, 42, 11, f); chart(c, 49, 42, 42, 20, data.w); week(c, 4, 116, 132, 16, t, false); }
  else { chart(c, 8, 14, 208, 52, data.w); ring(c, 268, 42, 32, 10, f); week(c, 4, 92, 304, 30, t, true); }
  const im = w.addImage(c.getImage()); im.imageSize = new Size(W, H); im.centerAlignImage();
  return w;
}
if (inApp && Q.treino && data) await train();
try { await notices(); } catch (e) { console.error(e); }
const widget = build(config.widgetFamily || 'medium');
Script.setWidget(widget);
if (inApp && Q.d && box.q.length) { // entrega à Marmitas os treinos escolhidos no widget
  const t = JSON.stringify(box.q); Pasteboard.copyString(t); Safari.open('webapp://' + APP + '?reg=' + encodeURIComponent(t));
} else if (inApp && Q.treino && data) { try { App.close(); } catch (e) { await widget.presentMedium(); } }
else if (inApp) await widget.presentMedium();
Script.complete();
