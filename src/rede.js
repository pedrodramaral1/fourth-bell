// Liga esta tela à mesma noite dos outros. O servidor manda por evento; daqui vai por pedido.
export class Rede {
  constructor(ouve) {
    this.ouve = ouve; this.es = new EventSource('ao-vivo');
    this.es.addEventListener('oi', e => { const d = JSON.parse(e.data); this.id = d.id; this.chave = d.chave; ouve('oi', d); });
    for (const n of ['estado', 'gente', 'chegou', 'saiu', 'anda', 'fala', 'gesto']) this.es.addEventListener(n, e => ouve(n, JSON.parse(e.data)));
    this.es.onerror = () => { this.chave = null; ouve('caiu'); };
  }
  async manda(tipo, d = {}) { return this.pede('manda', JSON.stringify({ ...d, tipo }), { 'content-type': 'application/json' }); }
  arquivo(f) { return this.pede('arquivo', f, { 'content-type': f.type || 'audio/mpeg', 'x-titulo': encodeURIComponent(f.name.replace(/\.\w+$/, '')) }); }
  async pede(rota, body, headers) { if (!this.chave) return { erro: 'Sem conexão com o pub.' }; try { return await (await fetch(rota, { method: 'POST', body, headers: { ...headers, 'x-chave': this.chave } })).json(); } catch { return { erro: 'Sem conexão com o pub.' }; } }
}
