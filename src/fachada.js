// O lado de fora. Existe só enquanto a pessoa está na fila; some quando ela atravessa a porta.
import * as THREE from 'three';
import * as T from './texturas.js';
import { Obra, X1, Z1, PORTA } from './salao.js';
import { prepara } from './luz.js';

const janela = k => T.tela(512, 380, (x, w, h) => { // gente contra a luz, vidro suado
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4d2607'); g.addColorStop(.55, '#c8781f'); g.addColorStop(1, '#6b3409'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (k % 2) { const v = x.createRadialGradient(w * .7, h * .5, 10, w * .7, h * .5, 260); v.addColorStop(0, 'rgba(40,230,120,.75)'); v.addColorStop(1, 'rgba(20,120,60,0)'); x.fillStyle = v; x.fillRect(0, 0, w, h); }
  x.filter = 'blur(5px)'; for (let i = 0; i < 7; i++) { const a = 30 + i * 76 + T.rnd(-20, 20), y = h * T.rnd(.42, .6), s = T.rnd(26, 34); x.fillStyle = '#120803'; x.beginPath(); x.arc(a, y, s, 0, 7); x.fill(); x.beginPath(); x.ellipse(a, y + s * 3.3, s * 1.8, s * 2.5, 0, 0, 7); x.fill(); if (i % 3 === 0) { x.lineWidth = 17; x.strokeStyle = '#120803'; x.beginPath(); x.moveTo(a + s, y + s * 1.6); x.lineTo(a + s * 2, y - s * 1.6); x.stroke(); } }
  x.filter = 'none'; for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,220,160,${T.rnd(.16)})`; x.fillRect(T.rnd(w), T.rnd(h), 1.5, T.rnd(4, 38)); }
});
const letreiro = () => T.tela(2048, 190, (x, w, h) => { x.fillStyle = '#081a12'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b98a37'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28); x.font = '900 expanded 117px "Flex"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText('The Fourth Bell', w / 2 + 6, h / 2 + 8); x.fillStyle = '#f3f7f1'; x.fillText('The Fourth Bell', w / 2, h / 2); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(8,26,18,${T.rnd(.7)})`; x.fillRect(T.rnd(w), T.rnd(h), T.rnd(1, 6), T.rnd(1, 3)); } });

export function fachada(cena, mats) {
  const g = new THREE.Group(), o = new Obra(mats), z = Z1 + .2; cena.add(g);
  const luminoso = (map, w, h, x, y, zz, i = 1) => { const m = prepara(new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: i, roughness: .35 })), q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, zz); g.add(q); };
  const muro = (a, b, y0, y1, m) => o.caixa(m, b - a, y1 - y0, .3, (a + b) / 2, (y0 + y1) / 2, z, 0);
  muro(-11.2, PORTA - 1.1, .8, 1.15, 'verdeNegro'); muro(-11.2, PORTA - 1.1, 3.1, 3.5, 'verdeNegro'); muro(6.15, PORTA - 1, 1.1, 3.15, 'verdeNegro'); muro(PORTA - 1.2, PORTA + 1.2, 2.55, 3.5, 'verdeNegro'); muro(PORTA + 1.1, X1 + .3, .8, 3.5, 'verdeNegro'); muro(-11.2, X1 + .3, 4.35, 8.6, 'tijolo');
  o.caixa('verdeNegro', 22.8, .95, .5, .05, 3.93, z + .03); o.caixa('ouro', 23, .05, .62, .05, 4.43, z + .05); o.caixa('verdeNegro', 23.1, .14, .8, .05, 4.53, z + .1); luminoso(letreiro(), 8.6, .8, 6.1, 3.92, z + .29, .8);
  [-8.6, -4.4, -.2, 4].forEach((x, i) => { luminoso(janela(i), 3.5, 1.95, x, 2.12, z + .02, .95); for (const u of [-2.02, 2.02]) o.caixa('verdeNegro', .5, 2.4, .42, x + u, 2.3, z + .02); for (const u of [-.6, .6]) o.caixa('mogno', .07, 1.95, .12, x + u, 2.12, z + .08); o.caixa('mogno', 3.6, .07, .12, x, 2.6, z + .08); o.caixa('ouro', 3.7, .06, .3, x, 1.14, z + .14); });
  for (const [k, x] of [['guinness', 5.05], ['heineken', 2.9]]) { const q = new THREE.Mesh(new THREE.CircleGeometry(.36, 32), prepara(new THREE.MeshStandardMaterial({ map: mats['b_' + k].map, emissiveMap: mats['b_' + k].map, emissive: 0xffffff, emissiveIntensity: 1.1 }))); q.position.set(x, 2.1, z + .17); g.add(q); }
  for (const x of [-7, -2.5, 2, 6.5]) { o.caixa('preto', 1.1, 1.7, .1, x, 6.3, z + .13); o.caixa('pedra', 1.4, .14, .3, x, 5.4, z + .2); }
  for (const x of [-.8, 1.8, 4.4, 7]) { o.cil('ouro', .018, .018, .55, x, 4.72, z + .42, 8, 1.1); o.poe('luzQuente', new THREE.SphereGeometry(.06, 10, 8), x, 4.62, z + .7); }
  o.caixa('tijolo', 8, 8.6, 3, 15.5, 4.3, 5.9, 0); o.caixa('tijolo', 9, 8.6, 3, -15.9, 4.3, 5.9, 0); for (const [x, y] of [[13.4, 5.6], [16, 2.2], [-13.6, 5.6]]) { o.caixa('luzAmbar', .8, 1.1, .04, x, y, 7.42, 0); o.caixa('preto', .05, 1.1, .08, x, y, 7.44, 0); }
  o.ergue(g);
  const folhas = [-1, 1].map(s => { const f = new THREE.Group(), q = new Obra(mats); f.position.set(PORTA + s * .9, 0, Z1 + .14); q.caixa('vermelho', .88, 2.38, .08, -s * .44, 1.2, 0, .015); q.caixa('vitral', .56, .95, .1, -s * .44, 1.68, 0, 0); q.caixa('ouro', .6, .3, .1, -s * .44, .32, 0, .01); q.caixa('ouro', .05, .36, .16, -s * .8, 1.1, .02, .02); q.ergue(f); g.add(f); return f; });
  g.traverse(m => { m.castShadow = false; });
  return { g, abre(k) { folhas.forEach((f, i) => f.rotation.y = (i ? 1 : -1) * k * 1.75); } };
}
export function cordao(o) { // fica na calçada para sempre: a fila não acaba
  for (let i = 0; i < 5; i++) { const x = 6.75 - i * 1.35; o.cil('ouro', .1, .13, .04, x, 0, 8.8); o.cil('ouro', .022, .022, .95, x, .48, 8.8, 10); o.poe('ouro', new THREE.SphereGeometry(.05, 10, 8), x, .98, 8.8); if (i) o.poe('couro', new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, .88, 8.8), new THREE.Vector3(x + .67, .52, 8.8), new THREE.Vector3(x + 1.35, .88, 8.8)), 12, .026, 6)); }
}
