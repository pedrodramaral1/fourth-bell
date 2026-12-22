// Pessoas: corpo articulado (11 partes) com rosto, cabelo e roupa sorteados, mais os gestos e o caminho pelo salão.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/addons/utils/BufferGeometryUtils.js';
import { prepara } from './luz.js';
import { rnd, escolhe } from './texturas.js';
import { cabeca, pinta, esf, junta } from './cabeca.js';
import { coreografia, regencia, salto } from './danca.js';
import { Rosto } from './rosto.js';
import { copo, X0, X1, Z0, Z1, PORTA } from './salao.js';

const PELE = [0xf3d2b8, 0xf0c8a8, 0xf6dac6, 0xecc3a4], PRETO = [0x0e0b0a, 0x14100e, 0x1a120e], CABELO = [...PRETO, 0x2a1a10, 0x3a2414, 0xb98a44], LOIRO = [0xd8b56a, 0xe6cd8c, 0xc79a4c, 0xf0dfae, 0xb98a44];
const CIMA = [0x17181b, 0x1d1e22, 0x121316, 0x232428, 0x1a1a1f], BAIXO = [0x101114, 0x16171b, 0x1c1d21]; // casa de rock: todos de preto
const mat = prepara(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 })), matCopo = prepara(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .15, emissive: 0x332211, emissiveIntensity: .4 }));

{ // contorno: um fio de luz verde na borda separa o preto do escuro
  const antes = mat.onBeforeCompile; mat.onBeforeCompile = (q, g) => { antes(q, g); q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'float bo=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6); outgoingLight+=vec3(.012,.085,.045)*bo*(.4+.6*normal.y+.3);\n#include <opaque_fragment>'); }; mat.customProgramCacheKey = () => 'gente-contorno'; }
const suave = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
// corpo contínuo: anéis elípticos [altura, largura, fundura, avanço], de cima para baixo, ligados por curva
function tubo(an, seg, lin, { de = 0, ate = Math.PI * 2, dobra } = {}) {
  const c1 = new THREE.CatmullRomCurve3(an.map(a => new THREE.Vector3(a[0], a[1], a[2]))), c2 = new THREE.CatmullRomCurve3(an.map(a => new THREE.Vector3(a[3] ?? 0, 0, 0))), P = [], I = [], p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= lin; i++) { c1.getPoint(i / lin, p); c2.getPoint(i / lin, q); for (let j = 0; j <= seg; j++) { const a = de + (ate - de) * j / seg, k = 1 + (dobra?.(p.x, a) ?? 0); P.push(Math.sin(a) * Math.max(0, p.y) * k, p.x, Math.cos(a) * Math.max(0, p.z) * k + q.x); } }
  for (let i = 0; i < lin; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
  if (ate - de > 6.28) { const n = g.attributes.normal; for (let i = 0; i <= lin; i++) { const a = i * (seg + 1), b = a + seg; p.fromBufferAttribute(n, a).add(q.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, p.x, p.y, p.z); n.setXYZ(b, p.x, p.y, p.z); } }
  return g;
}
const TRONCO = [[[.52, .046, .046], [.49, .072, .062, -.004], [.462, .124, .082, -.008], [.425, .17, .1, -.008], [.37, .178, .114], [.28, .166, .115, .006], [.15, .146, .104, .004], [.02, .148, .107], [-.055, .164, .122, -.003], [-.07, 0, 0]],
  [[.52, .036, .036], [.49, .056, .05, -.002], [.462, .1, .066, -.004], [.425, .14, .082, -.004], [.38, .148, .1, .006], [.32, .144, .117, .02], [.25, .124, .1, .01], [.15, .107, .08], [.05, .136, .096], [-.055, .178, .131, -.007], [-.07, 0, 0]]];
