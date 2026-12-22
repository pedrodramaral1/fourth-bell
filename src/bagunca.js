// A noite que já passou por aqui: poça, caco, garrafa caída, papel, cartaz rasgado, fumaça.
import * as THREE from 'three';
import * as T from './texturas.js';
const { rnd } = T;

const forma = r => { const n = 9, p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = r * rnd(.55, 1.15); return new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q * .8, 0); }); return new THREE.ShapeGeometry(new THREE.Shape(new THREE.CatmullRomCurve3(p, true).getPoints(48).map(v => new THREE.Vector2(v.x, v.y)))).rotateX(-Math.PI / 2); };
const encardido = () => T.tela(1408, 896, (x, w, h) => { // manchas, pegadas, marcas de copo e arrasto
  for (let i = 0; i < 130; i++) { const a = rnd(w), b = rnd(h), r = rnd(20, 105), g = x.createRadialGradient(a, b, r * .2, a, b, r); g.addColorStop(0, `rgba(${rnd() < .5 ? '12,6,3' : '38,18,6'},${rnd(.25, .6)})`); g.addColorStop(1, 'rgba(10,5,2,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); }
  for (let i = 0; i < 46; i++) { let a = rnd(w), b = rnd(h); const d = rnd(6.28); for (let k = 0; k < 7; k++) { a += Math.cos(d) * 34; b += Math.sin(d) * 34; const s = k % 2 ? 7 : -7; x.save(); x.translate(a - Math.sin(d) * s, b + Math.cos(d) * s); x.rotate(d); x.fillStyle = `rgba(8,5,3,${.4 - k * .045})`; x.beginPath(); x.ellipse(5, 0, 8, 4, 0, 0, 7); x.ellipse(-7, 0, 4, 3.4, 0, 0, 7); x.fill(); x.restore(); } }
  for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(20,9,3,${rnd(.25, .6)})`; x.lineWidth = rnd(1, 2.6); x.beginPath(); x.arc(rnd(w), rnd(h), rnd(4, 7), rnd(3), rnd(4, 9)); x.stroke(); }
  for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(200,170,130,.1)'; x.lineWidth = 2; const a = rnd(w), b = rnd(h); x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + rnd(-60, 60), b + rnd(-60, 60), a + rnd(-140, 140), b + rnd(-90, 90)); x.stroke(); }
});
const cartaz = i => T.tela(256, 340, (x, w, h) => { // colado, rasgado e colado de novo
  x.fillStyle = ['#c9b68a', '#a3271f', '#1c4a33', '#d8cfb4'][i]; x.beginPath(); x.moveTo(0, rnd(10)); for (let u = 0; u <= w; u += 14) x.lineTo(u, rnd(9)); x.lineTo(w, h - rnd(60)); for (let u = w; u >= 0; u -= 13) x.lineTo(u, h - rnd(8, i % 2 ? 70 : 22)); x.fill();
  x.fillStyle = i % 3 ? '#efe3c2' : '#1a120c'; x.textAlign = 'center'; x.font = '900 expanded 46px "Flex"'; [['The Wet', 'Matches'], ['Saint', 'Hangover'], ['No Encore', 'for Nora'], ['The Last', 'Bus Home']][i].forEach((s, k) => x.fillText(s, w / 2, 90 + k * 64, w * .88)); x.font = '600 26px "Barlow Condensed"'; x.fillText(['every night, sorry', 'loud. bring ears', 'one night only, again', 'doors never close'][i], w / 2, 206);
  for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(20,12,6,${rnd(.22)})`; x.beginPath(); x.arc(rnd(w), rnd(h), rnd(2, 16), 0, 7); x.fill(); }
});

export function materiaisSujos(M) {
  return { caco: M({ color: 0xa9d8bd, roughness: .08, metalness: .2, emissive: 0x24543a, emissiveIntensity: .5 }), lixo: M({ color: 0x6b5c42, roughness: 1, side: THREE.DoubleSide }), poca: M({ color: 0x4a2206, roughness: .2, metalness: 0, envMapIntensity: .12, transparent: true, opacity: .86, depthWrite: false }), espumaChao: M({ color: 0x9a7f4e, roughness: .9, transparent: true, opacity: .4, depthWrite: false }), saco: M({ color: 0x0b0c0d, roughness: .3 }) };
}
export function suja(o, cena, { garrafa, banqueta, bloco, blocos, X0, X1, Z0, Z1, PORTA }) {
  const vago = (r = .2) => { for (let k = 0; k < 60; k++) { const x = rnd(X0 + .5, X1 - .5), z = rnd(.9, Z1 - .5); if (!blocos.some(b => x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r)) return [x, z]; } return [6, 4]; };
  const LX = X1 - X0, LZ = Z1 - Z0, g = new THREE.Mesh(new THREE.PlaneGeometry(LX, LZ).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: encardido(), transparent: true, roughness: .55, depthWrite: false })); g.position.set((X0 + X1) / 2, .024, (Z0 + Z1) / 2); g.receiveShadow = true; g.renderOrder = 1; cena.add(g);
  const caco = (x, z, n) => { for (let i = 0; i < n; i++) o.poe('caco', new THREE.TetrahedronGeometry(rnd(.012, .035)).scale(1, .3, 1), x + rnd(-.3, .3), .034, z + rnd(-.3, .3), rnd(6), rnd(6), rnd(.5)); };
  for (let i = 0; i < 9; i++) { const [x, z] = vago(.3), r = rnd(.28, .5); o.poe('poca', forma(r), x, .03, z); if (i % 2) { o.poe('espumaChao', forma(r * .4), x + r * .4, .032, z + .1); caco(x + .2, z, 10); } if (i % 3 === 0) o.inclina(x + .1, .055, z, Math.PI / 2, 0, rnd(6.28), () => o.cil('vidro', .055, .04, .17, 0, 0, 0, 12)); }
  for (let i = 0; i < 9; i++) { const [x, z] = vago(.15), k = T.escolhe(['heineken', 'heineken', 'guinness']); o.inclina(x, .05, z, Math.PI / 2, 0, rnd(6.28), () => garrafa(k, 0, 0, 0, 1.15)); }
  { const x = 4.35, z = 4.75; o.inclina(x, .2, z, Math.PI / 2 - .12, 0, .8, () => banqueta(0, 0, .47, 'preto', .19, true)); bloco(x, z, .5, .5); }
  for (let i = 0; i < 60; i++) { const [x, z] = vago(.05); o.poe(i % 9 ? 'lixo' : 'papel', new THREE.PlaneGeometry(rnd(.03, .09), rnd(.03, .08), 2, 2), x, .034, z, -Math.PI / 2 + rnd(-.2, .2), 0, rnd(6)); }
  for (let i = 0; i < 12; i++) { const [x, z] = vago(.1); o.cil(i % 2 ? 'b_guinness' : 'b_heineken', .055, .055, .006, x, .034, z, 18); }
  for (let i = 0; i < 60; i++) o.cil(i % 3 ? 'papel' : 'ouro', .008, .008, .05, PORTA - 3 + rnd(-3, 3), -.025, 7.7 + rnd(1.3), 5, Math.PI / 2, rnd(6)); // bitucas na calçada
  for (const [x, z, r] of [[11.9, 7.9, .42], [12.5, 8.1, .36], [12.2, 8.6, .3]]) o.poe('saco', new THREE.SphereGeometry(r, 12, 9).scale(1, .9, .9), x, r * .7, z);
  // cartazes de show, colados no tijolo
  for (const [i, x, y, z, ry] of [[1, X1 - .02, 2.2, 3.2, -1], [0, X1 - .02, 2.25, 5.6, -1], [3, X1 - .02, 2.1, 6.4, -1], [2, X0 + .02, 2.3, .55, 1]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.7, .93), new THREE.MeshStandardMaterial({ map: cartaz(i), transparent: true, roughness: .95 })); q.position.set(x, y, z); q.rotation.set(0, ry * Math.PI / 2, 0); q.rotateZ(rnd(-.07, .07)); cena.add(q); }
}

