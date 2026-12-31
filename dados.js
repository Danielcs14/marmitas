// Guarda tudo só neste aparelho. Cada gravação fica em dois sítios (localStorage e IndexedDB).
import { VEG } from './comida.js';
export const VERSION = 1;
// Cada perfil tem os seus dados à parte, em sítios com nomes diferentes. O primeiro fica nos nomes de sempre.
const PK = 'marmitas-perfil', PL = 'marmitas-perfis', PID = /^p\d{1,14}$/, get = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const current = PID.test(get(PK) || '') ? get(PK) : '';
export const own = k => current ? `${k}-${current}` : k;
const LS = own('marmitas-dados'), MAIN = 'marmitas', DB = own(MAIN), dbs = {};
const db = name => dbs[name] ??= new Promise((ok, no) => {
  const r = indexedDB.open(name, 2); let late = false;
  r.onupgradeneeded = () => {
    if (!r.result.objectStoreNames.contains('estado')) r.result.createObjectStore('estado');
    if (!r.result.objectStoreNames.contains('fotos')) r.result.createObjectStore('fotos', { keyPath: 'id' });
    if (!r.result.objectStoreNames.contains('receitas')) r.result.createObjectStore('receitas');
  };
  // Outra janela com a versão antiga: não espera, usa a cópia do localStorage até ela fechar
  // (uma janela adormecida pode nem avisar, por isso há também um limite de tempo)
  const busy = () => { late = true; no(new Error('ocupado')); }, tm = setTimeout(busy, 2500);
  r.onblocked = busy;
  r.onsuccess = () => { clearTimeout(tm); if (late) { dbs[name] = Promise.resolve(r.result); late = false; dispatchEvent(new Event('marmitas-pronta')); } r.result.onversionchange = () => { r.result.close(); dbs[name] = null; }; ok(r.result); };
  r.onerror = () => { clearTimeout(tm); dbs[name] = null; no(r.error); };
});
const run = async (store, mode, fn, name = DB) => {
  const d = await db(name);
  return new Promise((ok, no) => {
    const t = d.transaction(store, mode), q = fn(t.objectStore(store));
    t.oncomplete = () => ok(q?.result);
    t.onerror = t.onabort = () => no(t.error);
  });
};

export const empty = () => ({ app: 'marmitas', v: VERSION, rev: 0, start: null, profile: null, plans: [], days: {}, waist: [], weekends: {}, lastBackup: null, weeks: {}, other: '', snk: true, shops: ['Mercadona'], at: {} });

