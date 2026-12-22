// O que forra o pub: placas de parede, portão vermelho, tampos de tábua, matrículas e o teto de chapa.
// Tudo com o nome da casa. Referência: três fotos de pub (parede de placas, portão vermelho, mesa de tábua com emblema).
import { tela, rnd, harpa, estrela } from './texturas.js';

const CARTAZ = '900 expanded', SERIFA = 'Georgia, serif', FINA = '"Barlow Condensed"', LARGA = '"Flex"';
const CREME = '#ecdcb4', OURO = '#d39a3a', VERM = '#b3171b', VERDE = '#0f4a2c', PRETO = '#0d0c0b';
function txt(x, t, cx, cy, tam, cor, max, fonte = LARGA) { x.font = `${fonte === LARGA ? CARTAZ : fonte === FINA ? 600 : 'bold'} ${tam}px ${fonte}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(t, cx, cy, max); }
function arco(x, t, cx, cy, r, tam, cor, passo, baixo, fonte = SERIFA) { // letra por letra, em curva
  x.font = `bold ${tam}px ${fonte}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor; const l = [...t].map(c => Math.max(x.measureText(c).width, tam * .22)), soma = l.reduce((a, b) => a + b, 0) * passo; let a = -soma / r / 2;
  [...t].forEach((c, i) => { a += l[i] * passo / r / 2; x.save(); x.translate(cx, cy); x.rotate(baixo ? -a : a); x.fillText(c, 0, baixo ? r : -r); x.restore(); a += l[i] * passo / r / 2; });
}
export function trevo(x, a, b, r, cor) { x.fillStyle = x.strokeStyle = cor; for (let k = 0; k < 3; k++) { x.save(); x.translate(a, b); x.rotate(k * 2.094); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-r * .15, -r * .4, -r * .85, -r * .45, -r * .55, -r * .9); x.bezierCurveTo(-r * .35, -r * 1.12, -r * .1, -r, 0, -r * .78); x.bezierCurveTo(r * .1, -r, r * .35, -r * 1.12, r * .55, -r * .9); x.bezierCurveTo(r * .85, -r * .45, r * .15, -r * .4, 0, 0); x.fill(); x.restore(); } x.lineWidth = r * .14; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + r * .05, b + r * .6, a + r * .3, b + r * 1.05); x.stroke(); }
const gasto = (x, w, h, n = 1) => { for (let i = 0; i < w * h / 900 * n; i++) { x.fillStyle = `rgba(${i % 3 ? '10,6,4' : '150,110,70'},${rnd(.05, .32)})`; x.fillRect(rnd(w), rnd(h), rnd(1, 7), rnd(1, 3)); } };

// ---------- placas: [largura, altura em metros, forma, fundo, tinta, linhas, extra]
const caminho = { ret: (x, w, h) => x.rect(0, 0, w, h), oval: (x, w, h) => x.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7), seta: (x, w, h) => { x.moveTo(0, 0); x.lineTo(w - h * .5, 0); x.lineTo(w, h / 2); x.lineTo(w - h * .5, h); x.lineTo(0, h); },
  escudo: (x, w, h) => { x.moveTo(w * .06, h * .1); x.quadraticCurveTo(w * .3, h * .12, w / 2, 0); x.quadraticCurveTo(w * .7, h * .12, w * .94, h * .1); x.bezierCurveTo(w * 1.02, h * .6, w * .8, h * .85, w / 2, h); x.bezierCurveTo(w * .2, h * .85, -w * .02, h * .6, w * .06, h * .1); },
  porta: (x, w, h) => { x.moveTo(0, h); x.lineTo(0, h * .2); x.quadraticCurveTo(w / 2, -h * .2, w, h * .2); x.lineTo(w, h); } };
