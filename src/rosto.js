// O rosto vivo: sete ossos (mandíbula, dois cantos da boca, pálpebras, olhos, duas sobrancelhas) e o humor de cada um.
import { rnd, escolhe } from './texturas.js';
// cE/cD canto da boca sobe, cx alarga, m abre a mandíbula, sE/sD sobrancelha sobe, t franze, p fecha a pálpebra
const H = {
  riso: { cE: 1, cD: 1, cx: .9, m: .15, sE: .4, sD: .4, t: 0, p: .12 }, sorriso: { cE: .8, cD: .75, cx: .6, m: 0, sE: .1, sD: .15, t: -.1, p: .05 },
  deLado: { cE: 1, cD: 0, cx: .35, m: 0, sE: .8, sD: -.3, t: 0, p: .15 }, gargalha: { cE: 1.1, cD: 1.1, cx: .7, m: .3, sE: .8, sD: .8, t: -.3, p: .62 },
  canta: { cE: .25, cD: .25, cx: -.3, m: .2, sE: .7, sD: .7, t: -.7, p: .2, voz: 1 }, uau: { cE: 0, cD: 0, cx: -.8, m: .27, sE: 1.1, sD: 1.1, t: -.2, p: -.18 },
  marrento: { cE: -.35, cD: -.3, cx: -.1, m: 0, sE: -.5, sD: -.5, t: 1, p: .2 }, blase: { cE: -.05, cD: .1, cx: 0, m: 0, sE: 0, sD: .5, t: 0, p: .36 },
  tonto: { cE: .75, cD: .15, cx: .2, m: .07, sE: .7, sD: .1, t: -.4, p: .5 }, emociona: { cE: .45, cD: .45, cx: .3, m: .05, sE: .6, sD: .6, t: -1, p: .1 }, sente: { cE: .2, cD: .2, cx: .1, m: 0, sE: .4, sD: .4, t: -.6, p: 1 },
};
const JEITO = [['riso', 'gargalha', 'sorriso'], ['canta', 'uau', 'riso'], ['marrento', 'deLado', 'blase'], ['sorriso', 'emociona', 'canta'], ['blase', 'sorriso', 'sente'], ['gargalha', 'canta', 'deLado'], ['sente', 'canta', 'sorriso'], ['uau', 'riso', 'emociona']], BEBUM = ['tonto', 'gargalha', 'canta', 'sente'];
let vez = Math.floor(rnd(8)); const DORME = { cE: 0, cD: .1, cx: -.1, m: .11, sE: .1, sD: .1, t: 0, p: 1 }, BEBE = { cE: 0, cD: 0, cx: -.6, m: .06, sE: .3, sD: .3, t: 0, p: .5 };
export class Rosto {
  constructor(p, r) { this.r = r; this.jeito = p.bebum ? BEBUM : JEITO[vez++ % JEITO.length]; this.peso = p.bebum ? .25 : rnd(-.04, .16); this.h = p.expressao ?? this.jeito[0]; this.presa = !!p.expressao; this.v = { ...H[this.h] }; this.troca = rnd(1, 5); this.pisca = rnd(.5, 5); this.fecha = 0; this.sal = 0; this.ox = this.oy = this.gx = this.gy = 0; this.f = rnd(9); this.passo(0, 0, {}); }
  passo(t, dt, c) { const bt = c.bt ?? 0;
    if ((this.troca -= dt) < 0) { this.troca = rnd(2.2, 6.5); if (!this.presa) this.h = escolhe(this.jeito); }
    let a = H[this.h]; if (c.dorme) a = DORME; else if (c.bebe) a = BEBE; else if (c.pula) a = this.f % 1 < .5 ? H.gargalha : H.uau; else if (c.brinde) a = H.riso; else if (c.canta) a = H.canta; else if (c.briga) a = Math.sin(t * .7 + this.f) > 0 ? H.marrento : H.uau;
    let m = a.m; if (a.voz) m = .03 + .23 * Math.abs(Math.sin(bt * Math.PI + this.f)) * (Math.sin(bt * Math.PI * .25 + this.f) > -.55 ? 1 : .1); else if (c.fala || c.briga) m = Math.max(0, .1 + Math.sin(t * 11 + this.f) * .07 + Math.sin(t * 17.3) * .05); else if (a === H.gargalha) m += Math.sin(t * 15 + this.f) * .035;
    const v = this.v, k = dt ? 1 - Math.exp(-dt * 7) : 1, kb = dt ? 1 - Math.exp(-dt * 20) : 1; for (const q of ['cE', 'cD', 'cx', 'sE', 'sD', 't', 'p']) v[q] += (a[q] - v[q]) * k; v.m += (m - v.m) * kb;
    if ((this.pisca -= dt) < 0) { this.pisca = rnd() < .15 ? .22 : rnd(1.6, 5.5); this.fecha = .15; } this.fecha -= dt;
    if ((this.sal -= dt) < 0) { this.sal = rnd(.5, 2.6); this.gx = rnd(-1, 1); this.gy = rnd(-.6, .5); } const ks = 1 - Math.exp(-dt * 28); this.ox += (this.gx - this.ox) * ks; this.oy += (this.gy - this.oy) * ks;
    const r = this.r, põe = (o, x, y, z) => { const b = o.userData.b; o.position.set(b[0] + x, b[1] + y, b[2] + z); };
    r.mand.rotation.x = v.m; põe(r.canE, -v.cx * .0042, v.cE * .0085, -Math.max(0, v.cx) * .004); põe(r.canD, v.cx * .0042, v.cD * .0085, -Math.max(0, v.cx) * .004);
    r.palp.rotation.x = this.fecha > 0 ? .46 : Math.min(.46, -.64 + (Math.max(0, v.p + this.peso) + Math.min(0, v.p)) * 1.1); põe(r.iris, this.ox * .0026, this.oy * .0018, 0);
    põe(r.sobE, 0, v.sE * .0055, .0006); põe(r.sobD, 0, v.sD * .0055, .0006); r.sobE.rotation.z = -v.t * .24; r.sobD.rotation.z = v.t * .24;
  }
}
