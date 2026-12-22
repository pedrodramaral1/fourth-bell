// O copo do barista. A guinness é servida em duas etapas: três quartos, espera assentar, completa.
import { servir } from './som.js';
export class Servir {
  constructor(tela, botao, { entrega, recado }) {
    Object.assign(this, { c: tela.getContext('2d'), b: botao, entrega, recado, tipo: 'guinness', nivel: 0, etapa: 1, assenta: 0, segura: false, pedido: null, servidas: 0, ts: 0 });
    const aperta = e => { e?.preventDefault?.(); if (!this.pedido) return recado('No orders yet'); if (this.assenta > 0) return recado('Let it settle'); this.segura = true; }, solta = () => this.solta();
    botao.addEventListener('pointerdown', aperta); addEventListener('pointerup', solta); addEventListener('pointercancel', solta); addEventListener('blur', solta); botao.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) aperta(e); }); botao.addEventListener('keyup', solta); botao.addEventListener('contextmenu', e => e.preventDefault());
  }
  zera() { this.nivel = 0; this.etapa = 1; this.assenta = 0; }
  fim(ok, txt) { this.zera(); this.segura = false; ok ? this.entrega(txt) : this.recado(txt); }
  solta() { if (!this.segura) return; this.segura = false; if (this.tipo === 'guinness' && this.etapa === 1) { if (this.nivel > .84) return this.fim(false, 'Too much. Three quarters first'); if (this.nivel >= .68) { this.etapa = 2; this.assenta = 5; } return; } if (this.nivel >= .93) this.fim(true, 'Perfect pint'); }
  passo(dt, t) {
    if (this.segura) { this.nivel += dt * .3; if ((this.ts -= dt) < 0) { servir(); this.ts = .09; } if (this.nivel > 1.05) this.fim(false, 'Overflow'); } if (this.assenta > 0) this.assenta -= dt;
    const x = this.c, topo = 30, base = 392, H = base - topo, S = this, meia = y => 62 + (base - y) / H * 34 + Math.sin(Math.min(1, (base - y) / H) * 3.1) * 9, ny = base - H * Math.min(1, S.nivel); x.clearRect(0, 0, 300, 416);
    const camada = (a, b) => { x.beginPath(); for (let y = a; y <= b; y += 4) x.lineTo(150 - meia(y), y); x.lineTo(150 - meia(b), b); x.lineTo(150 + meia(b), b); for (let y = b; y >= a; y -= 4) x.lineTo(150 + meia(y), y); x.closePath(); };
    if (S.nivel > .01) { const g = S.tipo === 'guinness'; camada(ny, base); if (g) { const k = S.assenta > 0 ? S.assenta / 5 : S.segura ? 1 : 0, gr = x.createLinearGradient(0, ny, 0, base); gr.addColorStop(0, `rgb(${20 + 130 * k},${9 + 90 * k},${5 + 55 * k})`); gr.addColorStop(1, `rgb(${20 + 50 * k},${9 + 28 * k},5)`); x.fillStyle = gr; } else x.fillStyle = '#dc940f'; x.fill();
      if (!g || S.assenta > 0 || S.segura) { x.save(); x.clip(); x.fillStyle = 'rgba(255,226,170,.35)'; for (let i = 0; i < 36; i++) { const d = Math.max(1, base - ny), y = g ? ny + ((i * 47 + t * 90) % d) : base - ((i * 47 + t * 60) % d); x.fillRect(60 + (i * 53) % 180, y, g ? 2 : 3, g ? 13 : 3); } x.restore(); }
      camada(ny, Math.min(ny + 26, base)); x.fillStyle = g ? '#ecd9b0' : '#fffaf0'; x.fill(); }
    camada(topo, base); x.lineWidth = 4; x.strokeStyle = 'rgba(236,217,176,.8)'; x.stroke();
    const my = base - H * (S.tipo === 'guinness' && S.etapa === 1 ? .75 : .97); x.setLineDash([8, 7]); x.strokeStyle = '#d9a441'; x.lineWidth = 3; x.beginPath(); x.moveTo(30, my); x.lineTo(270, my); x.stroke(); x.setLineDash([]);
    const l = !S.pedido ? 'No orders' : S.assenta > 0 ? `Settling ${Math.ceil(S.assenta)}` : S.etapa === 2 ? 'Top it up' : `Hold: ${S.tipo[0].toUpperCase() + S.tipo.slice(1)}`; if (this.b.textContent !== l) this.b.textContent = l;
  }
}