const P = [
  [1.15, .5, 'ret', VERDE, CREME, ['Fourth Bell', 'WHISKEY & STOUT']], [.62, .62, 'oval', VERM, CREME, ['Late', 'BAR'], 'aro'], [.95, .36, 'ret', PRETO, CREME, ['LOUDER'], 'borda'], [.58, .72, 'escudo', VERDE, OURO, ['Dublin', 'ROCK CLUB'], 'borda'],
  [.6, .82, 'ret', PRETO, OURO, ['TONIGHT', 'LIVE', 'ROCK', 'TILL FOUR'], 'borda'], [.5, .66, 'porta', '#2a1409', OURO, ['STOUT', 'PORTER', 'ALE', 'REGRET'], 'borda'], [1, .3, 'ret', '#8f1518', CREME, ['WHISKEY']], [.86, .34, 'oval', '#8a6a3c', '#1c0f06', ['Kettle & Reed', 'INSTRUMENTS'], 'aro'],
  [.55, .55, 'oval', PRETO, CREME, ['Side B', '33 RPM'], 'disco'], [.8, .24, 'seta', '#e4ddc8', '#14251c', ['GALWAY 208']], [.8, .24, 'seta', VERDE, CREME, ['CORK 253']], [.44, .56, 'ret', '#d8c79c', '#2a1408', ['No.4', 'SNUG', 'KNOCK FIRST'], 'borda'],
  [.62, .42, 'ret', '#a87a35', '#1d0e05', ['CASH ONLY', 'NO CREDIT, NO TEARS'], 'borda'], [.5, .5, 'oval', VERDE, CREME, ['Oysters', 'AND STOUT'], 'aro'], [.44, .6, 'ret', '#e6dcc4', '#8f1518', ['JUKEBOX', 'ONE COIN', 'THREE SONGS'], 'borda'], [.92, .28, 'ret', '#101b2a', '#cfe0ea', ['TURN IT UP'], 'borda'],
  [.4, .52, 'ret', '#1b1b1b', CREME, ['harpa', 'EST. 1987']], [.56, .7, 'escudo', '#7a1013', CREME, ['Black', '& LATE'], 'borda'], [.72, .3, 'ret', OURO, PRETO, ['MIND YOUR HEAD']], [.46, .46, 'oval', '#cfa03e', '#3a0a0a', ['Red Ale', 'CORK'], 'aro'],
  [.58, .44, 'ret', '#17130f', '#e9e1cd', ['BEWARE', 'OF THE DRUMMER'], 'borda'], [.42, .58, 'porta', '#0b3a22', CREME, ['trevo', 'CEAD MILE', 'FAILTE'], 'borda'], [1.05, .27, 'ret', '#d9ccb0', '#0d2a1c', ['LIVE MUSIC NIGHTLY'], 'borda'], [.6, .4, 'ret', '#5a0f12', OURO, ['Porter', 'BLACK AS SIN'], 'borda'],
  [.52, .52, 'oval', '#e8dfca', '#0d3a24', ['trevo', 'EIRE'], 'aro'], [.5, .36, 'ret', '#232323', '#e23a2a', ['AMP ROOM', 'KEEP OUT'], 'borda'], [.38, .5, 'ret', '#c9b27e', '#241207', ['4 A.M.', 'EVERY NIGHT'], 'borda'], [.76, .26, 'ret', '#12331f', '#f0e3bd', ['THE SNUG'], 'borda'],
];
const PX = 300, L = 2048; export const PLACAS = (() => { let a = 4, b = 4, alt = 0; return P.map(([w, h, forma, ...r]) => { const u = Math.round(w * PX), v = Math.round(h * PX); if (a + u + 4 > L) { a = 4; b += alt + 6; alt = 0; } const q = { w, h, forma, a, b, u, v, r }; a += u + 6; alt = Math.max(alt, v); return q; }); })();
const ALTURA = 1024;
export const placas = () => tela(L, ALTURA, x => PLACAS.forEach(({ a, b, u: w, v: h, forma, r: [fundo, tinta, linhas, extra] }) => {
  x.save(); x.translate(a, b); x.beginPath(); caminho[forma](x, w, h); x.closePath(); x.clip(); x.fillStyle = fundo; x.fillRect(0, 0, w, h);
  if (extra === 'borda') { x.strokeStyle = tinta; x.lineWidth = 14; x.beginPath(); caminho[forma](x, w, h); x.closePath(); x.stroke(); x.strokeStyle = fundo; x.lineWidth = 7; x.stroke(); }
  if (extra === 'aro') { x.strokeStyle = tinta; x.lineWidth = 5; x.beginPath(); x.ellipse(w / 2, h / 2, w * .43, h * .43, 0, 0, 7); x.stroke(); }
  if (extra === 'disco') { x.strokeStyle = '#2f2c29'; x.lineWidth = 1.5; for (let q = .2; q < .5; q += .022) { x.beginPath(); x.arc(w / 2, h / 2, w * q, 0, 7); x.stroke(); } x.fillStyle = VERM; x.beginPath(); x.arc(w / 2, h / 2, w * .23, 0, 7); x.fill(); }
  const k = extra === 'disco' ? .42 : forma === 'ret' || forma === 'seta' ? .84 : .7, n = linhas.length, pesos = linhas.map((t, i) => /^(harpa|trevo)$/.test(t) ? 2.2 : i ? .62 : 1.15), H = h * (extra === 'disco' ? .3 : n === 1 ? .8 : forma === 'ret' ? .78 : .62), soma = pesos.reduce((p, c) => p + c, 0); let y = (h - H) / 2 + (forma === 'porta' ? h * .06 : 0);
  linhas.forEach((t, i) => { const q = H * pesos[i] / soma, cy = y + q / 2, cx = w / 2 - (forma === 'seta' ? h * .16 : 0); y += q; if (t === 'harpa') return harpa(x, cx, cy, q * .86, tinta); if (t === 'trevo') return trevo(x, cx, cy, q * .42, tinta); txt(x, t, cx, cy + q * .04, q * .84, tinta, w * k, i || /^[A-Z .&,0-9]+$/.test(t) && n > 1 ? FINA : /[a-z]/.test(t) ? SERIFA : LARGA); });
  gasto(x, w, h); x.restore();
}));
export const naPlaca = (geo, i) => { const q = PLACAS[i], u = geo.attributes.uv; for (let j = 0; j < u.count; j++) u.setXY(j, (q.a + u.getX(j) * q.u) / L, 1 - (q.b + (1 - u.getY(j)) * q.v) / ALTURA); return geo; };

