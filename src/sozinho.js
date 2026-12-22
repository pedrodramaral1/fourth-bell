// O pub sem servidor, para o link público: cada pessoa tem a própria noite, com as mesmas respostas que o servidor daria.
import { CASA } from './playlist.js';
export const meusArquivos = new Map(); // áudio solto na tela: fica só neste aparelho
const seg = v => Number.isFinite(+v) ? Math.max(0, Math.min(2e4, +v)) : 0;
export class Sozinho {
  constructor(ouve) { this.ouve = ouve; this.id = 'eu'; this.chave = 'eu'; this.fila = []; this.daCasa = this.serie = this.falhas = 0; this.pontos = new Map(); setTimeout(() => ouve('oi', { id: this.id, chave: this.chave, ...this.estado() })); }
  get pos() { const m = this.m; return m ? ((m.pausa ?? Date.now()) - m.ini) / 1000 : 0; }
  estado() { const m = this.m; return { musica: m ? { id: m.id, titulo: m.titulo, bpm: m.bpm, n: m.n, pausada: !!m.pausa, pos: this.pos, salto: m.salto, ponto: this.pontos.get(m.id) ?? 0 } : null, fila: this.fila.map(f => ({ k: f.k, titulo: f.titulo, por: '', votos: [this.id] })), casa: CASA, depois: CASA[this.daCasa % CASA.length].titulo, pular: 0, dentro: 1 }; }
  avisa() { this.ouve('estado', this.estado()); }
  toca(m, s) { this.m = { ...m, salto: 0, ini: Date.now() - (s || this.pontos.get(m.id) || 0) * 1000, pausa: null, n: ++this.serie }; }
  avanca() { this.toca(this.fila.shift() ?? CASA[this.daCasa++ % CASA.length]); this.avisa(); }
  async acha(id) {
    const m = CASA.find(c => c.id === id); if (m) return m; if (meusArquivos.has(id)) return { id, titulo: meusArquivos.get(id).titulo }; if (!/^[\w-]{11}$/.test(id)) return { erro: "That isn't a YouTube link." };
    try { const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`, { signal: AbortSignal.timeout(5000) }); if (!r.ok) return { erro: "This video can't play outside YouTube. Try another one." }; return { id, titulo: (await r.json()).title.replace(/\s*[([][^)\]]*(official|oficial|video|vídeo|lyric|audio|áudio|remaster)[^)\]]*[)\]]/gi, '').slice(0, 90) }; } catch { return { id, titulo: 'Your pick' }; }
  }
  async manda(tipo, d = {}) {
    const m = this.m, desta = m && d.n === m.n;
    if (tipo === 'entra') { for (const [k, v] of Object.entries(d.pontos ?? {})) if (seg(v)) this.pontos.set(k, seg(v)); if (!m || d.novo) { this.daCasa = 1; this.toca(CASA[0]); } this.avisa(); return { gente: [] }; }
    if (tipo === 'toca' || tipo === 'sugere') { const a = await this.acha(d.id); if (a.erro) return a; this.falhas = 0; if (tipo === 'toca' || !this.m) { this.fila = this.fila.filter(f => f.id !== a.id); this.toca(a, seg(d.s)); } else if (this.fila.length > 29) return { erro: 'The queue is full.' }; else if (!this.fila.some(f => f.id === a.id)) this.fila.push({ ...a, k: ++this.serie }); this.avisa(); return { ok: 1 }; }
    if (tipo === 'vota') { this.fila = this.fila.filter(f => f.k !== d.k); this.avisa(); }
    if (tipo === 'vai' && desta) { m.ini = Date.now() - seg(d.s) * 1000; if (m.pausa) m.pausa = Date.now(); m.salto++; this.avisa(); }
    if (tipo === 'acerto' && m) { m.ini = Date.now() - seg(d.s) * 1000; this.avisa(); }
    if (tipo === 'ponto' && desta) { seg(d.s) ? this.pontos.set(m.id, seg(d.s)) : this.pontos.delete(m.id); this.avisa(); }
    if (tipo === 'pula' && (!d.n || desta)) { this.falhas = 0; this.avanca(); }
    if (tipo === 'pausa' && m) { if (m.pausa) { m.ini += Date.now() - m.pausa; m.pausa = null; } else m.pausa = Date.now(); this.avisa(); }
    if (tipo === 'fim' && desta) { if (d.erro) { if (++this.falhas > CASA.length) return {}; } else { if (this.pos < Math.min(15, d.dur > 1 ? d.dur - 2 : 15)) return {}; this.falhas = 0; } this.avanca(); }
    return {};
  }
  async arquivo(f) { if (meusArquivos.size >= 6) { const k = [...meusArquivos.keys()].find(k => k !== this.m?.id && !this.fila.some(q => q.id === k)); if (!k) return { erro: 'Six files already in the queue. Wait for one to play.' }; URL.revokeObjectURL(meusArquivos.get(k).url); meusArquivos.delete(k); } const id = 'arq-' + Date.now(); meusArquivos.set(id, { url: URL.createObjectURL(f), titulo: f.name.replace(/\.\w+$/, '').slice(0, 90) }); return this.manda('sugere', { id }); }
}
