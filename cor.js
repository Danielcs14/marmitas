// Cor escolhida no Perfil. Corre antes de tudo, para a app não piscar a verde ao abrir.
// Nome e cor da barra de cima. As dos iPhones seguem as cores da Apple, com mais luz para dar a aura.
const CORES = {
  verde: ['Verde fresco', '#cdefdc'],
  poente: ['Pôr do sol', '#ffd9bd'],
  laranja: ['Laranja cósmico', '#ffd2ad'],
  bordeaux: ['Bordeaux', '#2a0712'],
  rosa: ['Rosa', '#fbdde6'],
  lavanda: ['Lavanda', '#e4dcfb'],
  ceu: ['Azul-céu', '#d8effb'],
  nevoa: ['Azul-névoa', '#d9e4f6'],
  noite: ['Azul-noite', '#081226'],
  azulp: ['Azul profundo', '#0b0f1f'],
  salva: ['Salva', '#e2e9d0'],
  dourado: ['Dourado claro', '#faf0db'],
  glaciar: ['Glaciar', '#e6f0fc'],
  noturno: ['Céu noturno', '#141b25'],
  prata: ['Prateado', '#f0f0f2'],
  titanio: ['Titânio', '#e6e1d9'],
  preto: ['Preto', '#0b0b0d']
};
function corKey() { const p = localStorage.getItem('marmitas-perfil'); return 'marmitas-cor' + (p ? '-' + p : ''); }
function corNow() { try { const c = localStorage.getItem(corKey()); return Object.hasOwn(CORES, c) ? c : 'verde'; } catch { return 'verde'; } }
function corSet(c) {
  if (c) try { localStorage.setItem(corKey(), c); } catch { /* fica só até fechar */ }
  const n = c || corNow(); document.documentElement.dataset.cor = n; document.querySelector('meta[name=theme-color]').content = CORES[n][1];
}
window.COR = { COR: CORES, corKey, corNow, corSet }; corSet();
