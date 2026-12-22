// Coreografia. Cada passo dura 8 tempos e sai do trecho da música: no verso o corpo marca, na subida segura, no refrão solta.
// Ângulos em radianos. o = ombro (negativo sobe para a frente), a = abre o braço, c = cotovelo. D é a mão do copo.
const { sin, cos, max, min, PI, floor, abs } = Math;
const liso = (a, b, v) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
export const AVANCO = .14; // a mola do braço chega 0,08 s atrasada: o gesto parte antes para bater junto com o tempo

// de que lado está o peso (-1 a 1): troca rápido e chega no lugar em cima da batida
const peso = b => { const q = b + .42, i = floor(q), l = i % 2 ? 1 : -1; return mix(-l, l, liso(0, .55, q - i)); };
const bate = b => .5 + .5 * cos(b * PI * 2); // 1 no tempo, 0 no contratempo
const par = b => { const q = (((b - 1) % 2) + 2) % 2; return max(0, 1 - min(q, 2 - q) / .3); }; // palma: só nos tempos 2 e 4

const PASSOS = {
  marca(o, b, m, E) { // passo e junta: abre um lado, o outro pé encosta
    const c = b / 2, i = floor(c + .2), l = i % 2 ? 1 : -1, k = liso(0, .38, c + .2 - i), v = mix(-l, l, k); o.hx = v * .11 * E; const fecha = max(0, sin((c + .2 - i) * PI)); for (const s of [0, 1]) { const lado = s ? 1 : -1; o.F[s] = [lado * .1 + v * .07 * E + (lado === -l ? -lado * .045 * k : 0), (lado === l ? max(0, sin(k * PI)) : max(0, sin(liso(.45, .9, c + .2 - i) * PI))) * .055 * E, 0]; }
    o.oE = -.35 - v * .4 * E; o.oD = -.35 + v * .4 * E; o.eC = o.dC = -1.05 - .25 * fecha; o.ty = v * .16 * E; o.tz = -v * .05 * E; },
  palma(o, b, m, E) { const p = par(b); o.oE = o.oD = -1.02 - .12 * p; o.eC = o.dC = -1.12; o.aE = o.aD = mix(.24, -.27, p); o.tx += .05 * p; o.cx += .05 * p; },
  torce(o, b, m, E) { // twist: quadril para um lado, ombros para o outro
    o.hy = m * .36 * E; o.ty = -m * .34 * E; o.oE = -.5 + m * .5 * E; o.oD = -.5 - m * .5 * E; o.eC = o.dC = -1.5; o.aE = o.aD = .26; o.q -= .035 * E; },
  cabeca(o, b, m, E) { const c = bate(b); o.tx = .1 + .1 * c * E; o.cx = -.06 + .34 * c * E; o.oE = -.3 - .1 * c; o.oD = -.3; o.eC = o.dC = -1.2 - .15 * c; o.aE = o.aD = .18; },
  aponta(o, b, m, E) { // um dedo para o teto, troca a cada dois tempos
    const v = peso(b / 2), a = liso(-.4, .4, v), c = bate(b); o.oE = mix(-2.65 + .22 * c, -.5, a); o.eC = mix(-.22 - .35 * (1 - c), -1.5, a); o.aE = mix(.34, .3, a); o.oD = mix(-.5, -2.65 + .22 * c, a); o.dC = mix(-1.5, -.22 - .35 * (1 - c), a); o.aD = mix(.3, .34, a); o.cx -= .1; o.cz = -v * .1; },
  soco(o, b, m, E) { const c = bate(b); o.oE = -2.2 - .5 * c; o.eC = -1.35 + 1.15 * c; o.aE = .2; o.oD = -.5; o.dC = -1.35; o.aD = .24; o.cx = -.12 + .12 * c; o.ty = -.12 - .1 * c; },
  alto(o, b, m, E) { const c = bate(b); o.oE = o.oD = -2.62 - .14 * c; o.eC = o.dC = -.5 + .38 * c; o.aE = .26 + m * .1; o.aD = .26 - m * .1; o.cx = -.14 + .1 * c; },
  onda(o, b, m, E) { // braços no alto, a sala inteira indo e voltando junto
    const v = sin(b * PI / 2), k = .3 * v; o.oE = o.oD = -2.75; o.eC = o.dC = -.22; o.aE = .16 - k; o.aD = .16 + k; o.hx = v * .07; o.tz = -v * .12; o.cz = -v * .1; o.cx = -.1; },
  peito(o, b, m, E) { // mão no coração, depois abre para cantar
    const q = (b / 4) % 1, k = liso(.46, .6, q) * (1 - liso(.94, 1, q)); o.oE = mix(-.78, -1.5, k); o.eC = mix(-1.95, -.3, k); o.aE = mix(-.42, .95, k); o.oD = mix(-.35, -1.4, k); o.dC = mix(-1.1, -.35, k); o.aD = mix(.2, .9, k); o.tx = mix(.06, -.09, k); o.cx = mix(.08, -.24, k); },
};
const MENU = { parada: ['cabeca'], intro: ['cabeca', 'marca', 'cabeca'], verso: ['marca', 'palma', 'torce', 'marca', 'cabeca', 'soco'], sobe: ['palma'], refrao: ['alto', 'soco', 'aponta', 'peito', 'alto', 'torce'], ponte: ['onda', 'onda', 'palma', 'marca'], fim: ['onda', 'peito', 'onda'] };
const CALMO = { intro: ['cabeca', 'marca'], verso: ['marca', 'cabeca', 'marca'], sobe: ['onda'], refrao: ['onda', 'onda', 'peito'], ponte: ['onda', 'marca'], fim: ['onda', 'peito'], parada: ['cabeca'] };
const acaso = n => { const s = sin(n * 127.1) * 43758.5; return s - floor(s); };