// ---------- acha lugar para cada peça na parede, da maior para a menor, sem encostar em nada. Medidas em metros.
export function arruma(itens, [a0, a1, b0, b1], ocupado = [], folga = .045) {
  const postos = ocupado.map(o => [...o]), saida = [], cx = (a0 + a1) / 2;
  for (const it of [...itens].sort((p, q) => q.w * q.h - p.w * p.h)) { let m = null, melhor = 1e9;
    for (let a = a0 + it.w / 2; a <= a1 - it.w / 2 + 1e-6; a += .05) for (let b = b0 + it.h / 2; b <= b1 - it.h / 2 + 1e-6; b += .05) { if (postos.some(([x, y, w, h]) => Math.abs(a - x) < (w + it.w) / 2 + folga && Math.abs(b - y) < (h + it.h) / 2 + folga)) continue; const v = Math.abs(b - (b0 + b1) / 2) * 1.6 + Math.abs(a - cx) * .5 + ((a * 7.3 + b * 3.1 + it.w * 9) % 1 + 1) % 1 * .5; if (v < melhor) { melhor = v; m = [a, b]; } }
    if (m) { postos.push([...m, it.w, it.h]); saida.push({ ...it, a: m[0], b: m[1] }); } }
  return saida;
}

// ---------- o letreiro do portão: preto direto sobre o vermelho, partido ao meio pelas duas folhas
export const portao = estreito => tela(1024, estreito ? 1180 : 620, (x, w, h) => {
  if (estreito) { arco(x, 'Fourth Bell', w / 2, h * .74, h * .46, 178, '#0b0706', .98); x.fillStyle = '#0b0706'; x.beginPath(); x.arc(w / 2, h * .66, 235, 0, 7); x.fill(); txt(x, 'BAR', w / 2, h * .665, 180, '#d11f1c', 380, SERIFA); }
  else { arco(x, 'Fourth Bell', w / 2, h * 1.62, h * 1.32, 205, '#0b0706', 1.02); x.fillStyle = '#0b0706'; x.beginPath(); x.arc(w / 2, h * .72, 158, 0, 7); x.fill(); txt(x, 'OLD', w / 2, h * .57, 46, '#d11f1c', 200, SERIFA); txt(x, 'Nº4', w / 2, h * .73, 124, '#d11f1c', 270, SERIFA); txt(x, 'IRISH PUB', w / 2, h * .885, 42, '#d11f1c', 210, SERIFA); }
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(0,0,0,${rnd(.1, .7)})`; x.fillRect(rnd(w), rnd(h), rnd(2, 16), rnd(1, 3)); }
});

// ---------- tampo de tábua com emblema queimado e pintado
export const tampo = k => tela(1024, 1024, (x, w) => {
  for (let i = 0; i < 8; i++) { const l = rnd(19, 33), a = i * 128; x.fillStyle = `hsl(${rnd(24, 34)} ${rnd(18, 32)}% ${l}%)`; x.fillRect(a, 0, 128, w); for (let j = 0; j < 46; j++) { const q = a + rnd(128), f = rnd(.003, .01), p = rnd(9); x.strokeStyle = `rgba(${j % 4 ? '14,8,4' : '190,160,120'},${rnd(.05, .32)})`; x.lineWidth = rnd(.6, 2.6); x.beginPath(); for (let v = 0; v <= w; v += 32) x.lineTo(Math.max(a, Math.min(a + 127, q + Math.sin(v * f * 6 + p) * 6)), v); x.stroke(); } for (let j = 0; j < 2; j++) { x.fillStyle = 'rgba(10,5,2,.7)'; x.beginPath(); x.ellipse(a + rnd(24, 104), rnd(w), rnd(5, 9), rnd(9, 16), 0, 0, 7); x.fill(); } x.fillStyle = '#050302'; x.fillRect(a - 3, 0, 6, w); }
  const c = w / 2, lar = '#d4581a', cre = '#e9dfca', pr = '#0f0e0e';
  if (k === 0) { // barra e escudo da casa, na diagonal
    x.save(); x.translate(c, c); x.rotate(-.5); for (const [m, cor] of [[26, '#1c0d05'], [12, cre], [0, lar]]) { x.fillStyle = cor; x.beginPath(); x.moveTo(-230 - m, -150 - m); x.lineTo(0, -250 - m * 1.2); x.lineTo(230 + m, -150 - m); x.lineTo(205 + m, 120 + m); x.lineTo(0, 260 + m * 1.2); x.lineTo(-205 - m, 120 + m); x.fill(); } txt(x, 'ROCK', 0, -138, 104, pr, 330); txt(x, 'CLUB', 0, 138, 98, pr, 290);
    for (const [m, cor] of [[24, '#1c0d05'], [11, cre], [0, pr]]) { x.fillStyle = cor; x.fillRect(-385 - m, -74 - m, 770 + m * 2, 148 + m * 2); } txt(x, 'FOURTH BELL', 0, 5, 118, cre, 710); x.restore();
  } else if (k === 1) { for (const [r, cor] of [[372, '#160a04'], [356, cre], [344, '#0c3b24'], [232, cre], [222, pr]]) { x.fillStyle = cor; x.beginPath(); x.arc(c, c, r, 0, 7); x.fill(); } arco(x, 'THE FOURTH BELL', c, c, 288, 74, cre, 1.1); arco(x, 'IRISH ROCK PUB', c, c, 290, 66, '#d39a3a', 1.12, 1); trevo(x, c, c + 14, 142, '#23a35c'); }
  else { for (const [r, cor] of [[380, '#0a0908'], [150, VERM], [18, '#0a0908']]) { x.fillStyle = cor; x.beginPath(); x.arc(c, c, r, 0, 7); x.fill(); } x.strokeStyle = '#36312d'; x.lineWidth = 2; for (let r = 166; r < 372; r += 9) { x.beginPath(); x.arc(c, c, r, 0, 7); x.stroke(); } txt(x, 'SIDE A', c, c - 78, 50, cre, 210); txt(x, 'Play it loud', c, c + 80, 42, cre, 220, SERIFA); }
  gasto(x, w, w, .8); x.globalAlpha = .5; for (let i = 0; i < 7; i++) { x.strokeStyle = 'rgba(8,4,2,.55)'; x.lineWidth = 6; x.beginPath(); x.arc(rnd(120, 900), rnd(120, 900), 46, rnd(6), rnd(6) + 4); x.stroke(); } x.globalAlpha = 1; // marcas de copo
});
export const xadrez = () => tela(256, 64, (x, w, h) => { x.fillStyle = '#3c3f42'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.save(); x.translate(i * 16 + 8, j * 16 + 8); x.rotate((i + j) % 2 ? .785 : -.785); x.fillStyle = '#9da3a8'; x.beginPath(); x.ellipse(0, 0, 7.5, 2.6, 0, 0, 7); x.fill(); x.restore(); } }, true);

// ---------- superfícies
export const tabuas = () => tela(1024, 1024, (x, w) => { for (let i = 0; i < 8; i++) { const a = i * 128; x.fillStyle = `hsl(${rnd(18, 28)} ${rnd(22, 34)}% ${rnd(8, 13)}%)`; x.fillRect(a, 0, 128, w); for (let j = 0; j < 50; j++) { const q = a + rnd(128), p = rnd(9); x.strokeStyle = `rgba(${j % 5 ? '0,0,0' : '120,84,54'},${rnd(.06, .34)})`; x.lineWidth = rnd(.6, 2.4); x.beginPath(); for (let v = 0; v <= w; v += 64) x.lineTo(q + Math.sin(v * .0123 + p) * 4, v); x.stroke(); } x.fillStyle = '#020101'; x.fillRect(a - 3, 0, 7, w); x.fillStyle = 'rgba(150,110,75,.16)'; x.fillRect(a + 5, 0, 2, w); } }, true);
export const chapa = () => tela(512, 512, (x, w) => { // chapa prensada, grafite
  x.fillStyle = '#17191b'; x.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = i * 128 + 64, b = j * 128 + 64; for (const [r, c] of [[62, '#0a0b0c'], [58, '#2a2d30'], [54, '#141618'], [40, '#24272a'], [37, '#16181a']]) { x.fillStyle = c; x.fillRect(a - r, b - r, r * 2, r * 2); } for (let k = 0; k < 4; k++) { x.save(); x.translate(a, b); x.rotate(k * 1.571 + .785); x.fillStyle = '#33373b'; x.beginPath(); x.ellipse(0, -20, 7, 16, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#4a4f54'; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); } }, true);
export const pano = () => tela(256, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8f3d0c'); g.addColorStop(.55, '#e98a2e'); g.addColorStop(1, '#ffc873'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { x.fillStyle = 'rgba(70,22,2,.38)'; x.fillRect(i * 8, 0, 3, h); } x.fillStyle = '#5a2106'; x.fillRect(0, 0, w, 7); x.fillRect(0, h - 7, w, 7); }); // abajur pregueado
export const matriculas = () => tela(2048, 128, (x, w, h) => { ['87-D-4004', '91-C-1916', '06-G-2350', '79-KY-77', '95-L-1312', '88-D-1988', '99-MO-404', '84-WX-33', '03-CE-1711', '90-D-0400'].forEach((t, i) => { const a = i * w / 10 + 5, l = w / 10 - 10; x.fillStyle = ['#d9d3c0', '#cbb878', '#d9d3c0', '#8fa69a'][i % 4]; x.beginPath(); x.roundRect(a, 10, l, h - 20, 10); x.fill(); x.fillStyle = '#163a78'; x.fillRect(a + 5, 16, 24, h - 32); txt(x, t, a + l / 2 + 14, h / 2 + 4, 62, '#14110d', l - 52, FINA); gasto(x, 0, 0); }); });
export { estrela };
