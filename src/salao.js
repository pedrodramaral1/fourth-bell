// O prédio e tudo que não se mexe: um salão só. Medidas em metros. Norte = -z (balcão e palco), sul = +z (porta e rua).
import * as THREE from 'three';
import { mergeGeometries } from '../lib/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from '../lib/addons/geometries/RoundedBoxGeometry.js';
import * as T from './texturas.js';
import { fonte, calcula, nivel } from './luz.js';
import { suja, materiaisSujos } from './bagunca.js';
import { cordao } from './fachada.js';
import * as PL from './placas.js';
import * as TV from './tv.js';
const { rnd } = T;

export const X0 = -2, X1 = 11, Z0 = -3, Z1 = 7, ALTO = 4.2;
export const PORTA = 8.1;

// Junta peças por material: centenas de objetos viram poucas chamadas de desenho.
export class Obra {
  constructor(mats) { this.mats = mats; this.lotes = {}; this.base = new THREE.Matrix4(); }
  em(x, y, z, ry, fn) {
    const antes = this.base.clone();
    this.base.multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); fn(); this.base = antes;
  }
  inclina(x, y, z, rx, ry, rz, fn) { const antes = this.base.clone(); this.base.multiply(new THREE.Matrix4().makeRotationY(rz).setPosition(x, y, z)).multiply(new THREE.Matrix4().makeRotationX(rx)); fn(); this.base = antes; }
  poe(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    if (this.mats[mat].userData.metro) uvEmMetros(g, this.mats[mat].userData.metro);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z).premultiply(this.base));
    (this.lotes[mat] ||= []).push(g);
  }
  caixa(mat, w, h, d, x, y, z, r = .015, ry = 0) { this.poe(mat, r ? new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) > .5 && r > .03 ? 2 : 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), x, y, z, 0, ry); }
  cil(mat, r1, r2, h, x, y, z, seg = 20, rx = 0, rz = 0) { this.poe(mat, new THREE.CylinderGeometry(r1, r2, h, seg), x, y, z, rx, 0, rz); }
  torno(mat, perfil, x, y, z, seg = 20) { this.poe(mat, new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(...p)), seg), x, y, z); }
  ergue(cena) {
    for (const [m, l] of Object.entries(this.lotes)) {
      const o = new THREE.Mesh(mergeGeometries(l), this.mats[m]);
      o.receiveShadow = !this.mats[m].userData.luz; o.castShadow = !this.mats[m].transparent && !this.mats[m].userData.luz && !this.mats[m].userData.chao;
      o.name = m; cena.add(o);
    }
  }
}
function uvEmMetros(g, escala) { // veio sempre no comprimento da peça
  g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()).toArray();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), ox = rnd(9), oy = rnd(9);
  for (let i = 0; i < p.count; i += 3) {
    const k = [0, 1, 2].map(e => Math.abs(n.getComponent(i, e) + n.getComponent(i + 1, e) + n.getComponent(i + 2, e)));
    const face = k.indexOf(Math.max(...k)); let [a, b] = [0, 1, 2].filter(e => e !== face); if (s[b] > s[a]) [a, b] = [b, a];
    for (let j = i; j < i + 3; j++) { uv[j * 2] = p.getComponent(j, a) / escala + ox; uv[j * 2 + 1] = p.getComponent(j, b) / escala + oy; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

function materiais() {
  const M = (o, u = {}) => Object.assign(new THREE.MeshStandardMaterial(o), { userData: u });
  const luz = (c, i) => M({ color: 0, emissive: c, emissiveIntensity: i }, { luz: true });
  const mapa = (map, rough = .6, extra = {}, u) => M({ map, roughness: rough, ...extra }, u);
  const m = {
    mogno: mapa(T.madeira([13, 52, 17], [10, 60, 8], 1, 0), .38, {}, { metro: 1.6 }),
    carvalho: mapa(T.madeira([25, 46, 25], [20, 50, 12], 1, 0), .42, {}, { metro: 1.4 }),
    piso: mapa(T.madeira([21, 26, 11], [15, 40, 5], 7), .42, {}, { metro: 1.9, chao: true }),
    verdeNegro: M({ color: 0x0b1611, roughness: .4 }), ouro: M({ color: 0xc8963c, metalness: 1, roughness: .28 }),
    couro: M({ color: 0x4d0d11, roughness: .34 }), couroVerde: M({ color: 0x0e3320, roughness: .4 }), ferro: M({ color: 0x15161a, metalness: .6, roughness: .5 }),
    ceramica: M({ color: 0xe9dfc6, roughness: .3 }), preto: M({ color: 0x0c0b0b, roughness: .5 }), pedra: M({ color: 0x3a3c3b, roughness: .9 }), teto: M({ color: 0x0d1512, roughness: .7 }), reboco: M({ color: 0x0b120f, roughness: 1 }),
    tijolo: mapa(T.tijolo(), .9, {}, { metro: 1.3 }), paredeV: mapa(T.papelParede('#0b1712', '#13281e'), .8, {}, { metro: .75 }), paredeR: mapa(T.papelParede('#4a1114', '#6b1d1d'), .8, {}, { metro: .75 }),
    ladrilho: mapa(T.ladrilho(), .35, {}, { metro: 1.4, chao: true }), parquet: mapa(T.parquet(), .5, {}, { metro: 2.6, chao: true }), rua: mapa(T.paralelepipedo(), .22, { metalness: .15 }, { metro: 3.2, chao: true }),
    calcada: M({ color: 0x2b3030, roughness: .35 }, { chao: true }),
    espelho: M({ color: 0x9fb3a6, metalness: 1, roughness: .12 }), vidro: M({ color: 0x8fb5a6, transparent: true, opacity: .13, roughness: .05, metalness: .1, depthWrite: false }),
    stout: M({ color: 0x140805, roughness: .15 }), lager: M({ color: 0xd98a12, roughness: .12, emissive: 0x7a4200, emissiveIntensity: .5 }), ale: M({ color: 0x7c2508, roughness: .15, emissive: 0x3a0d00, emissiveIntensity: .5 }), espuma: M({ color: 0xf3e3bf, roughness: .8 }),
    marmore: mapa(T.marmore(), .12, { envMapIntensity: 4.5 }, { metro: .9 }), gelo: M({ color: 0xcfeee6, transparent: true, opacity: .5, roughness: .05, envMapIntensity: 5 }),
    vitral: M({ map: null, emissiveIntensity: .4, roughness: .3 }), luzVerde: luz(0x25ff86, 1.5), luzAmbar: luz(0xffb45a, 2), luzQuente: luz(0xffc27a, 2.6), brasa: luz(0xff5a14, 3), papel: M({ color: 0xe6dcc0, roughness: .9 }), planta: M({ color: 0x1d5b31, roughness: .8 }), pelo: M({ color: 0x5f574b, roughness: 1 }),
  };
  Object.assign(m, materiaisSujos(M), { bandeiraV: M({ color: 0x14703f, roughness: .9, side: THREE.DoubleSide }), bandeira: M({ color: 0xc98a2c, roughness: .9, side: THREE.DoubleSide }) }); m.papel.side = m.couro.side = m.espumaChao.side = THREE.DoubleSide;
  m.vitral.map = m.vitral.emissiveMap = T.vitral(); m.vitral.emissive.set(0xffffff); m.vitral.side = THREE.DoubleSide;
  m.verdeNegro.side = THREE.DoubleSide;
  const at = T.atlas(), vid = (c, e, i, r = .08) => M({ color: c, roughness: r, metalness: .1, emissive: e, emissiveIntensity: i, envMapIntensity: 5 }), fb = T.fundoBar(), pan = PL.pano(), pl = PL.placas(), mt = PL.matriculas(); for (let k = 0; k < 3; k++) { const t = PL.tampo(k); m['tampo' + k] = M({ map: t, roughness: .4, envMapIntensity: 2.5 }); }
  Object.assign(m, { rotulos: M({ map: at, roughness: .5, emissiveMap: at, emissive: 0xffffff, emissiveIntensity: .2 }), vVerde: vid(0x06210f, 0x06381a, .4), vAmbar: vid(0x2a1106, 0x3f1a05, .45), vPreto: vid(0x0b0706, 0x1a0b04, .4), vOuro: vid(0x6a300a, 0x7a3808, .55), vClaro: vid(0x2f4a4c, 0x12302f, .4), cobalto: vid(0x0b1a45, 0x12286e, .28), estanho: M({ color: 0x8d9296, metalness: 1, roughness: .32 }),
    balcao: mapa(T.madeira([12, 62, 19], [9, 70, 9], 1, 0), .13, { envMapIntensity: 4 }, { metro: 1.8 }), fundoBar: M({ map: fb, roughness: .3, emissiveMap: fb, emissive: 0xffffff, emissiveIntensity: .95 }), chapaTeto: mapa(PL.chapa(), .34, { metalness: .4, envMapIntensity: 3 }, { metro: 1.9 }), tabua: mapa(PL.tabuas(), .62, {}, { metro: 1.5 }), vermelho: M({ color: 0xb80f12, roughness: .36, emissive: 0x5a0406, emissiveIntensity: .55 }), xadrez: M({ map: PL.xadrez(), metalness: .85, roughness: .34 }), abajur: M({ map: pan, emissiveMap: pan, emissive: 0xffffff, emissiveIntensity: .95, roughness: .9, side: THREE.DoubleSide }), placas: M({ map: pl, emissiveMap: pl, emissive: 0xffffff, emissiveIntensity: .07, roughness: .55, alphaTest: .5 }), matriculas: M({ map: mt, emissiveMap: mt, emissive: 0xffffff, emissiveIntensity: .12, roughness: .5 }), vGrafite: vid(0x0b0d10, 0x101418, .35, .14), nota: M({ map: T.nota(), roughness: .9, side: THREE.DoubleSide }) });
  for (const k in T.marcas) {
    const b = T.redondo(k); m['b_' + k] = M({ map: b, roughness: .5, emissiveMap: b, emissive: 0xffffff, emissiveIntensity: .16 });
  }
  return m;
}

const copos = {};
export function copo(tipo, material) { // pint na mão: uma peça só, com a cor nos vértices
  copos[tipo] ||= mergeGeometries((tipo === 'tequila' ? [[new THREE.CylinderGeometry(.021, .017, .055, 10), .04, 0xffc21a], [new THREE.CylinderGeometry(.024, .022, .018, 10), .075, 0xfff0b0], [new THREE.CylinderGeometry(.018, .019, .014, 10), .006, 0xbfd6cc]] : [[GEO.corpo, .075, { heineken: 0xd98a12, smithwicks: 0x7c2508, verde: 0x17a845 }[tipo] ?? 0x140805], [GEO.espuma, .15, 0xf3e3bf], [GEO.fundo, .008, 0xbfd6cc]]).map(([g, y, c]) => { const q = g.clone().translate(0, y, 0), k = new THREE.Color(c), n = q.attributes.position.count, a = new Float32Array(n * 3); q.deleteAttribute('uv'); for (let i = 0; i < n; i++) k.toArray(a, i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; }));
  return new THREE.Mesh(copos[tipo], material);
}
const GEO = { corpo: new THREE.CylinderGeometry(.041, .031, .13, 14), espuma: new THREE.CylinderGeometry(.043, .042, .024, 14), fundo: new THREE.CylinderGeometry(.034, .036, .016, 12), vidro: new THREE.CylinderGeometry(.046, .034, .17, 12, 1, true) };

export function constroi(cena) {
  const mats = materiais(), o = new Obra(mats), lugares = [], blocos = [], luzes = {}, balanco = [];
  const bloco = (x, z, w, d) => blocos.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  const lugar = (x, z, ry, h, tipo, zona, y = 0) => lugares.push({ x, z, ry, h, tipo, zona, y, dono: null });
  const plano = (mat, w, h, x, y, z, rx = 0, ry = 0) => o.poe(mat, new THREE.PlaneGeometry(w, h), x, y, z, rx, ry);
  const malha = (geo, mat, x, y, z) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); cena.add(q); return q; };
  const ponto = (cor, i, x, y, z, alcance) => { const l = new THREE.PointLight(cor, i, alcance, 1.7); l.position.set(x, y, z); l.userData.base = i; cena.add(l); return l; };

  // ---------- casca: chão, teto e quatro paredes. Não faz sombra, para a luz de cima entrar.
  const casca = new Obra(mats), CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2, LX = X1 - X0, LZ = Z1 - Z0;
  const chao = (mat, w, h, x, z, y = .001) => casca.poe(mat, new THREE.PlaneGeometry(w, h), x, y, z, -Math.PI / 2);
  chao('piso', LX, LZ, CX, CZ); chao('parquet', 5, 4.6, 8.3, 1.65, .008); chao('ladrilho', 3.2, 2.2, PORTA, 5.85, .008); chao('ladrilho', 7.4, 1.6, 1.6, -1.6, .008);
  casca.caixa('rua', 46, .1, 9, 0, -.2, 13.6, 0); casca.caixa('calcada', 46, .16, 1.9, 0, -.12, 8.35, .02);
  casca.poe('chapaTeto', new THREE.PlaneGeometry(LX, LZ), CX, ALTO, CZ, Math.PI / 2);
  for (let i = 0; i < 6; i++) casca.caixa('mogno', .2, .24, LZ, X0 + (i + .5) * LX / 6, ALTO - .12, CZ, .02); casca.caixa('mogno', LX, .18, .2, CX, ALTO - .09, CZ, .02);
  const tap = (w, h, x, z, tex, ry = 0) => { const q = malha(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .95 }), x, .018, z); q.rotation.set(-Math.PI / 2, 0, ry); q.receiveShadow = true; };
  tap(7, 1.3, 1.5, .85, T.tapete(1700, 316, '#4a0d10', '#160708', '#b98a3c', '#235c3a')); tap(3.6, 3, 2.6, 3.5, T.tapete(1024, 853, '#0f3322', '#120607', '#c79a48', '#7c1f1c')); tap(1.5, .8, PORTA, 7.75, T.tapete(500, 270, '#123f2a', '#0b1712', '#d6ae58', '#d6ae58'));
  // cada parede é feita de trechos, no seu próprio eixo, virada para dentro
  const parede = (u0, u1, papel) => { const comp = u1 - u0, m = (u0 + u1) / 2; casca.em(m, 0, 0, 0, () => {
    casca.poe(papel, new THREE.PlaneGeometry(comp, ALTO - 1.3), 0, 1.3 + (ALTO - 1.3) / 2, .002);
    casca.caixa('mogno', comp, 1.2, .06, 0, .6, .03); casca.caixa('mogno', comp, .1, .12, 0, 1.25, .06); casca.caixa('preto', comp, .2, .1, 0, .1, .05);
    for (let i = 0, n = Math.max(1, Math.round(comp / .8)); i < n; i++) { casca.caixa('verdeNegro', comp / n - .22, .72, .05, (i + .5) * comp / n - comp / 2, .68, .055, .02); casca.caixa('mogno', comp / n - .34, .6, .03, (i + .5) * comp / n - comp / 2, .68, .08, .012); }
    casca.caixa('verdeNegro', comp, .3, .2, 0, ALTO - .15, .08); casca.caixa('ouro', comp, .035, .24, 0, ALTO - .32, .1, .01); for (let i = 0; i < comp / .28; i++) casca.caixa('ouro', .09, .07, .07, i * .28 - comp / 2 + .14, ALTO - .39, .1, .01); }); };
  casca.em(CX, 0, Z0, 0, () => parede(-LX / 2, LX / 2, 'paredeV')); casca.em(X0, 0, CZ, Math.PI / 2, () => parede(-LZ / 2, LZ / 2, 'tabua')); casca.em(X1, 0, CZ, -Math.PI / 2, () => parede(-LZ / 2, LZ / 2, 'tijolo'));
  casca.em(0, 0, Z1, Math.PI, () => { parede(-X1, -PORTA - 1, 'paredeV'); parede(-PORTA + 1, -X0, 'paredeV'); casca.poe('paredeV', new THREE.PlaneGeometry(2, ALTO - 2.5), -PORTA, 2.5 + (ALTO - 2.5) / 2, .002); casca.caixa('verdeNegro', 2, .3, .2, -PORTA, ALTO - .15, .08);
    for (const s of [-1, 1]) casca.caixa('mogno', .16, 2.6, .5, -PORTA + s * 1.02, 1.3, -.1, .02); casca.caixa('mogno', 2.3, .2, .5, -PORTA, 2.52, -.1, .02); });
  bloco(CX, Z0 - .2, LX + 1, .7); bloco(X0 - .2, CZ, .6, LZ + 1); bloco(X1 + .2, CZ, .6, LZ + 1); bloco((X0 + PORTA - 1) / 2, Z1 + .1, PORTA - 1 - X0, .5); bloco((X1 + PORTA + 1) / 2, Z1 + .1, X1 - PORTA - 1, .5);
  // janelas para a chuva
  const vidraca = new THREE.MeshStandardMaterial({ map: T.janelaRua(), roughness: .15, emissive: 0xffffff, emissiveIntensity: .8 }); vidraca.emissiveMap = vidraca.map;
  for (const x of [-.2, 4]) { malha(new THREE.PlaneGeometry(2.6, 1.5), vidraca, x, 2.35, Z1 - .02).rotation.y = Math.PI; for (const u of [-1.35, 0, 1.35]) casca.caixa('mogno', .09, 1.66, .1, x + u, 2.35, Z1 - .05); for (const v of [1.57, 2.6, 3.13]) casca.caixa('mogno', 2.8, .09, .1, x, v, Z1 - .05); }

  // ---------- fundo do balcão: três vãos em arco, luz quente atrás, garrafas agrupadas por marca (Long Hall e uma foto)
  const N = Z0 + 7, bx = 1.65, larg = 7.1, pz = z => z + N, vao = larg / 3;
  o.caixa('mogno', larg, 1, .55, bx, .5, pz(-6.68)); o.caixa('balcao', larg + .1, .06, .62, bx, 1.03, pz(-6.66)); bloco(bx, pz(-6.68), larg, .6); for (let i = 0; i < 12; i++) { const x = bx - larg / 2 + (i + .5) * larg / 12; o.caixa('preto', .5, .78, .03, x, .5, pz(-6.395), .02); o.caixa('ouro', .16, .02, .03, x, .72, pz(-6.37), .008); }
  plano('fundoBar', larg, 1.78, bx, 1.95, pz(-6.93)); o.caixa('mogno', larg + .3, .26, .52, bx, 2.98, pz(-6.75)); o.caixa('ouro', larg + .4, .035, .58, bx, 3.13, pz(-6.73), .01); for (let i = 0; i < 46; i++) o.caixa('mogno', .07, .06, .08, bx - larg / 2 + (i + .5) * larg / 46, 2.88, pz(-6.47), .01);
  for (let i = 0; i < 4; i++) { const x = bx - larg / 2 + i * vao; o.caixa('mogno', .24, 1.82, .4, x, 1.96, pz(-6.75)); for (const u of [-.065, 0, .065]) o.cil('balcao', .02, .02, 1.45, x + u, 1.92, pz(-6.545), 8); o.caixa('ouro', .29, .03, .46, x, 2.68, pz(-6.73), .008); o.caixa('mogno', .29, .14, .46, x, 2.78, pz(-6.73)); o.caixa('ouro', .27, .03, .44, x, 1.14, pz(-6.73), .008); o.cil('luzQuente', .035, .05, .09, x, 2.52, pz(-6.46), 10); o.cil('ouro', .02, .02, .08, x, 2.44, pz(-6.48), 8); }
  for (let i = 0; i < 3; i++) { const x = bx - vao + i * vao, m = vao / 2 - .12, arco = new THREE.Shape(); arco.moveTo(-m, .28); arco.lineTo(-m, 0); arco.absellipse(0, 0, m, .24, Math.PI, 0, true); arco.lineTo(m, .28); o.poe('mogno', new THREE.ExtrudeGeometry(arco, { depth: .07, bevelEnabled: false, curveSegments: 24 }), x, 2.6, pz(-6.6)); o.poe('ouro', new THREE.TorusGeometry(1, .012, 5, 30, Math.PI).scale(m, .24, 1), x, 2.6, pz(-6.52)); o.cil('ouro', .05, .05, .03, x, 2.82, pz(-6.52), 16, Math.PI / 2);
    for (const y of [1.5, 1.93, 2.34]) { o.caixa('mogno', vao - .24, .03, .3, x, y, pz(-6.74), .008); o.caixa('luzQuente', vao - .3, .008, .012, x, y - .02, pz(-6.62), 0); o.cil('ouro', .006, .006, vao - .24, x, y + .06, pz(-6.595), 5, 0, Math.PI / 2); } }
  // forma, vidro, altura e raio de cada bebida. As formas são as reais: ombro reto, ombro redondo, bojuda.
  // cada marca com a silhueta que ela tem na prateleira: ombro, bojo, gargalo, tampa e altura do rótulo
  const FORMAS = {
    cerveja: [[.94, 0], [1, .03], [1, .52], [.93, .6], [.55, .74], [.4, .82], [.36, .93], [.42, .935], [.42, .97]],
    longa: [[.95, 0], [1, .025], [1, .56], [.96, .61], [.62, .7], [.4, .76], [.35, .82], [.35, .97]],
    alta: [[.95, 0], [1, .025], [1, .6], [.94, .66], [.7, .71], [.38, .75], [.33, .8], [.33, .97]],
    quadra: [[.95, 0], [1, .02], [1, .6], [.97, .635], [.6, .68], [.38, .71], [.34, .76], [.34, .97]],
    ombro: [[.93, 0], [1, .035], [1, .5], [.97, .56], [.8, .615], [.45, .66], [.34, .7], [.33, .97]],
    bojuda: [[.86, 0], [.98, .04], [1, .16], [.99, .4], [.9, .5], [.62, .59], [.38, .66], [.33, .73], [.33, .97]],
    sino: [[1, 0], [1.02, .03], [.96, .3], [.93, .5], [.84, .58], [.5, .66], [.37, .72], [.35, .97]] };
  // forma, vidro, altura, raio, tampa, altura da tampa, base e altura do rótulo, abertura do rótulo
  const GARRAFAS = {
    guinness: ['cerveja', 'vPreto', .25, .034, 'ouro', .04, .12, .36, 2.7], heineken: ['cerveja', 'vVerde', .25, .033, 'estanho', .04, .14, .32, 2.7], smithwicks: ['cerveja', 'vAmbar', .25, .034, 'ouro', .04, .12, .36, 2.7], kilkenny: ['cerveja', 'vAmbar', .25, .034, 'ouro', .04, .12, .36, 2.7], murphys: ['cerveja', 'vPreto', .25, .034, 'ouro', .04, .12, .36, 2.7],
    jameson: ['longa', 'vVerde', .315, .04, 'verdeNegro', .14, .1, .4, 2.05], bushmills: ['quadra', 'vAmbar', .31, .04, 'preto', .13, .1, .42, 0], tullamore: ['longa', 'vAmbar', .31, .043, 'verdeNegro', .15, .1, .4, 2.05], baileys: ['ombro', 'vPreto', .27, .043, 'ouro', .14, .08, .38, 2.05], redbreast: ['bojuda', 'vAmbar', .3, .047, 'preto', .15, .08, .34, 2.05], powers: ['bojuda', 'vOuro', .315, .044, 'vermelho', .14, .08, .34, 2.05], greenspot: ['ombro', 'vVerde', .31, .042, 'verdeNegro', .16, .1, .36, 2.05], teeling: ['sino', 'vPreto', .3, .046, 'preto', .15, .12, .32, 2.05], paddy: ['alta', 'vOuro', .315, .04, 'preto', .13, .1, .42, 2.05], dingle: ['ombro', 'vClaro', .29, .046, 'couro', .13, .08, .4, 2.05], tequila: ['ombro', 'vOuro', .28, .046, 'couro', .13, .1, .36, 2.05] };
  const garrafa = (k, x, y, z, e = 1.1) => { const [f, v, H, R, tampa, ht, y0, hr, ab] = GARRAFAS[k], h = H * e, r = R * e, quad = f === 'quadra'; const g = new THREE.LatheGeometry([[0, 0], ...FORMAS[f], [0, .97]].map(([a, b]) => new THREE.Vector2(a * r, b * h)), quad ? 24 : 14);
    if (quad) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), d = Math.hypot(a, b); if (d < r * .5) continue; const m = (Math.abs(a / d) ** 5 + Math.abs(b / d) ** 5) ** -.2, q = 1 + (m - 1) * Math.min(1, (d / r - .5) / .4); p.setX(i, a * q); p.setZ(i, b * q); } g.computeVertexNormals(); } o.poe(v, g, x, y, z);
    const topo = y + h * (1 - ht / 2); o.cil(tampa, r * .42, r * .4, h * ht, x, topo, z, 12); if (f !== 'cerveja') { o.cil('ouro', r * .435, r * .425, h * .012, x, y + h * (1 - ht) + .001, z, 12); }
    o.poe('rotulos', T.noAtlas(quad ? new THREE.PlaneGeometry(r * 1.62, h * hr) : new THREE.CylinderGeometry(r * 1.022, r * 1.022, h * hr, 14, 1, true, -ab / 2, ab), k), x, y + h * (y0 + hr / 2), z + (quad ? r * 1.012 : 0)); };
  { const fila = [['jameson', 'powers', 'redbreast', 'greenspot', 'bushmills'], ['teeling', 'tullamore', 'paddy', 'dingle', 'baileys'], ['bushmills', 'jameson', 'teeling', 'powers', 'tullamore'], ['heineken', 'guinness', 'kilkenny', 'murphys', 'smithwicks']], ys = [1.06, 1.515, 1.945, 2.355];
    for (let a = 0; a < 3; a++) for (let j = 0; j < 4; j++) for (let n = 0; n < 18; n++) { const u = (n - 8.5) / 8.5; if (j === 3 && Math.abs(u) > .82) continue; garrafa(fila[j][(Math.floor(n / 3) + a * 2) % 5], bx - vao + a * vao + (n - 8.5) * .115, ys[j], pz(-6.72) + (n % 2 ? .012 : -.012), j === 3 ? .92 : 1.12); } }
  for (const s of [0, 1]) o.poe('matriculas', new THREE.PlaneGeometry(3.45, .2), bx - 1.76 + s * 3.52, 2.985, pz(-6.483));
  const tonel = (x, y, z, r, c, deitado) => { const p = [[r * .8, 0], [r * .93, c * .22], [r, c * .5], [r * .93, c * .78], [r * .8, c]], f = o.poe.bind(o), giraX = deitado ? Math.PI / 2 : 0, em = (m, g, d) => f(m, g, x, y + (deitado ? 0 : d), z + (deitado ? d - c / 2 : 0), giraX); em('carvalho', new THREE.LatheGeometry(p.map(v => new THREE.Vector2(...v)), 26), 0); for (const [u, q] of [[.1, .87], [.27, .955], [.73, .955], [.9, .87]]) em('ferro', new THREE.CylinderGeometry(r * q + .008, r * q + .008, .035, 26, 1, true), c * u); for (const u of [.03, .97]) em('mogno', new THREE.CylinderGeometry(r * .8, r * .8, .012, 26), c * u); };
  for (const [x, k] of [[-.62, 'guinness'], [3.93, 'jameson']]) { tonel(x, 3.47, pz(-6.72), .3, .52, true); o.cil('b_' + k, .2, .2, .012, x, 3.47, pz(-6.455), 28, Math.PI / 2); o.caixa('mogno', .5, .06, .4, x, 3.17, pz(-6.72)); }
  for (let i = 0; i < 16; i++) { const x = bx - 3.3 + i * .44; o.torno('estanho', [[.036, 0], [.042, .01], [.036, .1], [.04, .115]], x, 2.66, pz(-6.4), 12); o.poe('estanho', new THREE.TorusGeometry(.028, .006, 5, 12), x + .05, 2.715, pz(-6.4)); o.cil('ouro', .004, .004, .09, x, 2.82, pz(-6.4), 4); }

  // ---------- balcão: mogno polido, painéis, ganchos de latão e a régua de torneiras
  const cx = 1.45, cl = 6.7, cz = pz(-4.45);
  o.caixa('mogno', cl, 1.02, .55, cx, .51, cz); o.caixa('balcao', cl + .2, .085, .84, cx, 1.08, cz + .02, .04); o.caixa('ouro', cl + .14, .018, .02, cx, 1.022, cz + .4, .006); bloco(cx, cz, cl + .1, .82);
  for (let i = 0; i < 9; i++) { const x = cx - cl / 2 + (i + .5) * cl / 9; o.caixa('preto', .6, .68, .03, x, .58, cz + .28, .02); o.caixa('balcao', .5, .58, .035, x, .58, cz + .3, .03); o.caixa('mogno', .38, .46, .03, x, .58, cz + .325, .025); const y = x - cl / 18; o.caixa('balcao', .09, .82, .07, y, .56, cz + .3, .02); o.caixa('mogno', .13, .16, .15, y, .95, cz + .34, .03); o.poe('ouro', new THREE.TorusGeometry(.028, .007, 5, 12, 4.2), x, .9, cz + .345, 0, Math.PI / 2); }
  o.cil('ouro', .028, .028, cl, cx, .2, cz + .5, 12, 0, Math.PI / 2); for (let i = 0; i < 5; i++) o.caixa('ouro', .03, .2, .2, cx - cl / 2 + .3 + i * 1.5, .16, cz + .4);
  { const x = cx + cl / 2 + .02; o.caixa('mogno', .16, 1.15, .95, x, 1.65, cz); o.caixa('vitral', .18, .72, .62, x, 1.7, cz, 0); o.caixa('ouro', .24, .05, 1.05, x, 2.24, cz); o.caixa('mogno', .2, .14, .8, x, 2.33, cz); }
  { const x0 = -.95, n = 11, p = .25, m = x0 + (n - 1) * p / 2; o.caixa('preto', n * p + .08, .3, .15, m, 1.4, cz - .1, .06); o.caixa('ouro', n * p + .1, .02, .17, m, 1.56, cz - .1, .008); o.caixa('luzVerde', n * p, .012, .012, m, 1.245, cz - .022, 0); for (const u of [-1.1, 0, 1.1]) o.caixa('preto', .12, .16, .12, m + u, 1.19, cz - .1, .02); o.caixa('estanho', n * p, .014, .22, m, 1.13, cz - .26);
    ['guinness', 'heineken', 'smithwicks', 'guinness', 'jameson', 'guinness', 'heineken', 'bushmills', 'smithwicks', 'guinness', 'heineken'].forEach((k, i) => { const x = x0 + i * p; o.poe('b_' + k, new THREE.CylinderGeometry(.092, .092, .03, 24).rotateY(Math.PI / 2), x, 1.4, cz - .015, Math.PI / 2); o.poe('ouro', new THREE.TorusGeometry(.094, .009, 6, 24), x, 1.4, cz); o.cil('ouro', .012, .014, .11, x, 1.32, cz - .2, 8); o.cil('preto', .014, .02, .17, x, 1.63, cz - .16, 10, -.25); }); }
  { const x = 3.42; o.torno('ouro', [[.1, 0], [.09, .03], [.045, .07], [.038, .3], [.06, .36], [.05, .42], [.0, .46]], x, 1.12, cz - .08, 18); o.caixa('ouro', .34, .06, .07, x, 1.45, cz - .08, .03); o.poe('b_guinness', new THREE.CylinderGeometry(.13, .13, .03, 28).rotateY(Math.PI / 2), x, 1.7, cz - .06, Math.PI / 2 - .08); o.poe('ouro', new THREE.TorusGeometry(.132, .013, 8, 28), x, 1.7, cz - .058, -.08); for (const u of [-.13, .13]) { o.cil('preto', .017, .013, .15, x + u, 1.55, cz - .08, 10); o.cil('ouro', .011, .011, .09, x + u, 1.4, cz - .15, 8); } }
  const pint = (k, x, y, z) => { const l = k === 'heineken' ? 'lager' : k === 'smithwicks' ? 'ale' : 'stout'; o.poe(l, GEO.corpo, x, y + .075, z); o.poe('espuma', GEO.espuma, x, y + .15, z); o.poe('vidro', GEO.vidro, x, y + .085, z); };
  const bolacha = (k, x, y, z) => o.cil('b_' + k, .058, .058, .006, x, y + .004, z, 20);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3 - i % 2; j++) o.torno('cobalto', [[.03, 0], [.04, .09], [.037, .09], [.028, .008]], 3.78 + (i % 3) * .1, 1.125 + j * .05, cz - .24 + Math.floor(i / 3) * .1, 12); for (const x of [-1.3, .4, 2.3]) o.caixa('preto', .56, .012, .22, x, 1.128, cz + .25, .004);
  o.cil('ouro', .19, .19, .012, 2.62, 1.13, cz + .14, 28); pint('guinness', 2.55, 1.135, cz + .12); pint('heineken', 2.7, 1.135, cz + .17); pint('guinness', -1.62, 1.125, cz + .16); pint('smithwicks', .95, 1.125, cz + .2);
  // taças de cabeça para baixo, num trilho de latão sobre o balcão
  for (const d of [-.12, .12]) o.cil('ouro', .01, .01, 5.6, 1.2, 2.56, cz - .42 + d, 8, 0, Math.PI / 2); for (const x of [-1.4, .4, 2.1, 3.8]) o.cil('ouro', .008, .008, ALTO - 2.56, x, (ALTO + 2.56) / 2, cz - .42, 6);
  for (let i = 0; i < 40; i++) o.torno(i % 9 === 4 ? 'cobalto' : 'vidro', [[.036, .15], [.036, .146], [.005, .14], [.005, .08], [.03, .06], [.04, .03], [.034, 0]], -1.5 + Math.floor(i / 2) * .28, 2.4, cz - .42 + (i % 2 ? .12 : -.12), 10);
  // o currach, barco de ripas do oeste da Irlanda, pendurado no teto
  o.em(1.6, 3.42, .5, .12, () => { const L = 1.75, larguraB = u => .42 * Math.pow(1 - Math.pow(Math.abs(u), 2.6), .7), f = u => -.3 * Math.pow(1 - u * u * .75, .8) + Math.max(0, u) ** 4 * .22; for (let i = -6; i <= 6; i++) { const u = i / 6.6, w = larguraB(u), h = f(u); o.poe('carvalho', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[u * L, .12 + u * u * .14, -w], [u * L, h * .7, -w * .8], [u * L, h, 0], [u * L, h * .7, w * .8], [u * L, .12 + u * u * .14, w]].map(v => new THREE.Vector3(...v))), 14, .013, 5)); }
    for (let k = -4; k <= 4; k++) { const a = k / 4, pts = []; for (let i = -8; i <= 8; i++) { const u = i / 8, w = larguraB(u * .985), h = f(u), q = Math.abs(a); pts.push(new THREE.Vector3(u * L, h + (.12 + u * u * .14 - h) * q ** 2.4, w * Math.sign(a) * Math.pow(q, .8))); } o.poe(Math.abs(k) === 4 ? 'balcao' : 'carvalho', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, Math.abs(k) === 4 ? .022 : .009, 5)); } for (const u of [-1.1, 1.1]) o.cil('ouro', .005, .005, .7, u, .45, 0, 4); });
  const quadroNegro = (l, w, x, y, z, ry, rx = 0) => { const t = T.lousa(l), q = malha(new THREE.PlaneGeometry(w, w * .75), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .5, roughness: .9 }), x, y, z); q.rotation.set(rx, ry, 0, 'YXZ'); o.em(x, y, z, ry, () => o.poe('mogno', new THREE.BoxGeometry(w + .07, w * .75 + .07, .03), 0, -.02 * Math.sin(rx), -.024, rx)); };
  quadroNegro([['Cocktails', '#ff6fc0'], ['Irish Mule 9', '#ffe08a'], ['Emerald Sour 10', '#7dffb9'], ['Black Velvet 9', '#f3f7f1'], ['Baby Stout 5', '#7fdcff']], .78, -1.45, 3.62, pz(-6.8), 0); quadroNegro([['Tonight', '#7dffb9'], ['Stew 12', '#f3f7f1'], ['Oysters 14', '#ffe08a'], ['Toasties 6', '#ff6fc0'], ['Regrets free', '#7fdcff']], .78, 4.75, 3.62, pz(-6.8), 0);
  const banqueta = (x, z, h = .76, mat = 'couro', r = .19, caida) => {
    o.torno(mat, [[r * .95, 0], [r * 1.02, .03], [r, .07], [r * .75, .105], [0, .115]], x, h - .1, z, 22); o.cil('ouro', r * 1.0, r * 1.0, .02, x, h - .1, z, 22);
    for (let k = 0; k < 4; k++) { const a = k * 1.571 + .785; o.poe('mogno', new THREE.CylinderGeometry(.018, .023, h - .1, 8), x + Math.cos(a) * r * .8, (h - .1) / 2, z + Math.sin(a) * r * .8, Math.sin(a) * -.09, 0, Math.cos(a) * .09); }
    if (h > .6) o.poe('ouro', new THREE.TorusGeometry(r * .92, .011, 6, 24), x, .27, z, Math.PI / 2); if (!caida) bloco(x, z, .3, .3); };
  for (let i = 0; i < 7; i++) { const x = -1.35 + i * .93; banqueta(x, cz + .85); lugar(x, cz + .85, Math.PI, .76, 'balcao', 'balcao'); }

  // ---------- sino, na ponta do balcão
  const sino = new THREE.Group(), sx = 4.45;
  o.cil('ouro', .09, .12, .05, sx, 1.14, cz); o.cil('ouro', .025, .025, 1.2, sx, 1.72, cz); o.caixa('ouro', .42, .04, .05, sx - .17, 2.31, cz); o.poe('ouro', new THREE.SphereGeometry(.05, 12, 8), sx, 2.36, cz);
  const mSino = new THREE.MeshStandardMaterial({ color: 0xf0b545, metalness: 1, roughness: .16, emissive: 0x6a3d05, emissiveIntensity: .5, side: THREE.DoubleSide });
  const cS = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.06, -.005], [.11, -.05], [.13, -.16], [.16, -.25], [.225, -.32], [.23, -.34], [.2, -.33]].map(p => new THREE.Vector2(...p)), 32), mSino);
  const bad = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), mats.ferro); bad.position.y = -.33; const corda = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .3, 8), mats.couro); corda.position.y = -.5;
  sino.add(cS, bad, corda); sino.position.set(sx - .34, 2.28, cz); cS.castShadow = true; cena.add(sino);
  const placa = (k, x, y, r) => { const q = malha(new THREE.CylinderGeometry(r, r, .12, 40), [mats.ouro, new THREE.MeshStandardMaterial({ map: mats['b_' + k].map, emissiveMap: mats['b_' + k].map, emissive: 0xffffff, emissiveIntensity: .22, roughness: .4 }), mats.preto], x, y, pz(-6.82)); q.rotation.set(Math.PI / 2, Math.PI / 2, 0); };
  placa('guinness', bx - larg / 4.4, 3.66, .4); placa('heineken', bx + larg / 4.4, 3.66, .4);
  const rel = new THREE.Group(); rel.position.set(bx, 3.64, pz(-6.78));
  const face = new THREE.Mesh(new THREE.CircleGeometry(.4, 40), new THREE.MeshStandardMaterial({ map: T.mostrador(), emissive: 0xffe9b8, emissiveIntensity: .32 })); face.material.emissiveMap = face.material.map; face.position.z = .06;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(.42, .055, 12, 40), mats.ouro); aro.position.z = .05;
  const pont = (w, h) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, .015).translate(0, h / 2 - .04, 0), mats.preto); g.position.z = .085; rel.add(g); return g; };
  rel.add(face, aro); const hora = pont(.045, .23), minuto = pont(.028, .34); cena.add(rel);

  // ---------- bancos e mesas
  const banco = (comp, x, z, ry, mat, n, zona, costas = 1.1) => {
    o.em(x, 0, z, ry, () => {
      o.caixa('mogno', comp, .34, .5, 0, .17, 0); o.caixa(mat, comp - .04, .13, .54, 0, .4, .02, .05); o.caixa('mogno', comp, costas, .1, 0, costas / 2, -.27); o.caixa('mogno', comp + .06, .06, .16, 0, costas + .02, -.27);
      const k = Math.round(comp / .42); for (let i = 0; i < k; i++) { o.caixa(mat, comp / k - .015, costas - .52, .12, (i + .5) * comp / k - comp / 2, .47 + (costas - .52) / 2, -.18, .05); o.poe('ouro', new THREE.SphereGeometry(.014, 6, 5), (i + .5) * comp / k - comp / 2, .47 + (costas - .52) * .6, -.115); } });
    for (let i = 0; i < n; i++) { const u = (i + .5) * comp / n - comp / 2; lugar(x + Math.cos(ry) * u + Math.sin(ry) * .08, z - Math.sin(ry) * u + Math.cos(ry) * .08, ry, .45, 'banco', zona); }
    const c = Math.abs(Math.cos(ry)) > .5; bloco(x, z, c ? comp : .6, c ? .6 : comp); };
  const mesa = (x, z, r, h, marcasNaMesa, emblema = 1, gira0 = 0) => {
    const g = new THREE.CylinderGeometry(r + .004, r + .004, .062, 44, 1, true), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * Math.round(r * 24)); o.poe('xadrez', g, x, h - .006, z); o.poe('tampo' + emblema, new THREE.CircleGeometry(r, 44), x, h + .025, z, -Math.PI / 2, 0, gira0); o.cil('preto', r * .98, r * .98, .02, x, h - .03, z, 32); o.torno('ferro', [[.24, 0], [.22, .04], [.06, .09], [.04, h * .5], [.07, h - .1], [.16, h - .03]], x, 0, z, 16); bloco(x, z, r * 1.5, r * 1.5);
    marcasNaMesa.forEach((k, i) => { const a = i * 6.283 / marcasNaMesa.length + rnd(.5), q = r * .62; bolacha(k, x + Math.cos(a) * q, h + .025, z + Math.sin(a) * q); if (rnd() < .75) pint(k, x + Math.cos(a) * q, h + .03, z + Math.sin(a) * q); });
    for (let i = 0; i < 3; i++) { const a = rnd(6.28), q = rnd(r * .2, r * .8); i ? o.cil('vidro', .046, .034, .17, x + Math.cos(a) * q, h + .11, z + Math.sin(a) * q, 12) : garrafa('heineken', x + Math.cos(a) * q, h + .025, z + Math.sin(a) * q, 1.05); }
    o.cil('vidro', .035, .035, .07, x, h + .06, z, 12); o.cil('luzAmbar', .012, .016, .05, x, h + .055, z, 8); };
  const roda = (x, z, r, n, giro, m, emblema) => { mesa(x, z, r, .72, m, emblema); for (let i = 0; i < n; i++) { const a = giro + i * 6.283 / n, q = r + .34; banqueta(x + Math.sin(a) * q, z + Math.cos(a) * q, .47, 'preto', .2); o.em(x + Math.sin(a) * (q + .02), 0, z + Math.cos(a) * (q + .02), a, () => { o.poe('preto', new THREE.CylinderGeometry(.235, .22, .3, 18, 1, true, -1.15, 2.3), 0, .68, 0); o.poe('ferro', new THREE.TorusGeometry(.235, .012, 6, 18, 2.3).rotateX(Math.PI / 2).rotateY(-1.571 + 1.15), 0, .83, 0); }); lugar(x + Math.sin(a) * q, z + Math.cos(a) * q, a + Math.PI, .47, 'banco', 'mesas'); } };
  banco(3.9, X0 + .36, 3.7, Math.PI / 2, 'couro', 4, 'mesas', 1.25); mesa(-.85, 2.8, .42, .72, ['guinness', 'guinness', 'heineken'], 1, .4); mesa(-.85, 4.6, .42, .72, ['guinness', 'smithwicks', 'heineken'], 2, 1.2);
  banco(4.4, 2.4, Z1 - .38, Math.PI, 'couroVerde', 5, 'mesas', 1.15); mesa(1.5, 5.7, .42, .72, ['heineken', 'guinness', 'guinness'], 2, 2); mesa(3.4, 5.7, .42, .72, ['guinness', 'heineken'], 1, 2.6);
  roda(2.5, 3.4, .74, 5, .2, ['guinness', 'guinness', 'heineken', 'guinness', 'smithwicks'], 0);
  const barril = (x, z, k) => { o.torno('carvalho', [[.27, 0], [.33, .25], [.36, .5], [.33, .78], [.28, 1.02]], x, 0, z, 24); for (const [y, r] of [[.12, .305], [.32, .35], [.7, .35], [.92, .305]]) o.poe('ferro', new THREE.TorusGeometry(r, .016, 6, 28), x, y, z, Math.PI / 2); o.cil('b_' + k, .4, .4, .045, x, 1.04, z, 32); bloco(x, z, .7, .7); for (let i = 0; i < 2; i++) pint(k, x + (i ? .2 : -.16), 1.065, z + (i ? .14 : -.2)); };
  for (const [x, z, k] of [[5.2, 2.5, 'guinness'], [5.65, 5.2, 'heineken']]) { barril(x, z, k); for (const a of [2.2, -2.1, .1]) lugares.push({ x: x + Math.sin(a) * .62, z: z + Math.cos(a) * .62, ry: a + Math.PI, h: 0, tipo: 'pe', zona: 'mesas', dono: null }); }
  // o cão da casa, no melhor lugar
  const cao = new THREE.Vector3(10.1, .2, 6.1); o.em(cao.x, .02, cao.z, .5, () => { o.caixa('couro', 1.5, .07, .85, 0, .03, .08, .03); const e = (rx, ry, rz, x, y, z, a = 0) => o.poe('pelo', new THREE.SphereGeometry(1, 16, 12).scale(rx, ry, rz), x, y + .05, z, 0, a); e(.42, .15, .2, 0, .14, 0); e(.2, .14, .19, .3, .14, .03); e(.13, .1, .12, -.5, .13, .14, .4); e(.12, .055, .06, -.62, .1, .22, .7); e(.05, .02, .08, -.46, .2, .2); e(.26, .045, .05, -.16, .05, .27, .15); e(.24, .045, .05, .26, .05, .28, -.2); e(.3, .025, .025, .56, .05, .12, .6); }); bloco(cao.x, cao.z, 1.3, .8);
  const chapeu = new THREE.Group(); { const p = new THREE.Mesh(new THREE.LatheGeometry([[0, .13], [.09, .13], [.1, .1], [.105, .02], [.18, .0], [.185, -.012], [0, -.012]].reverse().map(p => new THREE.Vector2(...p)), 24), mats.preto), f = new THREE.Mesh(new THREE.CylinderGeometry(.108, .109, .025, 24, 1, true), mats.luzVerde); f.position.y = .035; chapeu.add(p, f); chapeu.position.set(9.62, .34, 6.46); chapeu.rotation.z = .2; cena.add(chapeu); }

  // ---------- jukebox: a próxima música sai daqui
  const JUKE = new THREE.Vector3(X1 - .42, 1.1, 4.35); o.em(X1 - .33, 0, 4.35, -Math.PI / 2, () => { o.caixa('mogno', .95, 1.05, .55, 0, .53, 0, .04); o.poe('mogno', new THREE.CylinderGeometry(.475, .475, .55, 32, 1, false, -Math.PI / 2, Math.PI), 0, 1.05, 0, Math.PI / 2, 0, 0);
    for (const [r, m] of [[.44, 'luzVerde'], [.38, 'luzAmbar'], [.33, 'luzVerde']]) o.poe(m, new THREE.TorusGeometry(r, .013, 6, 40, Math.PI), 0, 1.05, .285); for (const s of [-1, 1]) { o.caixa('luzVerde', .026, .85, .026, s * .44, .62, .285, 0); o.caixa('luzAmbar', .026, .85, .026, s * .38, .62, .285, 0); }
    o.caixa('preto', .6, .38, .03, 0, 1.02, .275); for (let i = 0; i < 12; i++) o.caixa(i % 3 ? 'papel' : 'luzAmbar', .16, .035, .01, -.19 + (i % 3) * .19, 1.15 - Math.floor(i / 3) * .07, .295, 0); for (let i = 0; i < 9; i++) o.caixa('ouro', .02, .5, .03, -.26 + i * .065, .47, .28, .005); }); bloco(X1 - .33, 4.35, .6, 1);

  // ---------- palco do DJ
  o.caixa('preto', 4.9, .22, 2.1, 8.35, .11, pz(-5.85)); o.caixa('luzVerde', 4.9, .03, .02, 8.35, .1, pz(-4.79), 0); bloco(8.35, pz(-5.8), 5, 2.2);
  o.em(8.35, .22, pz(-5.15), 0, () => {
    // mesa escultural: frente canelada de mármore verde, filete de latão em cada gomo, tampo de pedra e luz por baixo dele
    const plano2 = (a, b, k = 3.4) => { const l = []; for (let i = 0; i <= 120; i++) { const t = -.32 + i / 120 * (Math.PI + .64), c = Math.cos(t), s = Math.sin(t); l.push([a * Math.sign(c) * Math.abs(c) ** (2 / k), b * Math.sign(s) * Math.abs(s) ** (2 / k)]); } return l; }, forma = (a, b) => { const f = new THREE.Shape(), l = plano2(a, b); f.moveTo(...l[0]); l.slice(1).forEach(p => f.lineTo(...p)); f.closePath(); return f; }, chapa = (m, a, b, y, d, bis = 0) => o.poe(m, new THREE.ExtrudeGeometry(forma(a, b), { depth: d - bis * 2, bevelEnabled: bis > 0, bevelSize: bis, bevelThickness: bis, bevelSegments: 2 }).rotateX(-Math.PI / 2).scale(1, 1, -1).translate(0, bis, 0), 0, y, 0);
    const arco = plano2(1.27, .3), dist = [0]; for (let i = 1; i < arco.length; i++) dist.push(dist[i - 1] + Math.hypot(arco[i][0] - arco[i - 1][0], arco[i][1] - arco[i - 1][1])); const NG = 46; for (let n = 0; n < NG; n++) { const em = q => { let k = 0; while (k < dist.length - 2 && dist[k + 1] < q) k++; const u = (q - dist[k]) / (dist[k + 1] - dist[k]); return [0, 1].map(e => arco[k][e] + (arco[k + 1][e] - arco[k][e]) * u); }, L = dist.at(-1) / NG, [x, z] = em((n + .5) * L), [x2, z2] = em(n * L); o.poe('marmore', new THREE.CylinderGeometry(L * .52, L * .52, .8, 10), x, .5, z); if (n) o.poe('ouro', new THREE.CylinderGeometry(.0055, .0055, .8, 6), x2 * 1.018, .5, z2 * 1.05); }
    chapa('preto', 1.24, .28, .02, .9); chapa('ouro', 1.31, .345, 0, .1, .01); chapa('ouro', 1.3, .335, .895, .03, .004); chapa('luzQuente', 1.305, .34, .93, .012); chapa('marmore', 1.35, .385, .955, .07, .012);
    { const M = [[.21, 'ouro', .03], [.19, 'verdeNegro', .036]]; for (const [r, m, d] of M) o.cil(m, r, r, d, 0, .5, .335, 40, Math.PI / 2); const f = new THREE.Shape(); f.moveTo(0, .008); f.bezierCurveTo(-.015, .05, -.1, .065, -.08, .125); f.bezierCurveTo(-.065, .165, -.02, .16, 0, .125); f.bezierCurveTo(.02, .16, .065, .165, .08, .125); f.bezierCurveTo(.1, .065, .015, .05, 0, .008); for (let k = 0; k < 3; k++) o.poe('ouro', new THREE.ExtrudeGeometry(f, { depth: .008, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }).rotateZ(k * 2.094), 0, .5, .355); }
    // bebida na mesa: balde de latão com gelo e garrafa, doses em bandeja, uísque servido e as pints de quem passou
    o.torno('ouro', [[.0, 0], [.075, 0], [.085, .02], [.1, .16], [.108, .165], [.1, .172], [.094, .16], [.08, .03], [0, .03]], 1.13, 1.03, -.02, 28); for (const s of [-1, 1]) o.poe('ouro', new THREE.TorusGeometry(.022, .005, 6, 14), 1.13 + s * .115, 1.15, -.02); for (let i = 0; i < 16; i++) o.caixa('gelo', .034, .034, .034, 1.13 + rnd(-.06, .06), 1.165 + rnd(.02), -.02 + rnd(-.06, .06), .006, rnd(3));
    o.inclina(1.115, 1.09, -.02, .1, 0, 0, () => garrafa('jameson', 0, 0, 0, 1.05)); garrafa('redbreast', 1.0, 1.03, .2, 1.05);
    o.cil('ouro', .135, .135, .008, -1.13, 1.034, .03, 32); o.poe('ouro', new THREE.TorusGeometry(.135, .006, 6, 36), -1.13, 1.04, .03, Math.PI / 2); for (let i = 0; i < 6; i++) { const a = i * 1.047, x = -1.13 + Math.cos(a) * .085, z = .03 + Math.sin(a) * .085; o.cil('vidro', .021, .016, .06, x, 1.068, z, 12); o.cil('lager', .018, .015, .04, x, 1.06, z, 12); }
    for (const [x, z] of [[-.36, .2], [.37, .2], [.3, -.2]]) { o.cil('vidro', .04, .036, .085, x, 1.073, z, 18); o.cil('ale', .036, .034, .034, x, 1.049, z, 18); o.caixa('gelo', .03, .03, .03, x, 1.07, z, .005, x * 9); }
    for (const u of [-.72, .72]) { o.caixa('preto', .56, .07, .5, u, 1.065, 0); o.cil('ferro', .2, .2, .02, u, 1.11, 0, 32); o.cil('ouro', .03, .03, .02, u, 1.125, 0); } o.caixa('ferro', .5, .09, .5, 0, 1.075, 0); for (let i = 0; i < 12; i++) o.cil(i % 4 ? 'ouro' : 'brasa', .014, .014, .03, -.15 + (i % 4) * .1, 1.13, -.14 + Math.floor(i / 4) * .13, 8); });
  o.em(8.35, .22, pz(-5.15), 0, () => { for (const u of [-.72, .72]) { o.poe('brasa', new THREE.TorusGeometry(.205, .006, 6, 36), u, 1.122, 0, Math.PI / 2); for (let i = 0; i < 4; i++) o.caixa(i % 2 ? 'brasa' : 'luzAmbar', .035, .012, .035, u - .09 + i * .06, 1.105, -.215, 0); } o.caixa('brasa', .3, .012, .06, 0, 1.125, .19, 0); }); fonte(2, 5, 8.35, 1.3, pz(-5.5));
  const discos = [-.72, .72].map((u, i) => { const d = malha(new THREE.CircleGeometry(.075, 24), mats[i ? 'b_heineken' : 'b_guinness'], 8.35 + u, 1.345, pz(-5.15)); d.rotation.x = -Math.PI / 2; return d; });
  const cones = []; for (const x of [6.25, 10.45]) { const zc = x < 7 ? -6.2 : -5.7; o.caixa('preto', .62, 1.5, .5, x, .97, pz(zc), .03); for (const [y, r] of [[.65, .22], [1.2, .22], [1.56, .08]]) { o.poe('ferro', new THREE.TorusGeometry(r, .018, 8, 28), x, y, pz(zc + .26)); o.poe('luzVerde', new THREE.TorusGeometry(r + .022, .005, 5, 28), x, y, pz(zc + .262)); const c = new THREE.Mesh(new THREE.LatheGeometry([[0, .035], [r * .3, .03], [r * .36, -.02], [r * .92, .012], [r, 0]].map(v => new THREE.Vector2(...v)), 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: .45, metalness: .3, side: THREE.DoubleSide })); c.position.set(x, y, pz(zc + .262)); cena.add(c); cones.push(c); } }
  { // vidro curvo em volta da mesa: nasce no tampo, acompanha a pedra e termina num corrimão de latão
    const L = []; for (let i = 0; i <= 96; i++) { const t = -.3 + i / 96 * (Math.PI + .6), c = Math.cos(t), s = Math.sin(t); L.push([8.35 + 1.33 * Math.sign(c) * Math.abs(c) ** (2 / 3.4), pz(-5.15) + .365 * Math.sign(s) * Math.abs(s) ** (2 / 3.4)]); } const y0 = 1.25, hv = .27, P = [], U = [], I = []; L.forEach(([x, z], i) => { P.push(x, y0, z, x, y0 + hv, z); U.push(i / 32, 0, i / 32, 1); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const rf = T.tela(512, 128, (x, w, h) => { for (const [a, l, q] of [[60, 70, .34], [150, 14, .24], [340, 100, .22], [470, 10, .3]]) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(225,255,240,${q})`); g.addColorStop(1, 'rgba(225,255,240,.03)'); x.fillStyle = g; x.beginPath(); x.moveTo(a + 30, 0); x.lineTo(a + 30 + l, 0); x.lineTo(a + l, h); x.lineTo(a, h); x.fill(); } }); rf.wrapS = THREE.RepeatWrapping;
    for (const m of [new THREE.MeshStandardMaterial({ color: 0x9fe8c4, transparent: true, opacity: .1, roughness: .02, metalness: .3, envMapIntensity: 9, side: THREE.DoubleSide, depthWrite: false }), new THREE.MeshBasicMaterial({ map: rf, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false })]) { const q = new THREE.Mesh(g, m); q.renderOrder = 6; cena.add(q); }
    const cv = y => new THREE.CatmullRomCurve3(L.filter((_, i) => i % 2 === 0).map(([x, z]) => new THREE.Vector3(x, y, z))); o.poe('ouro', new THREE.TubeGeometry(cv(y0 + hv), 120, .013, 8), 0, 0, 0); o.poe('luzVerde', new THREE.TubeGeometry(cv(y0 + .006), 120, .004, 5), 0, 0, 0); for (const i of [0, 20, 38, 58, 76, 96]) { o.cil('ouro', .009, .009, hv, L[i][0], y0 + hv / 2, L[i][1], 8); o.poe('ouro', new THREE.SphereGeometry(.02, 12, 8), L[i][0], y0 + hv + .004, L[i][1]); } }
  const TELA = { x: 8.35, y: 2.75, w: 4.16, h: 2.34, z: pz(-6.64) };
  { // moldura curva: bisel preto que afunda na imagem, trança celta em ouro velho e um fio de luz que lava a parede
    const t = T.tranca(); t.wrapS = THREE.RepeatWrapping; const em = (g, m, z = 0) => { const q = malha(g, m, TELA.x, TELA.y, TELA.z + z); return q; }, pr = new THREE.MeshStandardMaterial({ color: 0x050706, roughness: .22, metalness: .4, envMapIntensity: 3, side: THREE.DoubleSide }), tr = new THREE.MeshStandardMaterial({ map: t, roughness: .36, metalness: .45, emissiveMap: t, emissive: 0xffd48a, emissiveIntensity: .2, side: THREE.DoubleSide }), lz = new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, 1.5, .75), side: THREE.DoubleSide });
    em(TV.faixa(TELA.w, TELA.h, -.012, .055, -.01, .07), pr); em(TV.faixa(TELA.w, TELA.h, .055, .19, .07, .055, 34), tr); em(TV.faixa(TELA.w, TELA.h, .19, .215, .055, -.06), mats.ouro); em(TV.faixa(TELA.w, TELA.h, .05, .06, .075, .075), mats.ouro); em(TV.faixa(TELA.w, TELA.h, .205, .23, -.06, -.06), lz); em(TV.faixa(TELA.w, TELA.h, .2, .2, -.06, -.36), pr);
    o.caixa('preto', TELA.w * .7, TELA.h * .8, .1, TELA.x, TELA.y, TELA.z - .1); }

  // toldo do Nova York ao lado da TV, com as guitarras expostas embaixo
  { const w = 2.1, prof = [[0, 0], [.2, -.03], [.34, -.1], [.42, -.2], [.45, -.34], [.46, -.5], [.465, -.68], [.47, -.86]], S = [0]; for (let i = 1; i < prof.length; i++) S.push(S[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1])); const g = new THREE.PlaneGeometry(w, 1, 24, prof.length - 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 25), a = p.getX(i) / w, on = 1 - .02 * Math.cos(a * Math.PI * 16) * (k / 6); p.setXYZ(i, p.getX(i), prof[k][1], prof[k][0] * on); u.setY(i, 1 - S[k] / S.at(-1)); } g.computeVertexNormals(); const tx = T.toldo(), q = malha(g, new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: .34, roughness: .85, side: THREE.DoubleSide, alphaTest: .5 }), X1 - .03, 4.12, -1.78); q.rotation.y = -Math.PI / 2; q.name = 'toldo'; for (const s of [-1, 1]) o.cil('ouro', .012, .012, .56, X1 - .26, 3.62, -1.78 + s * (w / 2 - .02), 8, 0, Math.PI / 2); fonte(0, 5, X1 - .4, 3.25, -1.78); }

  // ---------- do Nova York: parede de palavras, globo, guitarra, bandeira, lampiões e placa
  const palavras = new THREE.MeshStandardMaterial({ map: T.parede(), emissiveMap: T.parede(true), emissive: 0x6fd0ff, emissiveIntensity: .5, roughness: .85 }); malha(new THREE.PlaneGeometry(5.05, 2.9), palavras, 8.47, 2.72, Z0 + .02); { const g = new THREE.PlaneGeometry(2.25, 2.9), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * .47 + .5); malha(g, palavras, X1 - .02, 2.72, Z0 + 1.13).rotation.y = -Math.PI / 2; }
  const guitarra = (x, y, z, ry, gi) => o.em(x, y, z, ry, () => { const f = new THREE.Shape(); f.moveTo(-.14, -.3); f.bezierCurveTo(-.24, -.24, -.2, -.1, -.13, -.04); f.bezierCurveTo(-.2, .03, -.2, .2, -.12, .24); f.bezierCurveTo(-.08, .16, -.05, .12, 0, .1); f.bezierCurveTo(.05, .12, .1, .14, .14, .2); f.bezierCurveTo(.2, .1, .16, .02, .12, -.03); f.bezierCurveTo(.2, -.12, .22, -.26, .13, -.3); f.bezierCurveTo(.06, -.34, -.06, -.34, -.14, -.3);
    o.em(0, 0, .06, 0, () => { const p = (m, g, a, b, c) => o.poe(m, g.rotateZ(gi), a * Math.cos(gi) - b * Math.sin(gi), a * Math.sin(gi) + b * Math.cos(gi), c); p('couro', new THREE.ExtrudeGeometry(f, { depth: .035, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), 0, 0, 0); p('ceramica', new THREE.BoxGeometry(.15, .26, .008), 0, -.09, .05); p('carvalho', new THREE.BoxGeometry(.05, .68, .025), 0, .42, .045); p('preto', new THREE.BoxGeometry(.085, .16, .02), .012, .83, .04); for (const v of [-.02, -.1, -.18]) p('ferro', new THREE.BoxGeometry(.09, .024, .014), 0, v, .058); for (let i = 0; i < 4; i++) p('ouro', new THREE.BoxGeometry(.003, 1, .003), -.015 + i * .01, .25, .066); }); });
  guitarra(X1, 2.3, -1.3, -Math.PI / 2, -.3); guitarra(X1, 2.3, -2.2, -Math.PI / 2, .3);
  for (const [i, m] of ['bandeiraV', 'papel', 'bandeira'].entries()) { const g = new THREE.PlaneGeometry(.52, 1.05, 6, 8), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin((p.getX(k) + i * .52) * 8 + p.getY(k) * 2) * .035); g.computeVertexNormals(); o.poe(m, g, X0 + .1, 3.2, 1.45 - 1.6 - i * .52, 0, Math.PI / 2); }
  // bandeiras no teto, cachecóis dos condados em fila sobre as janelas e o balcão
  const pano = (tex, w, h, x, y, z, ry, onda = .05) => { const g = new THREE.PlaneGeometry(w, h, 14, 6), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = p.getX(k) / w; p.setZ(k, Math.sin(a * 9 + p.getY(k) * 2) * onda); p.setY(k, p.getY(k) - Math.cos(a * Math.PI) * onda * 1.3); } g.computeVertexNormals(); const q = malha(g, new THREE.MeshStandardMaterial({ map: tex, roughness: .95, side: THREE.DoubleSide, transparent: true, alphaTest: .5, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .07 }), x, y, z); q.rotation.y = ry; return q; };
  for (const [p, x, z, ry] of [['irlanda', 5.2, 4.1, Math.PI], ['harpa', .4, 2.6, Math.PI], ['harpa', 3.2, 5.1, Math.PI], ['irlanda', 8.3, 4.6, Math.PI]]) pano(T.bandeira(p), 1.35, .9, x, ALTO - .72, z, ry, .06);
  ['eire', 'dublin', 'cork', 'galway', 'kerry'].forEach((p, i) => pano(T.cachecol(p), 1.3, .21, -1.1 + i * 1.5, 3.5, Z1 - .1, Math.PI, .03)); ['limerick', 'mayo', 'clare'].forEach((p, i) => pano(T.cachecol(p), 1.3, .21, X1 - .1, 3.62, 4.2 + i * 1.05 - .1, -Math.PI / 2, .03));
  // instrumentos: rabeca, bodhrán e banjo na parede; bateria, microfone e guitarra no palco
  const bodhran = (x, y, z, ry, r = .26) => o.em(x, y, z, ry, () => { o.poe('carvalho', new THREE.CylinderGeometry(r, r, .1, 32, 1, true).rotateX(Math.PI / 2), 0, 0, .07); o.cil('ceramica', r * .98, r * .98, .012, 0, 0, .115, 32, Math.PI / 2); for (let i = 0; i < 12; i++) { const a = i * .524; o.poe('ouro', new THREE.SphereGeometry(.011, 6, 5), Math.cos(a) * r, Math.sin(a) * r, .09); } for (let k = 0; k < 3; k++) { const u = k * 2.094 + 1.571; o.poe('verdeNegro', new THREE.TorusGeometry(.05, .013, 6, 20), Math.cos(u) * .062, Math.sin(u) * .062, .122); } });
  const rabeca = (x, y, z, ry, g) => o.em(x, y, z, ry, () => { const p = (m, q, a, b, c) => o.poe(m, q.rotateZ(g), a * Math.cos(g) - b * Math.sin(g), a * Math.sin(g) + b * Math.cos(g), c); p('ale', new THREE.SphereGeometry(.105, 18, 12).scale(1, .95, .28), 0, -.1, .07); p('ale', new THREE.SphereGeometry(.085, 18, 12).scale(1, .95, .3), 0, .07, .07); p('preto', new THREE.BoxGeometry(.028, .34, .02), 0, .23, .1); p('preto', new THREE.SphereGeometry(.024, 10, 8), 0, .42, .09); p('mogno', new THREE.BoxGeometry(.012, .72, .012), .2, .1, .06); });
  const banjo = (x, y, z, ry, g) => o.em(x, y, z, ry, () => { const p = (m, q, a, b, c) => o.poe(m, q.rotateZ(g), a * Math.cos(g) - b * Math.sin(g), a * Math.sin(g) + b * Math.cos(g), c); p('ceramica', new THREE.CylinderGeometry(.16, .16, .05, 28).rotateX(Math.PI / 2), 0, -.15, .07); p('ouro', new THREE.TorusGeometry(.163, .014, 6, 28), 0, -.15, .09); p('carvalho', new THREE.BoxGeometry(.04, .62, .025), 0, .3, .08); p('preto', new THREE.BoxGeometry(.07, .13, .02), 0, .66, .08); });
  bodhran(1.9, 2.75, Z1 - .02, Math.PI); rabeca(1.9, 2.05, Z1 - .02, Math.PI, .5); banjo(10.45, 2.45, Z1 - .02, Math.PI, .3); bodhran(X0 + .02, 2.6, -.75, Math.PI / 2, .24); rabeca(X0 + .02, 2.55, -1.45, Math.PI / 2, -.4);
  o.em(6.6, .22, pz(-5.4), .25, () => { const tambor = (r, h, x, y, z, rx = 0) => { o.cil('couro', r, r, h, x, y, z, 26, rx); for (const s of [-1, 1]) { const dy = rx ? 0 : s * h / 2, dz = rx ? s * h / 2 : 0; o.cil('ceramica', r * .96, r * .96, .012, x, y + dy, z + dz, 26, rx); o.poe('ouro', new THREE.TorusGeometry(r, .013, 6, 26), x, y + dy, z + dz, rx ? 0 : Math.PI / 2); } }; tambor(.27, .32, 0, .28, .1, Math.PI / 2); tambor(.13, .16, -.14, .68, .02); tambor(.13, .16, .15, .68, .02); tambor(.17, .12, -.42, .5, .05); for (const [x, y] of [[-.45, .95], [.42, 1.05]]) { o.cil('ouro', .19, .02, .025, x, y, -.05, 24, .25); o.cil('ferro', .01, .01, y, x, y / 2, -.05, 6); } });
  o.em(9.75, .22, pz(-4.98), 0, () => { o.cil('ferro', .13, .14, .02, 0, .01, 0, 20); o.cil('ferro', .011, .011, 1.45, 0, .73, 0, 8); o.cil('ferro', .02, .018, .16, 0, 1.5, .03, 12, 1); o.poe('ferro', new THREE.SphereGeometry(.034, 12, 9), 0, 1.545, .1); });
  const lampiao = (x, y, z, ry) => { o.em(x, y, z, ry, () => { o.poe('ferro', new THREE.TorusGeometry(.13, .013, 6, 16, Math.PI), 0, .1, .15, 0, Math.PI / 2); o.caixa('ferro', .05, .5, .03, 0, 0, .02); o.torno('abajur', [[.19, -.1], [.1, .14]], 0, -.05, .27, 28); o.poe('luzQuente', new THREE.SphereGeometry(.035, 10, 8), 0, -.13, .27); o.cil('ouro', .012, .012, .12, 0, .1, .27, 8); }); fonte(0, 7, x + Math.sin(ry) * .5, y, z + Math.cos(ry) * .5); };
  lampiao(6.55, 2.3, Z1, Math.PI); lampiao(9.65, 2.3, Z1, Math.PI); for (const z of [.7, 2.35, 5.6]) lampiao(X0, 2.3, z, Math.PI / 2); lampiao(X1, 2.35, 3.75, -Math.PI / 2);
  const ps = new THREE.MeshStandardMaterial({ map: T.saida(), emissive: 0xffffff, emissiveIntensity: 1.1 }); ps.emissiveMap = ps.map; malha(new THREE.PlaneGeometry(.75, .28), ps, PORTA, 2.85, Z1 - .13).rotation.y = Math.PI; o.caixa('preto', .8, .33, .08, PORTA, 2.85, Z1 - .07);
  const globo = new THREE.Mesh(new THREE.IcosahedronGeometry(.27, 3), new THREE.MeshStandardMaterial({ color: 0xd6e2e6, metalness: 1, roughness: .32, flatShading: true, envMapIntensity: 7, emissive: 0x24413a, emissiveIntensity: .7 })); globo.position.set(8.3, ALTO - .75, 1.5); cena.add(globo); o.cil('ferro', .01, .01, .5, 8.3, ALTO - .25, 1.5, 6);
  // pontos do globo no chão e nas paredes: uma textura só, girando
  const pts = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .17), new THREE.MeshBasicMaterial({ map: T.brilho(), color: new THREE.Color(.7, 1, .85), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 110), raios = Array.from({ length: 110 }, () => [rnd(6.28), rnd(-1.15, .15)]), M4 = new THREE.Matrix4(), O3 = new THREE.Object3D(); pts.frustumCulled = false; cena.add(pts);
  const gira = (t, e) => { globo.rotation.y = t * .5; pts.material.opacity = .5 * e; const p = globo.position; raios.forEach(([a, b], i) => { const u = a + t * .32, dx = Math.cos(b) * Math.sin(u), dy = Math.sin(b), dz = Math.cos(b) * Math.cos(u); let d = 1e9, n = 0; for (const [k, v] of [[dy < 0 ? (.05 - p.y) / dy : 1e9, 0], [((dx > 0 ? X1 - .1 : X0 + .1) - p.x) / dx, 1], [((dz > 0 ? Z1 - .1 : Z0 + .1) - p.z) / dz, 2]]) if (k > 0 && k < d) { d = k; n = v; } O3.position.set(p.x + dx * d, p.y + dy * d, p.z + dz * d); O3.rotation.set(n ? 0 : -Math.PI / 2, n === 1 ? (dx > 0 ? -1 : 1) * Math.PI / 2 : n === 2 && dz > 0 ? Math.PI : 0, 0); O3.updateMatrix(); pts.setMatrixAt(i, O3.matrix); }); pts.instanceMatrix.needsUpdate = true; };
  // fachos que varrem o palco
  const facho = new THREE.ConeGeometry(.75, 4.4, 20, 1, true).translate(0, -2.2, 0), fachos = [[6.2, 0x35ff9a], [10.5, 0xffa347]].map(([x, c], i) => { const q = new THREE.Mesh(facho, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(c) }, f: { value: .2 } }, vertexShader: 'varying float v;varying float b;void main(){v=-position.y/4.4;vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);b=abs(dot(n,normalize(p.xyz)));gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float f;varying float v;varying float b;void main(){gl_FragColor=vec4(c,f*pow(b,2.)*(1.-v)*(1.-v));}' })); q.position.set(x, ALTO - .3, Z0 + 1.2); q.renderOrder = 4; cena.add(q); o.cil('preto', .09, .12, .26, x, ALTO - .3, Z0 + 1.2, 12, -.5); o.caixa('preto', .03, .2, .03, x, ALTO - .1, Z0 + 1.2); return q; });
  casca.caixa('ferro', 5, .06, .06, 8.4, ALTO - .12, Z0 + 1.2);

  // ---------- quadros: parede cheia, mas alinhada, como no Nova York
  const arte = T.pendurados().map(t => new THREE.MeshStandardMaterial({ map: t, roughness: .55, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .16 }));
  const quadro = (i, w, h, x, y, z, ry) => { o.em(x, y, z, ry, () => o.caixa(i % 3 ? 'ouro' : 'preto', w + .12, h + .12, .06, 0, 0, .04, .02)); const q = malha(new THREE.PlaneGeometry(w, h), arte[i % 10], x + Math.sin(ry) * .078, y, z + Math.cos(ry) * .078); q.rotation.y = ry; };
  const pendura = (i, w, h, x, y, z, ry) => { const s = Math.sin(ry), c = Math.cos(ry), ret = PL.PLACAS[i].forma === 'ret'; if (ret) o.em(x, y, z, ry, () => o.caixa(i % 3 ? 'preto' : 'mogno', w + .035, h + .035, .035, 0, 0, .02, .006)); o.poe('placas', PL.naPlaca(new THREE.PlaneGeometry(w, h), i), x + s * .045, y, z + c * .045, 0, ry); };
  const forra = (qs, ps, area, livre, poeEm) => PL.arruma([...qs.map(([q, w]) => ({ q, w: w + .12, h: w * .78 + .12 })), ...ps.map(p => ({ p, w: PL.PLACAS[p].w, h: PL.PLACAS[p].h }))], area, livre).forEach(t => { const [x, z, ry] = poeEm(t.a); t.p == null ? quadro(t.q, t.w - .12, t.h - .12, x, t.b, z, ry) : pendura(t.p, t.w, t.h, x, t.b, z, ry); });
  const todas = [...Array(PL.PLACAS.length).keys()];
  forra([[0, .74], [1, .62], [2, .62], [4, .74], [5, .5], [8, .62], [9, .56]], todas, [.2, 6.35, 1.36, 3.74], [[3.7, 3.2, 2.75, .8], [.7, 2.3, .42, .62], [2.35, 2.3, .42, .62], [5.6, 2.3, .42, .62]], a => [X0, a, Math.PI / 2]);
  forra([[3, .68], [7, .62], [6, .6], [2, .6], [8, .6], [5, .56]], [0, 2, 3, 5, 8, 11, 12, 13, 17, 19, 20, 21, 25, 26], [-.72, 3.35, 1.36, 3.74], [[1.75, 3.28, 1.16, 1.16]], a => [X1, a, -Math.PI / 2]);
  forra([[9, .5]], [1, 4, 6, 14, 16, 18, 23, 24, 27], [9.35, 10.9, 1.4, 3.7], [[9.65, 2.3, .42, .62], [10.45, 2.6, .42, 1.1]], a => [a, Z1, Math.PI]);

  // ---------- néons: verde, magenta, âmbar e ciano. Cada um tem um defeito próprio.
  const neons = {}, letreiro = (k, h, x, y, z, ry) => { const [w, a] = T.NEONS[k], m = new THREE.MeshBasicMaterial({ map: T.neon(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true, color: new THREE.Color(1.9, 1.9, 1.9) }), q = malha(new THREE.PlaneGeometry(h * w / a, h), m, x, y, z); q.rotation.y = ry; q.renderOrder = 3; return neons[k] = m; };
  letreiro('goon', 1.05, X0 + .13, 3.2, 3.7, Math.PI / 2); letreiro('selo', 1.15, X1 - .13, 3.28, 1.75, -Math.PI / 2); letreiro('tequila', .95, 4.72, 3.0, cz + .3, .35); neons.tequila.color.setScalar(.05);
  for (const [i, x, y, z] of [[7, X0 + .5, 2.8, 3], [7, X0 + .5, 2.8, 4.4], [4, 10.2, 2.2, 3.4]]) fonte(2, i, x, y, z); fonte(1, 6, X1 - .6, 2.4, 1.6);
  // bandeirolas tricolores de ponta a ponta
  for (const [z, cai] of [[1.35, .42], [3.3, .5], [5.4, .45]]) for (let i = 0; i < 34; i++) { const u = (i + .5) / 34, x = X0 + u * LX, y = ALTO - .3 - cai * 4 * u * (1 - u), t = new THREE.Shape([new THREE.Vector2(-.11, 0), new THREE.Vector2(.11, 0), new THREE.Vector2(0, -.24)]); o.poe(['bandeiraV', 'papel', 'bandeira'][i % 3], new THREE.ShapeGeometry(t), x, y, z, rnd(-.12, .12), rnd(-.2, .2), (u - .5) * .35); if (i) o.cil('preto', .004, .004, LX / 34 + .01, x - LX / 68, y, z, 4, 0, Math.PI / 2 + (u - .5) * .35); }

  // ---------- luminárias verdes de latão
  const pendente = (x, z, y, luz) => { const g = new THREE.Group(), L = ALTO - y; g.position.set(x, ALTO, z);
    const c = (geo, m, py) => { const q = new THREE.Mesh(geo, m); q.position.y = py; g.add(q); };
    c(new THREE.CylinderGeometry(.007, .007, L, 5), mats.ouro, -L / 2); c(new THREE.LatheGeometry([[.04, .13], [.07, .1], [.2, .02], [.23, -.03]].map(p => new THREE.Vector2(...p)), 28), cupula, -L + .05); c(new THREE.SphereGeometry(.055, 12, 8), mats.luzQuente, -L + .03); c(new THREE.CylinderGeometry(.03, .045, .07, 12), mats.ouro, -L + .2); cena.add(g); balanco.push(g); if (luz) fonte(0, luz, x, y - .12, z); };
  const cupula = new THREE.MeshStandardMaterial({ color: 0x0f7a42, emissive: 0x13b45c, emissiveIntensity: .3, roughness: .2, side: THREE.DoubleSide });
  for (const x of [-.6, 2.5]) pendente(x, cz, 2.75, 10);
  for (const [x, z, l] of [[-.85, 2.8, 10], [-.85, 4.6, 10], [2.6, 3.45, 12], [3.4, 5.7, 9]]) pendente(x, z, 2.3, l);
  fonte(1, 6, 1.6, 2.2, pz(-6.2)); fonte(1, 12, PORTA, 1.6, 8.2); fonte(1, 7, 8.3, 1.4, pz(-4.4)); fonte(1, 5, X1 - .9, 1.2, 4.35); fonte(1, 4, -5, 1.6, 7.9); fonte(0, 3, PORTA, 2.4, 5); for (const x of [-6, -2.3, 1.4]) fonte(0, 2.5, x, 1, 7.8);
  luzes.pista = [ponto(0x20ff8a, 24, 7.2, 3, .6, 7.5), ponto(0xffa040, 14, 9.6, 3, 2.2, 7.5)];
  // ---------- portão vermelho de vaivém: um na entrada, outro na passagem do balcão
  const portoes = [], portao = (x, z, larg, estreito) => { const y0 = .42, H = 1.08, mP = new THREE.MeshStandardMaterial({ map: PL.portao(estreito), transparent: true, roughness: .5, side: THREE.DoubleSide, depthWrite: false }), m = larg / 2 - .012, folhas = [];
    for (const s of [-1, 1]) { o.caixa('vermelho', .11, 1.86, .13, x + s * (larg / 2 + .05), .93, z, .015); for (const y of [y0 + .2, y0 + .86]) o.cil('ouro', .022, .022, .13, x + s * larg / 2, y, z + .06, 10);
      const f = new THREE.Group(), q = new Obra(mats), c = -s * m / 2, onda = topo => { const f = new THREE.Shape(), n = 14, u = k => (k / n - .5) * m, v = k => .035 * Math.cos(k / n * Math.PI * 2 * (estreito ? 1 : 1.5)) + (s < 0 ? k / n : 1 - k / n) * .05; f.moveTo(-m / 2, 0); for (let k = 0; k <= n; k++) f.lineTo(u(k), topo * (.09 + v(k))); f.lineTo(m / 2, 0); return new THREE.ExtrudeGeometry(f, { depth: .045, bevelEnabled: false }).translate(0, 0, -.0225); };
      for (const u of [-1, 1]) q.caixa('vermelho', .085, H, .045, c + u * (m / 2 - .043), y0 + H / 2, 0, .008); q.poe('vermelho', onda(1), c, y0 + H - .06, 0); q.poe('vermelho', onda(-1), c, y0 + .06, 0); for (let i = 0; i < 17; i++) q.poe('vermelho', new THREE.BoxGeometry(m - .16, .052, .012), c, y0 + .1 + i * .055, 0, .5);
      q.ergue(f); f.position.set(x + s * larg / 2, 0, z); const g = new THREE.PlaneGeometry(m, estreito ? m * 2 * 1180 / 1024 : m * 2 * 620 / 1024), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * .5 + (s > 0 ? .5 : 0)); const l = new THREE.Mesh(g, mP), l2 = new THREE.Mesh(g.clone(), mP), v2 = l2.geometry.attributes.uv; for (let i = 0; i < v2.count; i++) v2.setX(i, 1 - v2.getX(i) - 0); // o verso lê certo do outro lado
      l.position.set(c, y0 + H * .54, .032); l2.position.set(c, y0 + H * .54, -.032); l2.rotation.y = Math.PI; for (let i = 0; i < v2.count; i++) v2.setX(i, uv.getX(i) + (s > 0 ? -.5 : .5)); l.renderOrder = l2.renderOrder = 2; f.add(l, l2); cena.add(f); folhas.push(f); }
    bloco(x, z, larg + .2, .16); const p = { x, z, a: 0, v: 0, empurra(k = 1) { this.v = k * 6.5; }, passo(dt) { if (!this.v && !this.a) return; this.v += (-22 * this.a - 1.7 * this.v) * dt; this.a += this.v * dt; if (Math.abs(this.a) + Math.abs(this.v) < .004) this.a = this.v = 0; folhas.forEach((f, i) => { f.rotation.y = (i ? -1 : 1) * this.a; }); } }; portoes.push(p); return p; };
  portao(PORTA, Z1 - .24, 1.8); portao(5.38, cz, .84, true); fonte(2, 3.4, PORTA, 1.5, Z1 - .9); fonte(2, 2.6, 5.4, 1.4, cz + .7);

  // o trevo de três folhas, em néon, entre o balcão e o palco
  const neon = new THREE.Group(), mN = new THREE.MeshBasicMaterial({ color: new THREE.Color(.15, 1.9, .65) });
  for (let k = 0; k < 3; k++) { const a = k * 2.094, r = (px, py) => [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]; const cur = new THREE.CatmullRomCurve3([[0, .04], [.2, .2], [.18, .4], [0, .34], [-.18, .4], [-.2, .2]].map(p => new THREE.Vector3(...r(...p), 0)), true); neon.add(new THREE.Mesh(new THREE.TubeGeometry(cur, 50, .017, 6, true), mN)); }
  neon.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [.05, -.25, 0], [.16, -.42, 0]].map(p => new THREE.Vector3(...p))), 16, .017, 6), mN)); neon.position.set(5.34, 3.72, Z0 + .12); neon.scale.setScalar(.5);
  { // a placa do Nova York, acesa por dentro, colada na TV (imagem enviada)
    const g = new THREE.Group(), tx = new THREE.TextureLoader().load('lib/nova-york.png'); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .1, 56).rotateX(Math.PI / 2).scale(1.3, .897, 1), new THREE.MeshBasicMaterial({ color: 0x1c1408 })), new THREE.Mesh(new THREE.PlaneGeometry(1.3, .897), new THREE.MeshBasicMaterial({ map: tx, transparent: true, fog: false })));
    g.name = 'novaYork'; g.children[1].position.z = .056; g.position.set(5.6, 3.2, Z0 + .95); g.scale.setScalar(.885); for (const s of [-.34, .34]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .74, 6), new THREE.MeshBasicMaterial({ color: 0x3a2a10 })); c.position.set(s, .74, 0); g.add(c); } cena.add(g); } // medido: aparece inteira de 10 pontos do salão

  // ---------- rua: poste, chuva
  o.torno('ferro', [[.2, 0], [.18, .3], [.07, .45], [.05, 3], [.08, 3.05]], 4.3, 0, 8.9, 12); o.torno('ferro', [[.05, .62], [.24, .48], [.26, .44], [.2, .02], [.06, 0]], 4.3, 3.05, 8.9, 6); o.poe('luzQuente', new THREE.SphereGeometry(.14, 12, 10), 4.3, 3.32, 8.9); fonte(0, 46, 4.3, 3.2, 9.4);
  for (const s of [-1, 1]) { o.cil('pedra', .24, .18, .42, PORTA + s * 1.5, .16, 7.75); for (let i = 0; i < 16; i++) o.poe('planta', new THREE.SphereGeometry(rnd(.09, .16), 7, 5), PORTA + s * 1.5 + rnd(-.17, .17), rnd(.42, .85), 7.75 + rnd(-.17, .17)); }
  const br = T.brilho(); for (const [x, z, w, d, c, a] of [[4.3, 11.2, 1.7, 5, 0xffa552, .34], [PORTA, 10.6, 2.6, 4.6, 0x35ff92, .2], [-2.3, 10.2, 9, 2.4, 0xffb765, .13]]) { const q = malha(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: br, color: c, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false }), x, -.03 + (z < 9.3 ? .1 : 0), z); q.rotation.x = -Math.PI / 2; }
  o.torno('verdeNegro', [[.3, 0], [.3, .1], [.26, .15], [.26, 1], [.3, 1.05], [.2, 1.25], [0, 1.3]], 11.6, -.05, 8.4, 20);
  const NG = 520, pos = new Float32Array(NG * 6), vel = new Float32Array(NG * 2), uT = { value: 0 };
  for (let i = 0; i < NG; i++) { const x = rnd(-17, 17), y = rnd(4.4), z = rnd(8.2, 16); pos.set([x, y, z, x, y, z], i * 6); vel[i * 2] = rnd(8, 12); vel[i * 2 + 1] = -vel[i * 2]; }
  const chuva = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)).setAttribute('v', new THREE.BufferAttribute(vel, 1)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT }, vertexShader: 'attribute float v;uniform float uT;void main(){vec3 p=position;p.y=mod(p.y-abs(v)*uT,4.4)+(v<0.?.2:0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(.62,.85,.77,.2);}' }));
  chuva.frustumCulled = false; cena.add(chuva);

  // quem canta abraçado, quem discute e quem subiu no balcão

  for (const [x, z, ry, tipo] of [[5.15, .75, .5, 'cantaE'], [5.68, .6, .4, 'cantaD'], [4.05, 1.75, 1.45, 'discute'], [4.8, 1.68, -1.6, 'discute']]) lugares.push({ x, z, ry, h: 0, tipo, zona: 'solto', y: 0, dono: null });
  for (const [x, z, ry] of [[-1.1, 1.15, .6], [-.35, 1.35, -.9], [.5, 1.5, .4], [1.15, 1.35, -.7], [3.35, 1.3, 2.6], [4.25, 2.95, -.4], [4.55, 3.7, 2.7], [4.4, 5.85, 2], [6.55, 3.2, 2.9], [6.5, 4.15, 2.8], [7.2, 4.35, 3.1], [9.35, 4.5, 3.1], [9.75, 3.75, 2.9], [6.25, 6.3, 2.5], [.35, 3.4, 2.2], [.45, 4.35, .7], [5.55, 1.35, 2.5]]) lugares.push({ x, z, ry, h: 0, tipo: 'pe', zona: 'pe', y: 0, dono: null });
  suja(o, cena, { mats, garrafa, banqueta, bloco, blocos, X0, X1, Z0, Z1, PORTA }); cordao(o);
  o.ergue(cena); const antes = cena.children.length; casca.ergue(cena); cena.children.slice(antes).forEach(m => { m.castShadow = false; }); calcula();
  let bat = 0;
  return { mats, portoes, neons, cones, lugares, blocos, luzes, sino, TELA, hora, minuto, rel, POS_SINO: new THREE.Vector3(sx - .34, 2.1, cz), cao, chapeu, JUKE, tocaSino() { bat = 1; },
    anima(t, dt, musica, e = 1, pul = 1, animar = 0) {
      gira(t, e); palavras.emissiveIntensity = .03 + .32 * pul * e; fachos.forEach((q, i) => { q.rotation.set(-.5 + Math.sin(t * (animar > 0 ? 2.6 : .7) + i * 1.7) * .4, 0, Math.sin(t * (animar > 0 ? 2.1 : .5) + i * 2.3) * .5); q.material.uniforms.f.value = (.1 + .3 * pul) * e; });
      for (const k in neons) if (k !== 'tequila') { const f = { goon: 3.1, selo: 1.3 }[k]; neons[k].color.setScalar((Math.sin(t * f) + Math.sin(t * f * 7.3) * .6 > -1.45 ? 1.05 + .5 * pul * e : .12)); }
      portoes.forEach(p => p.passo(Math.min(dt, .05)));
      cones.forEach(c => { c.scale.z = 1 + 1.1 * pul * e; });
      neon.visible = Math.sin(t * 1.7) + Math.sin(t * 23) * .5 > -1.12; 
      balanco.forEach((g, i) => { g.rotation.z = Math.sin(t * .9 + i) * .012; }); discos.forEach(d => { if (musica) d.rotation.z -= dt * 3.4; });
      bat *= Math.exp(-dt * .9); sino.rotation.z = Math.sin(t * 9) * bat * .62; bad.position.x = -Math.sin(t * 9 - .5) * bat * .1;
      uT.value = t % 600;
    } };
}