// o que se derrama enquanto a pessoa está ali
export class Derrames {
  constructor(cena, mats) { this.cena = cena; this.mats = mats; this.l = []; this.g = Array.from({ length: 4 }, () => forma(.42)); const c = []; this.caco = new THREE.TetrahedronGeometry(.05).scale(1, .3, 1); }
  novo(x, z, vidro = true) { const n = new THREE.Group(), p = new THREE.Mesh(T.escolhe(this.g), this.mats.poca); p.position.y = .036; p.rotation.y = rnd(6); n.add(p); if (vidro) for (let i = 0; i < 11; i++) { const k = new THREE.Mesh(this.caco, this.mats.caco); k.position.set(rnd(-.4, .4), .04, rnd(-.4, .4)); k.rotation.set(rnd(6), rnd(6), 0); k.scale.setScalar(rnd(.4, 1.1)); n.add(k); } n.position.set(x, 0, z); n.scale.setScalar(.1); this.cena.add(n); this.l.push({ n, a: 0 }); if (this.l.length > 12) this.limpa(); }
  limpa() { const d = this.l.shift(); if (d) this.cena.remove(d.n); return d?.n.position; }
  anima(dt) { for (const d of this.l) if (d.a < 1) { d.a = Math.min(1, d.a + dt * 1.6); d.n.scale.setScalar(.1 + .9 * (1 - (1 - d.a) ** 3)); } }
}
export class Fumaca { // névoa baixa que passa pela luz
  constructor(cena) { const m = T.brilho(); this.l = [[8.3, 2.6, .2, 5, 0x2f8f5c, .09], [1.4, 3, -.4, 6, 0x8a6a3a, .06], [2.2, 2.9, 4.4, 6, 0x6e5636, .05]].map(([x, y, z, s, c, o]) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, color: c, opacity: o, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); q.position.set(x, y, z); q.scale.set(s, s * .55, 1); q.userData = { x, o }; cena.add(q); return q; }); }
  anima(t, e) { this.l.forEach((q, i) => { q.position.x = q.userData.x + Math.sin(t * .13 + i * 2) * .9; q.material.opacity = q.userData.o * (.75 + .35 * Math.sin(t * .3 + i)) * (i ? 1 : .6 + e * .7); }); }
}