export function coreografia(som, { f, copo, vez }) {
  const calma = som.calma, b0 = som.batida * (calma ? .5 : 1) + (vez - .5) * .1, b = b0 + AVANCO, E = max(.3, som.energia), m = peso(b0), c = bate(b0), tr = som.trecho ?? 'verso', menu = (calma ? CALMO : MENU)[tr] ?? MENU.verso;
  // na onda e na palma a sala faz junto; no resto cada um puxa o seu
  const frase = floor(b0 / 8), junto = tr === 'ponte' || tr === 'fim' || tr === 'sobe', nome = menu[floor((junto ? acaso(frase) : acaso(frase * 3.1 + f)) * menu.length) % menu.length];
  const o = { nome, hx: m * .07 * E, hz: 0, hy: 0, q: -.022 - .055 * c * E, tx: .05 + c * .05 * E, ty: m * .1 * E, tz: -m * .06 * E, cx: .02 + c * .12 * E, cz: m * .07 * E, oD: -.4, oE: -.4, aD: .2, aE: .2, dC: -1.1, eC: -1.1, F: [0, 1].map(i => { const s = i ? 1 : -1, a = max(0, -s * m) ** 1.6 * E; return [s * (.13 - .035 * a), a * .07, a * .045]; }) };
  PASSOS[nome](o, b, peso(b), E);
  if (copo) { // o copo manda na mão direita: na frente do peito, e no alto quando a música pede
    const alto = /alto|onda|aponta/.test(nome) && f % 1 > .35; o.oD = alto ? -2.3 + .08 * c : -.62; o.dC = alto ? -.45 : -1.4; o.aD = alto ? .12 : .14; if (nome === 'palma') { o.aE = .16; o.oE = -1.5 - .5 * par(b); o.eC = -.9; } }
  return o;
}

// O DJ comanda: fone no ouvido no verso, a mão que sobe junto com a música, o pulo no refrão e a palma que ele puxa na ponte.
export function regencia(som, t) {
  const calma = som.calma, b0 = som.batida * (calma ? .5 : 1), b = b0 + AVANCO, E = max(.3, som.energia), c = bate(b), m = peso(b), tr = som.trecho, frase = floor(b0 / 8), o = { hx: peso(b0) * .05 * E, hz: 0, hy: 0, q: -.02 - .045 * bate(b0) * E, tx: .11 + .05 * c * E, ty: m * .05, tz: 0, cx: .04 + .15 * c * E, cy: 0, cz: 0, oD: -.72, dC: -.98, aD: .2, oE: -.66, eC: -1.02, aE: .2, F: [[-.13, 0, .02], [.13, 0, 0]], pulo: 0 };
  const risca = () => { const r = (b % 4) > 2 ? sin(b * PI * 4) : 0; o.dC += r * .13; o.oD += r * .05; };
  if (tr === 'sobe') { const k = som.subida; o.oE = mix(-.8, -2.85, liso(0, .9, k)); o.eC = mix(-1.1, -.15, k); o.aE = .24; o.oD = -.78; o.dC = -.95 + sin(t * 9) * .05; o.tx = .16 - .2 * k; o.cx = .1 - .34 * k; o.q = -.03 - .12 * k; }
  else if (tr === 'refrao' && !calma) { if (som.dentroDoTrecho < 16) { o.oE = o.oD = -2.6 - .18 * c; o.eC = o.dC = -.6 + .45 * c; o.aE = o.aD = .3; o.cx = -.12 + .14 * c; o.tx = .03; o.pulo = 1; } else if (frase % 2) { risca(); o.oE = -2.15 - .55 * c; o.eC = -1.3 + 1.1 * c; o.aE = .24; o.ty = -.12; } else { o.oE = -1.5 - .1 * c; o.eC = -.25; o.aE = .5 + .3 * m; o.oD = -.75; o.cy = -.25; } }
  else if (tr === 'ponte' || (calma && tr === 'refrao')) { if (frase % 2 && !calma) { const p = par(b); o.oE = o.oD = -2.45; o.eC = o.dC = -.75; o.aE = o.aD = mix(.3, -.2, p); o.cx = -.1; o.tx = 0; } else { const v = sin(b * PI / 2); o.oE = -2.7; o.eC = -.2; o.aE = .2 - .3 * v; o.tz = -v * .07; o.cx = -.06; } }
  else if (frase % 2) { risca(); o.oE = -.95; o.eC = -2.32; o.aE = .62; o.cz = -.16; o.cx += .05; o.cy = -.2; } // fone no ouvido, ouvindo a próxima
  else { risca(); o.cy = sin(t * .5) * .35; }
  return o;
}

// salto que cai em cima do tempo: o pé está no chão na batida e no ar no contratempo
export function salto(batida, vez) { const z = ((batida + (vez - .5) * .1) % 1 + 1) % 1, u = z > .5 ? z - 1 : z, ar = z > .2 && z < .86 ? sin((z - .2) / .66 * PI) : 0, dob = .1 + .36 * max(0, 1 - abs(u) / .2); return { ar, dob }; }