// Aceita só o que a app conhece. Serve para dados antigos e para cópias repostas.
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const SPORTS = ['Hyrox', 'Corrida', 'Ginásio', 'Caminhada', 'Bicicleta', 'Natação', 'Jogo', 'Outro'];
const n = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b ? v : undefined;
const one = (v, l) => l.includes(v) ? v : undefined;
const txt = (v, m) => typeof v === 'string' ? v.slice(0, m) : undefined;
const tidy = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
export const SHOPS = ['Mercadona', 'Continente', 'Pingo Doce', 'Lidl'];
const ID = /^[a-z]\d{1,4}$/, list = (v, m, f) => (Array.isArray(v) ? v : []).slice(0, m).filter(f), short = v => typeof v === 'string' && v.length <= 60;
const meals = l => { const m = list(l, 20, v => v && ['pa', 'al', 'la', 'ja', 'ex'].includes(v.s) && typeof v.n === 'string' && n(v.k, 0, 6000) !== undefined && n(v.p, 0, 500) !== undefined).map(v => tidy({ s: v.s, n: v.n.slice(0, 90), k: v.k, p: v.p, id: ID.test(v.id) ? v.id : undefined })); return m.length ? m : undefined; };
const nums = (o, m, a, b, k) => Object.fromEntries(Object.entries(o || {}).filter(([i, v]) => k.test(i) && n(v, a, b) !== undefined).slice(0, m));
function week(w) {
  const r = list(w?.r, 3, v => v && ID.test(v.id) && n(v.me, 0.1, 12) && n(v.she, 0.1, 12)).map(v => ({ id: v.id, me: v.me, she: v.she }));
  const sl = list(w?.sl, 10, v => [0, 1, 2].includes(v)); if (r.length !== 3 || new Set(r.map(v => v.id)).size !== 3 || sl.length !== 10) return;
  const vs = list(w.v?.s, 6, v => VEG.includes(v));
  return { r, sl, v: { me: n(w.v?.me, 0, 300) ?? 0, she: n(w.v?.she, 0, 300) ?? 0, s: vs.length ? vs : ['Brócolos'] }, bud: n(w.bud, 20, 300) ?? 100, got: list(w.got, 200, short), have: list(w.have, 200, short), pot: nums(w.pot, 3, 200, 20000, ID), ok: list(w.ok, 30, short), ls: nums(w.ls, 20, 1, 7, ID), lb: n(w.lb, 5, 100) ?? 20 };
}
export function clean(x) {
  if (!x || x.app !== 'marmitas' || !Number.isInteger(x.v)) throw new Error('formato');
  if (x.v > VERSION) throw new Error('versao');
  const s = empty(), p = x.profile;
  s.rev = n(x.rev, 0, 1e12) ?? 0;
  s.lastBackup = DATE.test(x.lastBackup) ? x.lastBackup : null;
  s.other = txt(x.other, 20) ?? ''; s.snk = x.snk !== false;
  s.shops = list(x.shops, 4, v => SHOPS.includes(v)); if (!s.shops.length) s.shops = ['Mercadona'];
  for (const [k, v] of Object.entries(x.at || {})) if (short(k) && SHOPS.includes(v)) s.at[k] = v;
  for (const [d, o] of Object.entries(x.weeks || {})) { const w = DATE.test(d) && week(o); if (w) s.weeks[d] = w; }
  if (p) {
    const q = { name: txt(p.name, 20), sx: one(p.sx, ['h', 'm']), age: n(p.age, 18, 100), ageOn: DATE.test(p.ageOn) ? p.ageOn : undefined, h: n(p.h, 130, 220), act: n(p.act, 1.2, 2.2), per: one(p.per, [3, 4]), goal: one(p.goal, ['devagar', 'perder', 'rapido', 'manter', 'ganhar', ...(n(p.kc, 1000, 8000) ? ['pessoal'] : [])]) ?? 'perder' };
    if (Object.values(q).some(v => v === undefined) || !DATE.test(x.start)) throw new Error('perfil');
    Object.assign(q, tidy({ job: one(p.job, ['p', 'm', 'f']), tr: one(p.tr, [0, 4, 6]), kc: n(p.kc, 1000, 8000) }));
    s.profile = q; s.start = x.start;
  }
  for (const c of x.plans || []) {
    const q = { from: DATE.test(c.from) ? c.from : undefined, next: DATE.test(c.next) ? c.next : undefined, k: n(c.k, 1000, 8000), p: n(c.p, 30, 400), w: n(c.w, 35, 250), adj: n(c.adj, -3000, 3000), why: txt(c.why, 20) };
    if (Object.values(q).some(v => v === undefined)) throw new Error('plano');
    s.plans.push(q);
  }
  if (s.profile && !s.plans.length) throw new Error('plano');
  for (const [d, o] of Object.entries(x.days || {})) {
    if (!DATE.test(d) || !o) continue;
    let tr;
    if (o.train?.rest) tr = { rest: true };
    else if (o.train?.sp) {
      const sp = {};
      for (const k of SPORTS) if (o.train.sp[k]) sp[k] = tidy({ min: n(o.train.sp[k].min, 0, 6000), km: n(o.train.sp[k].km, 0, 2000) });
      if (Object.keys(sp).length) tr = { sp, ef: one(o.train.ef, ['Leve', 'Médio', 'Forte']) ?? 'Médio' };
    }
    const q = tidy({ w: n(o.w, 35, 250), water: n(o.water, 0, 10), veg: n(o.veg, 0, 10), sleep: n(o.sleep, 0, 24), food: one(o.food, ['sim', 'quase', 'nao']), train: tr, ice: o.ice === true || undefined, meals: meals(o.meals) });
    if (Object.keys(q).length) s.days[d] = q;
  }
  for (const w of x.waist || []) if (w && DATE.test(w.d) && n(w.cm, 45, 200)) s.waist.push({ d: w.d, cm: w.cm });
  s.waist.sort((a, b) => a.d < b.d ? -1 : 1);
  for (const [d, o] of Object.entries(x.weekends || {})) {
    if (!DATE.test(d) || !o) continue;
    const meals = m => tidy({ pa: txt(m?.pa, 300), al: txt(m?.al, 300), ja: txt(m?.ja, 300), ex: txt(m?.ex, 300) });
    s.weekends[d] = tidy({ f: one(o.f, ['Como planeado', 'Um pouco fora', 'Muito fora']), h: one(o.h, ['Pouca', 'Normal', 'Muita']), e: one(o.e, ['Baixa', 'Normal', 'Boa']), sat: meals(o.sat), sun: meals(o.sun) });
  }
  return s;
}