const BACIA = [[[.04, .148, .106], [-.03, .155, .114, -.004], [-.085, .148, .112, -.006], [-.12, .1, .098], [-.13, 0, 0]], [[.04, .156, .108], [-.04, .17, .122, -.008], [-.09, .158, .118, -.008], [-.125, .1, .1], [-.135, 0, 0]]];
const BRACO = [[.05, 0, 0], [.043, .03, .034], [.022, .05, .055], [-.02, .056, .06], [-.08, .053, .056], [-.15, .048, .051], [-.23, .041, .044], [-.28, .041, .043], [-.34, .043, .042], [-.42, .037, .036], [-.49, .032, .031], [-.5, 0, 0]];
const PERNA = [[.05, .066, .076], [0, .086, .09], [-.1, .08, .084], [-.25, .066, .069], [-.38, .056, .059], [-.44, .054, .057], [-.52, .057, .058, -.006], [-.64, .051, .054, -.003], [-.76, .051, .058], [-.805, .053, .063], [-.81, 0, 0]];
const vezes = (an, k, f = k) => an.map(([y, a, b, c]) => [y, a * k, b * f, c]);
const pregas = (y0, q, fase) => (y, a) => Math.sin(y * 95 + a * 2 + fase) * .035 * Math.exp(-(((y - y0) / q) ** 2)) + Math.sin(a * 3 + y * 22 + fase) * .012;
function mao(s, fecha, c) { // palma e cinco dedos curvos
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), l = [pinta(esf(.034, .84, 1.18, .44, 0, -.034, 0, 10), c), pinta(new THREE.CylinderGeometry(.0265, .024, .06, 12).scale(1, 1, .8).translate(0, .012, 0), c)], dedo = (a, b, d, r) => { l.push(pinta(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, d), 4, r, 6), c), pinta(esf(r, 1, 1, 1, d.x, d.y, d.z, 6), c)); };
  [[-.021, .058], [-.007, .068], [.007, .064], [.021, .05]].forEach(([u, m]) => dedo(V3(u, -.058, 0), V3(u * 1.12, -.062 - m * .7, .003), V3(u * 1.15, -.062 - m * (1 - .55 * fecha), m * .95 * fecha), .0082));
  dedo(V3(-s * .018, -.016, .006), V3(-s * .036, -.034, .022), V3(-s * .03, -.062, .03 + .012 * fecha), .0094); return l;
}
const caps = (r, l, y, seg = 12) => new THREE.CapsuleGeometry(r, l, 5, seg).translate(0, y, 0);
const vezF = f => (f * .37) % 1;
export class Pessoa {
  constructor(cena, mats, fixo = {}) {
    const mulher = fixo.mulher ?? rnd() < .6;
    const p = this.p = { mulher, pele: escolhe(PELE), cabelo: mulher ? escolhe(rnd() < .62 ? LOIRO : PRETO) : escolhe(CABELO), corte: mulher ? 'longo' : 'curto', barba: !mulher && rnd() < .4, bigode: !mulher && rnd() < .5 ? escolhe(['fino', 'fino', 'cheio', 'guidao']) : null, chapeu: rnd() < (mulher ? .16 : .55) ? escolhe(mulher ? ['antenas', 'antenas', 'fedora', 'cartola'] : ['boina', 'boina', 'fedora', 'fedora', 'fedora', 'cartola']) : null, oculos: rnd() < .06, cima: escolhe(CIMA), baixo: escolhe(BAIXO), tweed: 0x1a1b1e, la: 0x141519, cachecol: rnd() < .12, casaco: rnd() < (mulher ? .45 : .85), camisa: 0x0c0c0e, estampa: rnd() < .55, altura: (mulher ? .995 : 1.04) + rnd(-.025, .035), largura: mulher ? rnd(.86, .95) : rnd(.94, 1.06), ...fixo };
    const g = this.g = new THREE.Group(), no = (pai, x, y, z) => { const n = new THREE.Bone(); n.position.set(x, y, z); pai.add(n); return n; };
    this.quadril = no(g, 0, .9, 0); this.tronco = no(this.quadril, 0, .04, 0); this.pescoco = no(this.tronco, 0, .62, 0); this.pescoco.rotation.order = 'YXZ'; // vira e só depois inclina, sem tombar de lado
   
    const om = this.om = (mulher ? .137 : .166) * p.largura, w = p.largura, jaq = p.casaco ? new THREE.Color(p.cima).multiplyScalar(.55) : p.cima;
    { const K = 1.06, cb = cabeca(p), r = {}; for (const [n, b] of Object.entries(cb.ossos)) { const v = b.map(q => q * K); r[n] = no(this.pescoco, ...v); r[n].userData.b = v; } for (const { osso, malha, mix } of cb.partes) { malha.scale.setScalar(K); if (osso) malha.position.set(...cb.ossos[osso].map(q => -q * K)); if (mix) malha.userData.mix = mix.map(([n, fn]) => [r[n], fn]); (osso ? r[osso] : this.pescoco).add(malha); } this.ossosR = r; }
    const an = vezes(TRONCO[+mulher], w), fase = rnd(6.28), t = [], T0 = pinta(tubo(an, 20, 18, { dobra: p.casaco ? null : pregas(.06, .12, fase) }), p.casaco ? p.camisa ?? 0xd9cfb8 : p.cima, .4); t.push(T0);
    const perfil = (() => { const a = new THREE.CatmullRomCurve3(an.map(q => new THREE.Vector3(q[0], q[1], q[2]))), b = new THREE.CatmullRomCurve3(an.map(q => new THREE.Vector3(q[3] ?? 0, 0, 0))), l = []; for (let i = 0; i <= 90; i++) { const u = a.getPoint(i / 90); l.push([u.x, u.y, u.z, b.getPoint(i / 90).x]); } return l; })();
    const peito = (x, y, casaco) => { let k = 0; while (k < 89 && y < perfil[k + 1][0]) k++; const [, rx, rz, c] = perfil[k], X = rx * (casaco ? 1.08 : 1), Z = rz * (casaco ? 1.1 : 1); return c + Z * Math.sqrt(Math.max(.02, 1 - (x / X) ** 2)); };
    if (p.casaco) t.push(pinta(tubo([...vezes(an.slice(1, -2), 1.08, 1.1), [-.06, an.at(-2)[1] * 1.08, an.at(-2)[2] * 1.12, 0], [-.17, an.at(-2)[1] * 1.12, an.at(-2)[2] * 1.18, -.004]], 20, 16, { de: .32, ate: 5.963, dobra: pregas(.12, .1, fase) }), jaq, .35));
    const gola = p.gola ??= p.casaco ? 'camisa' : rnd() < .4 ? 'alta' : 'baixa'; t.push(pinta(gola === 'alta' ? new THREE.CylinderGeometry(.056, .064, .06, 18).translate(0, .512, -.006) : new THREE.TorusGeometry(gola === 'camisa' ? .058 : .064, gola === 'camisa' ? .012 : .008, 8, 20).rotateX(Math.PI / 2 - .28).translate(0, gola === 'camisa' ? .497 : .487, -.002), gola === 'camisa' ? 0x26282c : jaq));
    if (p.estampa && !p.avental && !p.casaco) { const c = escolhe([0xcfd2cc, 0x2fbf6b, 0xb9b9b0]), k = Math.floor(rnd(3)), z = peito(0, .33) + .004; for (const q of k === 0 ? [new THREE.TorusGeometry(.034, .006, 5, 20)] : k === 1 ? [0, 2.09, 4.19].map(a => new THREE.TorusGeometry(.017, .006, 5, 14).translate(Math.sin(a) * .024, Math.cos(a) * .024, 0)) : [new THREE.BoxGeometry(.09, .012, .008), new THREE.BoxGeometry(.06, .012, .008).translate(0, -.024, 0), new THREE.BoxGeometry(.075, .012, .008).translate(0, .024, 0)]) t.push(pinta(q.translate(0, .33, z), c)); }
    t.push(pinta(new THREE.TorusGeometry(.148 * w, .012, 6, 24).rotateX(Math.PI / 2).scale(1.05, 1, .72).translate(0, -.055, 0), 0x0a0a0b)); t.push(pinta(new THREE.BoxGeometry(.026, .02, .008).translate(0, -.055, .117 * w), 0x5c5e62));
    if (p.cachecol) { t.push(pinta(new THREE.TorusGeometry(.07, .025, 10, 18).rotateX(Math.PI / 2 - .3).translate(0, .497, .004), p.la)); t.push(pinta(new THREE.CapsuleGeometry(.035, .2, 4, 8).scale(1, 1, .5).translate(.05, .38, peito(.05, .38, p.casaco) + .012), p.la)); }
    // terno: a gravata, a lapela, o lenço e a corrente seguem a curva do peito
    const linha = (pts, y) => { let k = 0; while (k < pts.length - 2 && y > pts[k + 1][1]) k++; const [a, b] = [pts[k], pts[k + 1]]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); };
    const veste = (dentro, fora, y0, y1, c, alto, casaco) => { const h = new THREE.PlaneGeometry(1, 1, 4, 16), q = h.attributes.position; for (let i = 0; i < q.count; i++) { const y = y0 + (y1 - y0) * (q.getY(i) + .5), u = q.getX(i) + .5, a = linha(dentro, y), b = linha(fora, y), x = a + (b - a) * u; q.setXYZ(i, x, y, peito(x, y, casaco) + alto); } h.computeVertexNormals(); t.push(pinta(h, c)); };
    if (p.casaco && !p.estampaSo) { const IN = [[.014, .16], [.02, .28], [.03, .4], [.048, .47]], EX = [[.015, .16], [.052, .27], [.083, .37], [.067, .392], [.072, .42], [.05, .47]], neg = l => l.map(([x, y]) => [-x, y]); veste(IN, EX, .16, .47, 0x34373e, .009, true); veste(neg(EX), neg(IN), .16, .47, 0x34373e, .009, true);
      if (!mulher && !p.gravata) { const c = p.corGravata ?? escolhe([0x12a04c, 0x0c7a3a, 0x0c7a3a, 0x8f959b]), G = [[0, .215], [.017, .24], [.007, .43], [.012, .46]]; veste(neg(G), G, .215, .46, c, .008); }
      veste([[.078, .33], [.082, .355]], [[.106, .33], [.1, .35]], .33, .354, escolhe([0x19b257, 0xe4e0d2]), .014, true); }
    if (p.avental) t.push(pinta(new THREE.CylinderGeometry(.17 * w, .19 * w, .36, 18, 1, true, -1.2, 2.4).scale(1.05, 1, .8).translate(0, .06, .012), 0x0b0c0e));
    if (p.gravata) for (const s of [-1, 1]) t.push(pinta(new THREE.ConeGeometry(.03, .06, 4).scale(1, 1, .5).rotateZ(s * Math.PI / 2).translate(s * .03, .475, .088), 0x12a04c));
    if (p.fones) { t.push(pinta(new THREE.TorusGeometry(.082, .009, 8, 28, 4.3).rotateZ(-.58).rotateX(-Math.PI / 2 + .22).translate(0, .474, -.018), 0x15161a)); for (const s of [-1, 1]) { t.push(pinta(new THREE.CylinderGeometry(.037, .034, .034, 22).rotateX(1.25).rotateY(s * .5).translate(s * .07, .44, .094), 0x24262b)); t.push(pinta(new THREE.TorusGeometry(.024, .0028, 6, 22).rotateX(-.32).rotateY(s * .5).translate(s * .0775, .4445, .1105), 0x2fae6a)); } }
    const veio = (m, ...mix) => { m.userData.mix = mix; return m; };
    this.tronco.add(veio(junta(t), [this.quadril, y => .75 * suave(.1, -.12, y)]));
    this.quadril.add(junta([pinta(tubo(vezes(BACIA[+mulher], w), 18, 10), p.baixo)]));
    const curta = !p.casaco && !p.avental && (p.curta ??= rnd() < .6), R = mulher ? .82 : 1, rb = R * (.55 + .45 * w);
    this.b = [-1, 1].map(s => { const om1 = no(this.tronco, s * om, .415, -.004), co = no(om1, 0, -.27, 0), ma = no(co, 0, -.25, 0);
      const l = [pinta(tubo(vezes(BRACO, rb), 14, 18, { dobra: pregas(-.27, .07, fase + s) }), jaq, .12)]; if (curta) { const q = l[0].attributes.position, C = l[0].attributes.color, k = new THREE.Color(p.pele).multiplyScalar(.94); for (let i = 0; i < q.count; i++) if (q.getY(i) < -.15) { C.setXYZ(i, k.r, k.g, k.b); q.setX(i, q.getX(i) * .87); q.setZ(i, q.getZ(i) * .87); } } if (p.casaco) l.push(pinta(new THREE.CylinderGeometry(.03 * R, .031 * R, .022, 12).translate(0, -.502, 0), 0xb9b4a6));
      om1.add(veio(junta(l), [co, y => suave(-.2, -.34, y)], [this.tronco, (y, x) => .65 * suave(-.06, .04, y) * suave(.03, -.045, x * s)]));
      ma.add(junta(mao(s, s > 0 ? .85 : .38, p.pele))); ma.children[0].scale.setScalar(mulher ? .9 : 1.04); return { om: om1, co, ma, s }; });
    this.lq = (mulher ? .075 : .08) * w;
    this.pn = [-1, 1].map(s => { const c = no(this.quadril, s * this.lq, -.03, 0), j = no(c, 0, -.42, 0), pe = no(j, 0, -.42, 0), sp = p.sapato ?? 0x15151a;
      c.add(veio(junta([pinta(tubo(vezes(PERNA, mulher ? .9 * w : w), 14, 20, { dobra: pregas(-.42, .06, fase - s) }), p.baixo, .1)]), [j, y => suave(-.34, -.5, y)], [this.quadril, y => .5 * suave(-.05, .05, y)]));
      pe.add(junta([pinta(esf(.046, .92, .7, 1.05, 0, .004, -.012, 12), sp), pinta(esf(.044, .98, .56, 1.75, 0, -.008, .062, 12), sp), pinta(new THREE.BoxGeometry(.066, .014, .19).translate(0, -.03, .04), 0x08080a)])); return { c, j, pe, s }; });
    this.funde(); this.rosto = new Rosto(p, this.ossosR); this.pulador = rnd() < .4; this.pl = 0; g.scale.setScalar(p.altura); cena.add(g);
    this.mats = mats; this.f = rnd(20); this.estilo = Math.floor(rnd(6)); this.estado = 'pe'; this.alvo = {}; this.caminho = null; this.lugar = null; this.vel = rnd(.95, 1.25); this.copo = null; this.gole = rnd(4, 14); this.brinde = 0; this.ry = 0; this.olha = 0; this.sentar = 0; this.giro = rnd(2); this.bebado = p.bebum || rnd() < .4 ? rnd(.6, 1.5) : 0; this.caiu = 0; this.tb = 0;
  }
  funde() { // onze partes viram uma malha só, presa aos ossos: um desenho por pessoa
    const locais = new Map(), ossos = [], geos = [], ap = []; this.g.updateMatrixWorld(true); this.g.traverse(o => { if (o.isBone) ossos.push(o); });
    ossos.forEach((b, i) => { for (const m of b.children.filter(c => c.isMesh)) { { const a = m.geometry.attributes.position; locais.set(m, a.array.slice()); } m.geometry.applyMatrix4(m.matrixWorld); const n = m.geometry.attributes.position.count, ix = new Uint16Array(n * 4), pe = new Float32Array(n * 4); for (let k = 0; k < n; k++) { ix[k * 4] = i; pe[k * 4] = 1; } (m.userData.mix ?? []).forEach(([o, fn], q) => { const u = ossos.indexOf(o), L = locais.get(m); for (let k = 0; k < n; k++) { const v = fn(L[k * 3 + 1], L[k * 3], L[k * 3 + 2]); ix[k * 4 + q + 1] = u; pe[k * 4 + q + 1] = v; pe[k * 4] -= v; } }); m.geometry.setAttribute('skinIndex', new THREE.BufferAttribute(ix, 4)); m.geometry.setAttribute('skinWeight', new THREE.BufferAttribute(pe, 4)); geos.push(m.geometry); ap.push(m); } });
    ap.forEach(m => m.removeFromParent()); const s = this.malha = new THREE.SkinnedMesh(mergeGeometries(geos), mat); s.add(this.quadril); this.g.add(s); s.bind(new THREE.Skeleton(ossos)); s.receiveShadow = true; s.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.5);
  }
  // cabelo comprido pende: segue a gravidade, chega atrasado e nunca entra nas costas nem no peito
  penteado(dt) { const c = this.ossosR.cab; if (!c) return; const n = this.pescoco.rotation, u = c.userData, h = Math.min(dt, .033); for (const [e, alvo, a, b] of [['x', -n.x, -.03, .16], ['z', -n.z, -.13, .13], ['y', -n.y * .55, -9, 9]]) { const v = u['v' + e] = (u['v' + e] ?? 0) + ((alvo - c.rotation[e]) * 90 - (u['v' + e] ?? 0) * 11) * h; let r = c.rotation[e] + v * h; const lo = e === 'y' ? -.6 : a - n[e], hi = e === 'y' ? .6 : b - n[e]; if (r < lo || r > hi) { r = Math.max(lo, Math.min(hi, r)); u['v' + e] = 0; } c.rotation[e] = r; } }
  apaga() { this.g.removeFromParent(); this.malha.geometry.dispose(); this.malha.skeleton.dispose(); }
  da(tipo) { if (this.copo) this.b[1].ma.remove(this.copo); this.copo = null; this.bebida = tipo; if (tipo) { const c = copo(tipo, matCopo); c.position.y = tipo === 'tequila' ? -.03 : -.085; this.copo = new THREE.Group(); this.copo.add(c); this.copo.position.set(0, -.07, .046); this.b[1].ma.add(this.copo); } }
  get x() { return this.g.position.x; } get z() { return this.g.position.z; }
  larga() { if (this.lugar) { if (this.lugar.dono === this) this.lugar.dono = null; this.lugar = null; } }
  ocupa(l) { this.larga(); l.dono = this; this.lugar = l; }
  jaEsta(l) { this.ocupa(l); this.g.position.set(l.x, 0, l.z); this.ry = l.ry; this.estado = l.h ? 'sentado' : l.tipo; this.sentar = l.h ? 1 : 0; this.g.position.y = l.y || 0; }
  vai(pts, fim) { this.caminho = pts; this.aoChegar = fim; this.estado = 'andando'; }

  anima(t, dt, som) {
    const P = this.g.position, f = this.f; const k = 1 - Math.exp(-dt * 8);
    if (this.caminho) {
      const a = this.caminho[0], dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz), passo = this.vel * dt;
      if (d < Math.max(passo, .05) || (this.esbarra && d < .55 && (this.caminho.length > 1 || !this.lugar))) { this.caminho.shift(); if (!this.caminho.length) { this.caminho = null; this.estado = 'pe'; const c = this.aoChegar; this.aoChegar = null; c?.(this); } }
      else if (this.sentar < .4) { P.x += dx / d * passo; P.z += dz / d * passo; this.rumo = Math.atan2(dx, dz); }
    }
    P.y += ((this.caminho ? 0 : this.lugar?.y ?? this.piso ?? 0) - P.y) * k; const bb = this.bebado;
    const alvoR = this.caminho ? this.rumo ?? this.ry : this.ry; let dr = (alvoR - this.g.rotation.y) % 6.2832; if (dr > Math.PI) dr -= 6.2832; if (dr < -Math.PI) dr += 6.2832; this.g.rotation.y += dr * (this.estado === 'dj' ? 1 - Math.exp(-dt * 3.5) : k);
    const senta = this.estado === 'sentado'; this.sentar += ((senta ? 1 : 0) - this.sentar) * (1 - Math.exp(-dt * 5)); const S = this.sentar;
    // pose-alvo; cada junta persegue o alvo com atraso, o que dá peso ao gesto
    let q = 0, tx = .04 + Math.sin(t * 1.3 + f) * .012, tz = 0, ty = 0, cx = 0, cy = this.olha, cz = 0, oD = .06, oE = .06, aD = .12, aE = .12, dC = -.22, eC = -.22, p1 = 0, p2 = 0, j1 = .03, j2 = .03, hx = 0, hz = 0, hy = 0; const F = [[-.1, 0, .02], [.1, 0, -.01]]; // F: onde cada pé pisa (lado, altura, frente)
    const bt = som.batida, ch = Math.abs(Math.sin(bt * Math.PI)), E = som.energia, cai = .5 + .5 * Math.cos(bt * Math.PI * 2), m = Math.sin(bt * Math.PI + (this.estilo % 2 ? Math.PI : 0) + (vezF(f) - .5) * .5), vez = vezF(f), ag = som.agito ?? 0, solto = !this.caminho && !this.dorme && !/barman|dj|seguranca|cabine|roda|andando|parede/.test(this.estado), entrou = solto && ag > .15 + vez * .7, alvoP = this.pulador && som.trecho === 'refrao' && !som.calma && this.estado === 'danca' && !this.caminho && !som.prende && Math.floor(bt / 8 + vez * 3) % 3 === 0 ? .75 * E : 0, pula = som.salto > 0 ? som.salto : (this.pl += (alvoP - this.pl) * (1 - Math.exp(-dt * 5))) > .12 && !ag ? this.pl : entrou || this.estado === 'roda' ? Math.max(0, Math.min(1, (ag - 1.1 - vez * .5) * 3)) : 0; // cada um entra na dança na sua vez
    this.giro -= dt; if (this.giro < 0) { this.giro = rnd(1.5, 5); this.olha = rnd(-.75, .75); }
    if (this.estado === 'andando') { const w = t * 4.6 * this.vel + f, s = Math.sin(w); p1 = -s * .4; p2 = s * .4; j1 = Math.max(0, Math.cos(w)) * .75 + .06; j2 = Math.max(0, -Math.cos(w)) * .75 + .06; oD = -s * .38; oE = s * .38; dC = -.35; eC = -.35; q = -.84 * (1 - Math.cos(p1)); tx = .05; ty = s * .07; cy *= .3; if (bb) { tz = Math.sin(t * 1.9 + f) * .2 * bb; tx += Math.sin(t * 1.3 + f) * .12 * bb; aE = .5 * bb; } }
    else if (this.estado === 'cantaE' || this.estado === 'cantaD') { // abraçados, balançando juntos
      const l = Math.sin(bt * Math.PI * .5), m = this.estado === 'cantaE'; tz = l * .17; q = -ch * .03; cx = -.22 + ch * .14; cy = m ? .3 : -.3; j1 = j2 = .1 + ch * .14; p1 = p2 = -.06; if (m) { oD = -.35; aD = 1.35; dC = -.35; oE = -2.4 + l * .3; eC = -.5; } else { oE = -.35; aE = 1.35; eC = -.35; oD = -2.35 + l * .3; dC = -.6; } }
    else if (this.estado === 'discute') { const v = Math.sin(t * 2.3 + f), a = Math.sin(t * .7 + f) > -.2; tx = a ? .2 + v * .07 : -.1; cx = a ? .05 : -.12; cy = 0; oE = a ? -1.15 + v * .4 : -.35; eC = a ? -.65 - v * .5 : -1.4; aE = .3; oD = -.4; dC = -1.3; tz = v * .05; p1 = a ? -.22 : 0; }
    else if (this.estado === 'parede') { // costas na parede, um pé apoiado, copo na mão: curte de longe
      const e = this.estilo, i = e % 2, v = Math.sin(t * .5 + f); tx = -.09 + v * .015; hz = -.05; q = -.035; cx = .1 + ch * .09 * E; cy *= .8; tz = v * .02; F[i] = [i ? .09 : -.09, e < 4 ? .27 : 0, e < 4 ? -.2 : .16]; F[1 - i] = [i ? -.1 : .1, 0, .1]; aD = .1; oD = -.3; dC = this.copo ? -1.5 : -.3; if (e % 3 === 0) { oE = -.5; eC = -1.75; aE = -.28; } else if (e % 3 === 1) { oE = .22; eC = -.75; aE = .3; } else { oE = -.05; eC = -.25 - .2 * cai * E; } }
    else if (this.estado === 'seguranca') { oD = -.62; oE = -.52; aD = -.34; aE = -.34; dC = -1.75; eC = -1.68; tx = -.03; cy = Math.sin(t * .35) * .7; }
    else if (this.estado === 'danca' || this.estado === 'mesa' || (entrou && !senta)) {
      const D = coreografia(som, { f, copo: this.copo, vez }); ({ hx, hz, hy, q, tx, ty, tz, cx, cz, oD, oE, aD, aE, dC, eC } = D); F[0] = D.F[0]; F[1] = D.F[1]; cy *= .45;
    }
    else if (this.estado === 'roda') { // céilí: roda de mãos dadas, chute para dentro a cada tempo
      const l = Math.sin(bt * Math.PI + (this.par ? Math.PI : 0)); q = -.025 - .05 * cai * E; { const K = [Math.max(0, l), Math.max(0, -l)]; for (const i of [0, 1]) F[i] = [(i ? 1 : -1) * .09, K[i] * .3 * E, K[i] * .46 * E]; } aD = aE = 1.22; oD = oE = -.25 - ch * .2; dC = eC = -.5; tx = -.05 + ch * .1; tz = l * .05; cx = -.1 + ch * .2; p1 = -Math.max(0, l) * .95 * E; p2 = -Math.max(0, -l) * .95 * E; j1 = Math.max(0, l) * .5 * E + .1; j2 = Math.max(0, -l) * .5 * E + .1; }
    else if (this.estado === 'dj') {
      const D = regencia(som, t); ({ hx, hy, q, tx, ty, tz, cx, cz, oD, oE, aD, aE, dC, eC } = D); cy = this.chama ? cy : D.cy; F[0] = D.F[0]; F[1] = D.F[1]; if (D.pulo) { const s = salto(bt, .5); q = s.ar * .1 - .8 * (1 - Math.cos(s.dob)); F[0][1] = F[1][1] = s.ar * .1; }
      if (this.chama) { tx = .02; cx = -.03 + ch * .05 * E; cz = .06; oD = -.35; dC = -.7; aD = .16; oE = -1.15; eC = -1.35 - .55 * Math.max(0, Math.sin(t * 7)); aE = .3; q = -.02; F[0][1] = F[1][1] = 0; } }
    else if (this.estado === 'barman') { tx = .16; cx = .2; oD = -.8 + Math.sin(t * 2.1 + f) * .14; dC = -1.2 + Math.sin(t * 2.9 + f) * .2; oE = -.65; eC = -1.25; cy = Math.sin(t * .4 + f) * .5; }
    else if (senta) {
      const alto = this.lugar?.h > .6; p1 = p2 = alto ? -1.2 : -1.45; j1 = alto ? 1.15 : 1.42; j2 = j1 + (this.estilo % 2 ? .16 : 0); tx = this.lugar?.tipo === 'poltrona' ? -.12 : .1 + Math.sin(t * .5 + f) * .03; oE = -.65; eC = -1.0 + Math.max(0, Math.sin(t * 1.9 + f)) * -.45 * (Math.sin(t * .37 + f) > .1); aE = .16 + Math.max(0, Math.sin(t * .6 + f)) * .2; oD = -.62; dC = -1.1; cx = ch * .1 * E; j2 -= Math.max(0, Math.sin(bt * Math.PI)) * .13 * E; if (this.lugar?.tipo === 'chao') { p1 = -1.52; p2 = -1.25; j1 = .06; j2 = .95; tx = -.16; cx = .3 + Math.sin(t * .4 + f) * .12; } tz = Math.sin(bt * Math.PI * .5 + f) * .035 * E; if (this.lugar?.tipo !== 'chao') { const e = this.estilo; if (e === 1 && !this.copo) { oD = oE = -1; dC = eC = -1.25; aD = aE = -.2 + .3 * cai; } else if (e === 2) { tx = -.06 - .05 * ch; cx = -.12 + ch * .18; } else if (e === 3) { tx = .24; oE = -.95; eC = -1.35; aE = -.05; } else if (e === 4) { oE = -2.4 + ch * .35; eC = -.4; aE = .3; } } }
    else { oD = this.copo ? -.35 : .02; dC = this.copo ? -1.45 : -.2; oE = Math.sin(t * .6 + f) > .4 ? -.45 : 0; eC = oE ? -1.15 + Math.sin(t * 3 + f) * .2 : -.2; tz = Math.sin(t * .7 + f) * .025 + Math.sin(bt * Math.PI + f) * .03 * E; cx = ch * .08 * E; q = -.012 - .022 * cai * E; const pz = Math.sin(t * .45 + f); hx = pz * .045 + m * .02 * E; tz = -pz * .05 - m * .02 * E; F[pz > 0 ? 0 : 1][2] += .05 * Math.abs(pz); }
    if (bb > .75 && this.estado === 'pe' && !this.caminho) { const v = Math.sin(t * 1.25 + f), u = Math.sin(t * .83 + f * 2); tz = -v * .16; hx = v * .1; q = -.03; tx = .12 + u * .16; cx = .12 - u * .2; cz = -v * .25; j1 = .12 + Math.max(0, v) * .3; j2 = .12 + Math.max(0, -v) * .3; oE = u > .3 ? -2.3 : -.5 + v * .3; aE = .4; eC = -.5; } // de pé, mas negociando
    if (this.dorme && senta) { tx = .82; cx = .5; cy = .5; oD = oE = -1.55; dC = eC = -1.25; aD = aE = .3; tz = 0; } else if (bb && senta) { tz += Math.sin(t * 1.1 + f) * .09 * bb; tx += Math.sin(t * .8 + f) * .07 * bb; }
    // gole e brinde passam por cima de qualquer pose
    this.gole -= dt; let inc = 0;
    if (this.dorme) { this.brinde = 0; this.gole = 9; } else if (this.brinde > 0) { this.brinde -= dt; if (this.copo) { oD = -2.15; dC = -.45; aD = .06; } else { oE = -2.6; eC = -.25; } cx = -.18; cy *= .3; }
    else if (som.animar > 0 && this.estado !== 'barman' && this.estado !== 'dj' && !this.caminho) { oE = -2.75 + ch * .4; eC = -.25; aE = .25; if (!senta) q -= ch * .05; }
    else if (this.copo && this.gole < 0) { oD = -1.05; dC = -2.05; aD = -.12; cx = -.2; cy = 0; inc = .75; if (this.gole < -1.7) this.gole = rnd(6, 17); }
    if (entrou && senta && !(this.brinde > 0)) { oE = -2.5 + ch * .5; eC = -.35 - ch * .3; aE = .25; ty = Math.sin(bt * Math.PI * .5 + f) * .2; }
    if ((pula || som.prende) && !this.dorme && !this.caminho && !/barman|dj|seguranca|parede/.test(this.estado)) { // o drop: agacha junto, salta junto
      const { ar, dob } = salto(bt, vez), pul = ar; if (pula > 0 && !som.prende) { oE = -2.75 + pul * .3; eC = -.2 - pul * .35; aE = .2 + (f % 1) * .25; if (this.copo) { oD = -2.3; dC = -.35; aD = .1; } else { oD = -2.75 + pul * .3; dC = eC; aD = aE; } cx = -.16; cy *= .3; tz *= .4; if (!senta) { q = (ar * .13 - .8 * (1 - Math.cos(dob))) * pula; F[0] = [-.12, ar * .13 * pula, 0]; F[1] = [.12, ar * .13 * pula, 0]; hx *= .4; } }
      else if (!senta) { const a = som.prende; q = -.38 * a; hz = -.07 * a; F[0] = [-.15, 0, .05]; F[1] = [.15, 0, .02]; tx = .34 * a; cx = -.32 * a; oE = -.7; eC = -1.1; if (!this.copo) { oD = -.7; dC = -1.1; } } }
    this.caiu -= dt; const no = this.caiu > 0 ? 1 : 0; this.tb += (no - this.tb) * (1 - Math.exp(-dt * (no ? 6 : 2.6))); const TB = this.tb; if (TB > .25) { const v = Math.sin(t * 6 + f); p1 = -.75 + v * .25; p2 = -.55 - v * .25; j1 = .9 + v * .3; j2 = .7 - v * .3; oD = -2.5 + v * .2; oE = -1.6 - v * .3; aD = aE = .7; dC = eC = -.4; cx = .45; tx = .15; tz = 0; }
    this.rosto.passo(t, dt, { bt, dorme: this.dorme, bebe: this.copo && this.gole < 0 && this.gole > -1.7, brinde: this.brinde > 0 || som.animar > 0, pula: pula > .5 && !this.caminho, canta: /^canta/.test(this.estado), briga: this.estado === 'discute', fala: senta && Math.sin(t * .37 + f) > .35 });
    const H = this.quadril, c2 = (o, e, v) => { // mola: a junta acelera, passa um pouco do ponto e assenta
      const u = o.userData, n = Math.ceil(dt / .024), h = dt / n, vk = 'v' + e; let x = o.rotation[e], y = u[vk] ?? 0; for (let i = 0; i < n; i++) { y += ((v - x) * 270 - y * 21) * h; x += y * h; } u[vk] = y; o.rotation[e] = x; };
    const pisa = !senta && S < .5 && !this.caminho && this.estado !== 'andando' && TB < .05; if (pisa) q = Math.min(q, F[0][1] && F[1][1] ? 1 : -.006); this.hx = (this.hx ?? 0) + ((pisa ? hx : 0) - (this.hx ?? 0)) * (1 - Math.exp(-dt * 16)); this.hz = (this.hz ?? 0) + ((pisa ? hz : 0) - (this.hz ?? 0)) * (1 - Math.exp(-dt * 12)); H.position.x = this.hx; H.position.z = this.hz; this.hy = (this.hy ?? 0) + ((pisa ? hy : 0) - (this.hy ?? 0)) * (1 - Math.exp(-dt * 16)); H.rotation.y = this.hy; if (this.hy) { const s = Math.sin(this.hy), c = Math.cos(this.hy); for (const p of F) { const x = p[0] - this.hx, z = p[2] - this.hz; p[0] = this.hx + x * c - z * s; p[2] = this.hz + x * s + z * c; } } // o quadril gira e os pés ficam
    const chao = .9 + q * (1 - S), as = this.lugar?.h ? this.lugar.h / this.p.altura + .1 : .9; H.position.y = (chao + (as - .9) * S) * (1 - TB) + .16 * TB; H.rotation.x = -1.42 * TB; H.rotation.z = pisa ? 0 : -tz * .35 * (1 - S);
    c2(this.tronco, 'x', tx); c2(this.tronco, 'y', ty); c2(this.tronco, 'z', tz); c2(this.pescoco, 'x', cx); c2(this.pescoco, 'y', cy); c2(this.pescoco, 'z', cz);
    const [L, D] = this.b; c2(L.om, 'x', oE); c2(L.om, 'z', -aE); c2(L.co, 'x', eC); c2(D.om, 'x', oD); c2(D.om, 'z', aD); c2(D.co, 'x', dC); for (const b of this.b) { const k = suave(-1.1, -2.6, b.om.rotation.x); b.om.position.y = .415 + .042 * k; b.om.position.x = b.s * (this.om - .014 * k); } // braço no alto levanta o ombro
    this.penteado(dt);
    const kp = 1 - Math.exp(-dt * (pisa ? 26 : 12));
    this.pn.forEach((n, i) => { let a = i ? p2 : p1, j = i ? j2 : j1, z = n.s * (.03 + .04 * S), pe;
      if (pisa) { // o pé manda: acha o quadril e o joelho que o deixam no lugar
        const dx = F[i][0] - n.s * this.lq - H.position.x, dy = H.position.y - .03 - (F[i][1] + .037), dz = F[i][2] - H.position.z, L = Math.min(.8395, Math.hypot(dx, dy, dz)); j = 2 * Math.acos(L / .84); a = -Math.atan2(dz, dy) - j / 2; z = Math.asin(Math.max(-.6, Math.min(.6, dx / L))); pe = -(a + j) + (this.estado === 'parede' && F[i][1] ? .75 : F[i][1] > .02 ? .25 : 0); }
      else pe = S > .5 ? -(a + j) - H.rotation.x : -(a + j) * .75;
      n.c.rotation.x += (a - n.c.rotation.x) * kp; n.c.rotation.z += (z - n.c.rotation.z) * kp; n.j.rotation.x += (j - n.j.rotation.x) * kp; n.pe.rotation.x += (Math.max(-.7, Math.min(.7, pe)) - n.pe.rotation.x) * kp; });
    if (this.copo) { this.copo.rotation.x = -(D.om.rotation.x + D.co.rotation.x + this.tronco.rotation.x) - inc * Math.min(1, Math.max(0, -this.gole)); this.copo.rotation.z = -D.om.rotation.z; }
  }
}

