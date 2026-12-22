// Espaço entre as pessoas: uma regra só para a casa inteira. Quem está solto cede lugar e volta quando desocupa.
const PAR = /^canta|^discute/, LARGO = .64, ANDANDO = .5, MEU = .82;
export const CENTRO = { x: 8.35, z: 1.75, r: 1.42 }; // a roda

// a pista: em volta da roda, com a parede da direita livre para quem encosta, 85 cm entre vizinhos
export const PISTA = [[8.35, 1.75], ...[6.2, 7.05, 7.9, 8.75, 9.6, 10.45].map(x => [x, -.45]), [6.1, .45], [6.05, 1.35], [6.1, 2.25], [6.35, 3.1], [7.1, 3.95], [7.95, 4.05], [8.8, 4.05], [9.65, 3.95]];

// tira as vagas em pé que caem em cima de outra
export function arejaVagas(lugares) {
  const emPe = l => !l.h && !(l.y > 0), fica = lugares.filter(l => !emPe(l)), cadeiras = fica.filter(l => l.h);
  const pista = lugares.filter(l => l.tipo === 'danca'), resto = lugares.filter(l => emPe(l) && l.tipo !== 'danca'), bons = [];
  for (const l of [...pista, ...resto]) {
    const naRoda = Math.abs(Math.hypot(l.x - CENTRO.x, l.z - CENTRO.z) - CENTRO.r) < .74;
    if (!naRoda && !cadeiras.some(q => Math.hypot(q.x - l.x, q.z - l.z) < .5) && !bons.some(q => Math.hypot(q.x - l.x, q.z - l.z) < (PAR.test(q.tipo) && PAR.test(l.tipo) ? .4 : .76))) bons.push(l);
  }
  const ok = new Set([...fica, ...bons]); lugares.splice(0, lugares.length, ...lugares.filter(l => ok.has(l)));
}

const andaP = p => p.caminho || p.estado === 'andando';
// peso: quanto a pessoa cede. 0 não sai do lugar.
function peso(p, eu) { if (p === eu || p.sentar > .4 || p.g.position.y > .5 || p.caiu > 0) return 0; if (p.roda != null) return .6; if (andaP(p)) return .35; return p.lugar || p.casa ? 1 : 0; }
export function espaca(gente, eu, livre, dt) {
  const L = []; for (const p of gente) { if (!p.g.visible || p.fila) continue; const w = peso(p, eu), P = p.g.position; p.esbarra = false; L.push(p); p.w = w;
    if (w === 1) { const c = p.lugar ?? p.casa, k = 1 - Math.exp(-dt * 2.5); P.x += (c.x - P.x) * k; P.z += (c.z - P.z) * k; } }
  for (let volta = 0; volta < 3; volta++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], A = a.g.position, B = b.g.position; let dx = B.x - A.x, dz = B.z - A.z; if (dx > .82 || dx < -.82 || dz > .82 || dz < -.82) continue;
    const s = a.w + b.w, minha = a === eu || b === eu; if (Math.abs(A.y - B.y) > .5 && !minha) continue;
    if (!s) { if (minha && !eu.lugar && !eu.caminho && eu.estado !== 'cabine' && eu.estado !== 'barman') { const o = a === eu ? b : a, d = Math.hypot(dx, dz), m = .55; if (d < m && d > .01) { const f = (a === eu ? -1 : 1) * (m - d) / d, P = eu.g.position; void o; if (livre(P.x + dx * f, P.z)) P.x += dx * f; if (livre(P.x, P.z + dz * f)) P.z += dz * f; } } continue; }
    if (a.lugar && b.lugar && PAR.test(a.estado) && PAR.test(b.estado)) continue;
    if ((andaP(a) && b.sentar > .4) || (andaP(b) && a.sentar > .4)) continue; // quem vai sentar passa rente à cadeira
    const m = minha ? MEU : andaP(a) || andaP(b) ? ANDANDO : LARGO; let d = Math.hypot(dx, dz); if (d >= m) continue; if (d < .02) { dx = Math.sin(i * 2.4) * .02; dz = Math.cos(i * 2.4) * .02; d = .02; }
    const f = (m - d) / d * Math.min(1, dt * 14), move = (p, k) => { if (!k) return; p.esbarra = true; const P = p.g.position, g = andaP(p) ? .7 : 0, x = (dx - dz * g) * k, z = (dz + dx * g) * k; if (livre(P.x + x, P.z)) P.x += x; if (livre(P.x, P.z + z)) P.z += z; };
    move(a, -f * a.w / s); move(b, f * b.w / s);
  }
}

// quem prefere olhar de longe: costas na parede, a cada 90 cm, onde a parede está livre
export function encosta(lugares, blocos, [x0, x1, z0, z1], porta) {
  const L = []; for (let z = z0 + 1; z < z1 - .5; z += .3) L.push([x0 + .3, z, Math.PI / 2, 1, 0], [x1 - .3, z, -Math.PI / 2, -1, 0]); for (let x = x0 + .5; x < x1 - .4; x += .3) L.push([x, z1 - .3, Math.PI, 0, -1]);
  for (const [x, z, ry, nx, nz] of L) { if (Math.hypot(x - porta.x, z - porta.z) < 1.5 || Math.abs(Math.hypot(x - CENTRO.x, z - CENTRO.z) - CENTRO.r) < .8) continue;
    const bate = (a, b, r) => blocos.some(q => a > q[0] - r && a < q[2] + r && b > q[1] - r && b < q[3] + r); if (bate(x, z, .16) || bate(x + nx * .55, z + nz * .55, .1)) continue;
    if (lugares.some(l => Math.hypot(l.x - x, l.z - z) < (l.tipo === 'parede' ? .9 : .74))) continue; lugares.push({ x, z, ry, h: 0, tipo: 'parede', zona: 'parede', y: 0, dono: null }); }
}
