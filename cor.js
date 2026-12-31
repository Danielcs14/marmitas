// Cor escolhida no Perfil. Corre antes de tudo, para a app não piscar a verde ao abrir.
const CORES = { verde: ['Verde fresco', '#cdefdc'], poente: ['Pôr do sol', '#ffd9bd'], bordeaux: ['Bordeaux', '#2a0712'], preto: ['Preto', '#0b0b0d'], noite: ['Azul-noite', '#081226'], lavanda: ['Lavanda', '#e4dcfb'], rosa: ['Rosa', '#fbdde6'], titanio: ['Titânio', '#e6e1d9'] };
function corKey() { const p = localStorage.getItem('marmitas-perfil'); return 'marmitas-cor' + (p ? '-' + p : ''); }
function corNow() { try { const c = localStorage.getItem(corKey()); return Object.hasOwn(CORES, c) ? c : 'verde'; } catch { return 'verde'; } }
function corSet(c) {
  if (c) try { localStorage.setItem(corKey(), c); } catch { /* fica só até fechar */ }
  const n = c || corNow(); document.documentElement.dataset.cor = n; document.querySelector('meta[name=theme-color]').content = CORES[n][1];
}
window.COR = { COR: CORES, corKey, corNow, corSet }; corSet();