// ---------- caminho: grade de 25 cm e A*
const C = .25, GX = -17, GZ = -7, NX = 136, NZ = 70;
export class Mapa {
  constructor(blocos) {
    this.g = new Uint8Array(NX * NZ); const r = .16;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = GX + (i + .5) * C, z = GZ + (j + .5) * C; if (blocos.some(b => x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r)) this.g[j * NX + i] = 1; if (z < Z1 && (x < X0 || x > X1)) this.g[j * NX + i] = 1; }
  }
  cel(x, z) { return [Math.min(NX - 1, Math.max(0, Math.floor((x - GX) / C))), Math.min(NZ - 1, Math.max(0, Math.floor((z - GZ) / C)))]; }
  livre(x, z) { const [a, b] = this.cel(x, z); let m = null, md = 1e9; for (let i = Math.max(0, a - 7); i < Math.min(NX, a + 8); i++) for (let j = Math.max(0, b - 7); j < Math.min(NZ, b + 8); j++) if (!this.g[j * NX + i] && (!this.alcance || this.alcance[j * NX + i])) { const d = (i - a) ** 2 + (j - b) ** 2; if (d < md) { md = d; m = [i, j]; } } return m; }
  inunda(x, z) { const v = new Uint8Array(NX * NZ), f = [this.livre(x, z)]; v[f[0][1] * NX + f[0][0]] = 1; while (f.length) { const [i, j] = f.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, w = j + b, k = w * NX + u; if (u >= 0 && w >= 0 && u < NX && w < NZ && !v[k] && !this.g[k]) { v[k] = 1; f.push([u, w]); } } } this.alcance = v; }
  rota(x1, z1, x2, z2) {
    const s = this.livre(x1, z1), e = this.livre(x2, z2); if (!s || !e) return null; const id = (i, j) => j * NX + i, ini = id(...s), fim = id(...e), custo = new Map([[ini, 0]]), veio = new Map(), ab = [[0, ini]];
    while (ab.length) {
      let m = 0; for (let i = 1; i < ab.length; i++) if (ab[i][0] < ab[m][0]) m = i; const at = ab.splice(m, 1)[0][1];
      if (at === fim) { const l = []; let c = fim; while (c !== undefined) { l.unshift({ x: GX + (c % NX + .5) * C, z: GZ + (Math.floor(c / NX) + .5) * C }); c = veio.get(c); } return this.alisa(l); }
      const i = at % NX, j = Math.floor(at / NX);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = i + a, w = j + b; if (u < 0 || w < 0 || u >= NX || w >= NZ || this.g[id(u, w)] || (a && b && (this.g[id(i, w)] || this.g[id(u, j)]))) continue; const c = custo.get(at) + (a && b ? 1.41 : 1), n = id(u, w); if (c < (custo.get(n) ?? 1e9)) { custo.set(n, c); veio.set(n, at); ab.push([c + Math.hypot(u - e[0], w - e[1]), n]); } }
    } return null;
  }
  alisa(l) { const r = [l[0]]; let i = 0; while (i < l.length - 1) { let j = l.length - 1; while (j > i + 1 && !this.reta(l[i], l[j])) j--; r.push(l[j]); i = j; } return r; }
  reta(a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .1); for (let i = 0; i <= n; i++) { const [u, w] = this.cel(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n); if (this.g[w * NX + u]) return false; } return true; }
}
export { PORTA };
