// Abre as receitas, que vão trancadas no site. O código não está aqui.
const N = 600000;
export const limpa = c => String(c).toLowerCase().replace(/[^a-z0-9]/g, '');
async function chave(c, sal, uso) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(limpa(c)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: N }, k, { name: 'AES-GCM', length: 256 }, false, [uso]);
}
export async function fecha(dados, c) {
  const h = crypto.getRandomValues(new Uint8Array(28)), k = await chave(c, h.slice(0, 16), 'encrypt');
  const x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: h.slice(16) }, k, dados)), r = new Uint8Array(28 + x.length);
  r.set(h); r.set(x, 28); return r;
}
export async function abre(buf, c) {
  const b = new Uint8Array(buf), k = await chave(c, b.slice(0, 16), 'decrypt');
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, k, b.slice(28)));
}