const readLS = () => { try { return localStorage.getItem(LS); } catch { return null; } };
export async function load() {
  const raw = readLS(); let idb = null, bad = null;
  try { idb = await run('estado', 'readonly', s => s.get('atual')); } catch (e) {
    if (!raw && e.message === 'ocupado') throw e; // sem as duas cópias, nunca começar do zero
  }
  const ok = [];
  for (const t of [raw, idb]) {
    if (!t) continue;
    try { ok.push(clean(JSON.parse(t))); } catch (e) {
      if (e.message === 'versao') throw e;
      bad = t;
    }
  }
  if (bad) { // nunca deitar fora o que não se conseguiu ler
    try { await run('estado', 'readwrite', s => s.put(bad, 'por-ler-' + Date.now())); } catch { /* fica no original */ }
    if (!ok.length) throw new Error('ilegivel');
  }
  return ok.sort((a, b) => b.rev - a.rev)[0] ?? empty();
}
export function parseStored(t) { return clean(JSON.parse(t)); }
export const STORAGE_KEY = LS;

let queue = Promise.resolve();
export function save(s) {
  s.rev++;
  const t = JSON.stringify(s); let a = true;
  try { localStorage.setItem(LS, t); } catch { a = false; }
  queue = queue.catch(() => {}).then(() => run('estado', 'readwrite', o => o.put(t, 'atual')));
  return queue.then(() => true, () => { if (!a) throw new Error('guardar'); return true; });
}
export const snapshot = (s, why) => run('estado', 'readwrite', o => o.put(JSON.stringify(s), `antes-${why}`));
export const readSnapshot = why => run('estado', 'readonly', o => o.get(`antes-${why}`));

// Fotos: {id, d, view, buf}. Reduzidas e sem localização antes de guardar.
export const photos = () => run('fotos', 'readonly', o => o.getAll());
export const putPhoto = p => run('fotos', 'readwrite', o => o.put(p));
export const delPhoto = id => run('fotos', 'readwrite', o => o.delete(id));
export async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const f = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * f); c.height = Math.round(im.naturalHeight * f);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
    if (!b) throw new Error('foto');
    return await b.arrayBuffer();
  } finally { URL.revokeObjectURL(url); }
}

// Receitas: ficam só neste telemóvel, à parte dos registos. Um ficheiro novo substitui o anterior.
export const readRecipes = () => run('receitas', 'readonly', o => o.get('ficheiro'), MAIN);
export const putRecipes = p => run('receitas', 'readwrite', o => o.put(p, 'ficheiro'), MAIN);

// ---------- Perfis ----------
const ids = l => (Array.isArray(l) ? l : []).filter(p => p && PID.test(p.id)).slice(0, 12).map(p => ({ id: p.id, n: txt(p.n, 20) || '' }));
async function readList() {
  let a = []; try { a = ids(JSON.parse(get(PL))); } catch { /* usa a outra cópia */ }
  if (!a.length) a = ids(await run('estado', 'readonly', o => o.get('perfis'), MAIN).catch(() => []));
  return a;
}
async function writeList(l) { localStorage.setItem(PL, JSON.stringify(l)); await run('estado', 'readwrite', o => o.put(l, 'perfis'), MAIN); }
const nameIn = k => { try { return txt(JSON.parse(get(k)).profile.name, 20) || ''; } catch { return ''; } };
export async function profiles() {
  const l = await readList();
  return [{ id: '', n: nameIn('marmitas-dados') }, ...l.map(p => ({ id: p.id, n: nameIn('marmitas-dados-' + p.id) || p.n }))];
}
export function switchTo(id) { if (id) localStorage.setItem(PK, id); else localStorage.removeItem(PK); }
export async function addProfile() {
  const l = await readList(); if (l.length > 10) throw new Error('cheio');
  const id = 'p' + Date.now(); await writeList([...l, { id, n: '' }]); switchTo(id);
}
// Apaga só os registos e as fotos do perfil aberto. As receitas e os outros perfis ficam.
export async function wipe() {
  await queue.catch(() => {});
  await run('fotos', 'readwrite', o => o.clear());
  await run('estado', 'readwrite', o => { const q = o.get('perfis'); q.onsuccess = () => { o.clear(); if (q.result) o.put(q.result, 'perfis'); }; });
  localStorage.removeItem(LS);
}
export async function dropProfile() {
  if (!current) return; await wipe(); await writeList((await readList()).filter(p => p.id !== current)); switchTo(''); indexedDB.deleteDatabase(DB);
}

const b64 = buf => { const u = new Uint8Array(buf); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); };
const un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer;
export async function backup(s) {
  const f = await photos();
  return new Blob([JSON.stringify({ ...s, photos: f.map(p => ({ id: p.id, d: p.d, view: p.view, jpg: b64(p.buf) })) })], { type: 'application/json' });
}
export function readBackup(t) {
  const x = JSON.parse(t), s = clean(x);
  if (!s.profile) throw new Error('perfil');
  const f = (x.photos || []).filter(p => DATE.test(p.d) && ['f', 'l', 'c'].includes(p.view) && typeof p.jpg === 'string').map(p => ({ id: `${p.d}-${p.view}`, d: p.d, view: p.view, buf: un64(p.jpg) }));
  return { s, f };
}
