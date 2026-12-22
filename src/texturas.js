// Tudo que é desenhado em 2D: madeira, tapetes, rótulos, quadros e placas.
import * as THREE from 'three';

let semente = 7;
export const rnd = (a = 1, b) => {
  semente = (semente * 16807) % 2147483647;
  const v = (semente - 1) / 2147483646;
  return b === undefined ? v * a : a + v * (b - a);
};
export const escolhe = l => l[Math.floor(rnd(l.length))];

export function tela(w, h, desenha, repete) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  desenha(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const SERIFA = 'Georgia, "Times New Roman", serif';
function letra(x, txt, cx, cy, tam, cor, { peso = 'bold', esp = 0, max, fonte = SERIFA, estilo = '' } = {}) {
  x.font = `${estilo} ${peso} ${tam}px ${fonte}`;
  x.letterSpacing = esp + 'px';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor;
  x.fillText(txt, cx + esp / 2, cy, max);
  x.letterSpacing = '0px';
}

// ---------- materiais de superfície
export const madeira = (base, veio, tabuas = 4, junta = .55) => tela(1024, 1024, (x, w, h) => {
  const alt = h / tabuas;
  for (let i = 0; i < tabuas; i++) {
    const l = rnd(-7, 7);
    x.fillStyle = `hsl(${base[0] + rnd(-3, 3)} ${base[1]}% ${base[2] + l * .5}%)`;
    x.fillRect(0, i * alt, w, alt);
    x.save(); x.beginPath(); x.rect(0, i * alt, w, alt); x.clip();
    for (let k = 0; k < 70; k++) {
      const y = i * alt + rnd(alt), a = rnd(2, 9), f = rnd(.002, .008), p = rnd(9);
      x.strokeStyle = `hsl(${veio[0]} ${veio[1]}% ${veio[2] + rnd(-4, 9)}% / ${rnd(.08, .4)})`;
      x.lineWidth = rnd(.5, 2.4); x.beginPath();
      for (let u = 0; u <= w; u += 32) x.lineTo(u, y + Math.sin(u * f * 6.28 + p) * a * .5);
      x.stroke();
    }
    x.restore();
    if (junta) {
      x.fillStyle = `rgba(0,0,0,${junta})`; x.fillRect(0, i * alt, w, 3);
      const e = rnd(w); x.fillRect(e, i * alt, 3, alt);
    }
  }
}, true);

export const papelParede = (fundo, desenho) => tela(256, 256, (x) => {
  x.fillStyle = fundo; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = desenho; x.fillStyle = desenho; x.lineWidth = 3;
  for (const [cx, cy] of [[64, 64], [192, 192], [64, 320], [320, 64], [192, -64], [-64, 192]]) {
    for (let k = 0; k < 4; k++) { // trevo estilizado, repetido como damasco
      x.save(); x.translate(cx, cy); x.rotate(k * Math.PI / 2);
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(26, -18, 22, -52, 0, -56); x.bezierCurveTo(-22, -52, -26, -18, 0, 0); x.stroke();
      x.beginPath(); x.arc(0, -32, 6, 0, 7); x.fill(); x.restore();
    }
  }
}, true);

export const tijolo = () => tela(512, 512, (x) => {
  x.fillStyle = '#1d1512'; x.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 12; r++) for (let c = -1; c < 7; c++) {
    x.fillStyle = `hsl(${rnd(8, 18)} ${rnd(28, 42)}% ${rnd(17, 29)}%)`;
    x.fillRect(c * 85 + (r % 2) * 42 + 3, r * 42.6 + 3, 79, 37);
  }
}, true);

export const paralelepipedo = () => tela(1024, 1024, (x) => {
  x.fillStyle = '#07090a'; x.fillRect(0, 0, 1024, 1024);
  for (let r = 0; r < 20; r++) for (let c = -1; c < 15; c++) {
    const l = rnd(11, 23);
    x.fillStyle = `hsl(${rnd(180, 215)} 9% ${l}%)`;
    x.beginPath(); x.roundRect(c * 73 + (r % 2) * 36 + rnd(4), r * 51.2 + rnd(3), 66, 45, 13); x.fill();
    x.fillStyle = `rgba(190,215,215,${rnd(.02, .09)})`;
    x.beginPath(); x.ellipse(c * 73 + (r % 2) * 36 + 30, r * 51.2 + 14, 20, 6, 0, 0, 7); x.fill();
  }
}, true);

export const ladrilho = () => tela(512, 512, (x) => { // mosaico vitoriano da entrada
  const n = 8, s = 64, cores = ['#d8cdb0', '#15241d', '#6d1f1c'];
  x.fillStyle = cores[0]; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    x.save(); x.translate(i * s + 32, j * s + 32); x.rotate(Math.PI / 4);
    x.fillStyle = (i + j) % 2 ? cores[1] : cores[2]; x.fillRect(-19, -19, 38, 38);
    x.fillStyle = cores[0]; x.fillRect(-7, -7, 14, 14); x.restore();
  }
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2;
  for (let i = 0; i <= n; i++) { x.strokeRect(i * s, 0, 0, 512); x.strokeRect(0, i * s, 512, 0); }
}, true);

export const parquet = () => tela(1024, 1024, (x) => { // espinha de peixe da pista
  x.fillStyle = '#1b0f08'; x.fillRect(0, 0, 1024, 1024);
  const l = 192, a = 48;
  for (let i = -6; i < 14; i++) for (let j = -4; j < 26; j++) for (const lado of [0, 1]) {
    x.save(); x.translate(i * a * 5.657 + (lado ? 135.8 : 0), j * a * 1.414); x.rotate(lado ? -Math.PI / 4 : Math.PI / 4);
    x.fillStyle = `hsl(${rnd(20, 27)} ${rnd(42, 55)}% ${rnd(16, 26)}%)`;
    x.fillRect(1, 1, l - 2, a - 2); x.restore();
  }
}, true);

// ---------- tapetes
function no(x, cx, cy, r, cor, larg) { // nó celta de quatro laços
  x.lineWidth = larg; x.strokeStyle = cor;
  for (let k = 0; k < 4; k++) {
    x.save(); x.translate(cx, cy); x.rotate(k * Math.PI / 2);
    x.beginPath(); x.ellipse(0, -r * .48, r * .3, r * .5, 0, 0, 7); x.stroke(); x.restore();
  }
  x.beginPath(); x.arc(cx, cy, r * .56, 0, 7); x.stroke();
}
export const tapete = (w, h, fundo, borda, fio, fio2) => tela(w, h, (x) => {
  x.fillStyle = '#c9b88d'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#17120e'; for (let y = 0; y < h; y += 7) { x.fillRect(0, y, 16, 3); x.fillRect(w - 16, y, 16, 3); }
  const camada = (m, c) => { x.fillStyle = c; x.fillRect(m + 8, m, w - 2 * m - 16, h - 2 * m); };
  camada(8, borda); camada(18, fio); camada(23, borda); camada(78, fio); camada(84, fundo);
  const nx = Math.round((w - 90) / 62), ny = Math.round((h - 90) / 62);
  for (let i = 0; i < nx; i++) for (const y of [51, h - 51]) no(x, 59 + (i + .5) * (w - 118) / nx, y, 23, i % 2 ? fio : fio2, 3.5);
  for (let j = 0; j < ny; j++) for (const u of [59, w - 59]) no(x, u, 51 + (j + .5) * (h - 102) / ny, 23, j % 2 ? fio : fio2, 3.5);
  x.save(); x.beginPath(); x.rect(100, 90, w - 200, h - 180); x.clip();
  for (let u = 130, i = 0; u < w; u += 40, i++) for (let v = 112 + (i % 2) * 20; v < h; v += 40) {
    x.fillStyle = i % 2 ? fio2 : fio;
    for (let k = 0; k < 8; k++) { x.save(); x.translate(u, v); x.rotate(k * Math.PI / 4); x.beginPath(); x.ellipse(0, -7, 2.1, 5.4, 0, 0, 7); x.fill(); x.restore(); }
    x.fillStyle = borda; x.beginPath(); x.arc(u, v, 3.4, 0, 7); x.fill();
  }
  x.restore();
  if (h > 500) { // medalhão central
    x.fillStyle = borda; x.beginPath(); x.ellipse(w / 2, h / 2, w * .17, h * .23, 0, 0, 7); x.fill();
    x.strokeStyle = fio; x.lineWidth = 6; x.stroke();
    no(x, w / 2, h / 2, Math.min(w, h) * .15, fio, 8);
  }
  for (let i = 0; i < w * h / 40; i++) { x.fillStyle = `rgba(${i % 3 ? '0,0,0' : '190,150,100'},${rnd(.2)})`; x.fillRect(rnd(w), rnd(h), 2, 2); }
  x.fillStyle = 'rgba(28,14,8,.24)'; x.fillRect(0, 0, w, h);
});

// ---------- marcas
export function harpa(x, cx, cy, s, cor) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.strokeStyle = cor; x.fillStyle = cor; x.lineCap = 'round';
  x.lineWidth = .1; x.beginPath(); x.moveTo(.34, -.5); x.bezierCurveTo(.5, 0, .3, .35, -.12, .52); x.stroke(); // coluna
  x.lineWidth = .13; x.beginPath(); x.moveTo(-.12, .52); x.lineTo(-.42, -.18); x.stroke();                       // caixa
  x.lineWidth = .1; x.beginPath(); x.moveTo(-.42, -.18); x.bezierCurveTo(-.3, -.5, -.08, -.02, .34, -.5); x.stroke(); // braço
  x.lineWidth = .022;
  for (let i = 1; i < 9; i++) { const t = i / 9; x.beginPath(); x.moveTo(-.42 + t * .74, -.27 - t * t * .12); x.lineTo(-.4 + t * .3, -.12 + t * .6); x.stroke(); }
  x.restore();
}
export function estrela(x, cx, cy, r, cor) {
  x.fillStyle = cor; x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .4 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
  x.fill();
}
const CREME = '#f3e6c4', OURO = '#d9a441';
export const marcas = {
  guinness: { vidro: '#1a0d08', desenha(x, w, h) {
    x.fillStyle = '#0a0908'; x.fillRect(0, 0, w, h);
    harpa(x, w / 2, h * .33, h * .44, OURO);
    letra(x, 'GUINNESS', w / 2, h * .7, h * .17, CREME, { esp: h * .012, max: w * .92 });
    letra(x, 'DRAUGHT', w / 2, h * .86, h * .08, OURO, { esp: h * .02 });
  } },
  heineken: { vidro: '#0c5a22', desenha(x, w, h) {
    x.fillStyle = '#0b7a2c'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f4f4ea'; x.beginPath(); x.ellipse(w / 2, h / 2, w * .47, h * .4, 0, 0, 7); x.fill();
    x.fillStyle = '#0b7a2c'; x.beginPath(); x.ellipse(w / 2, h / 2, w * .44, h * .36, 0, 0, 7); x.fill();
    estrela(x, w / 2, h * .3, h * .11, '#e1251b');
    x.fillStyle = '#0c0f0c'; x.fillRect(w * .04, h * .42, w * .92, h * .22);
    letra(x, 'Heineken', w / 2, h * .53, h * .18, '#fff', { max: w * .84 });
  } },
  jameson: { vidro: '#1c4a26', desenha(x, w, h) {
    x.fillStyle = '#efe2bd'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a1f1f'; x.lineWidth = h * .03; x.strokeRect(w * .04, h * .06, w * .92, h * .88);
    letra(x, 'JAMESON', w / 2, h * .45, h * .19, '#7d1a1a', { max: w * .84 }); letra(x, 'IRISH WHISKEY', w / 2, h * .7, h * .09, '#1d3a26', { max: w * .8 });
  } },
  bushmills: { vidro: '#7a4316', desenha(x, w, h) {
    x.fillStyle = '#16130f'; x.fillRect(0, 0, w, h); letra(x, 'BUSHMILLS', w / 2, h * .45, h * .18, OURO, { max: w * .88 }); letra(x, '1608', w / 2, h * .72, h * .13, CREME);
  } },
  tullamore: { vidro: '#4c5a1c', desenha(x, w, h) {
    x.fillStyle = '#123524'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b765'; x.lineWidth = h * .014; x.strokeRect(w * .04, h * .04, w * .92, h * .92); x.fillStyle = '#d8b765'; x.fillRect(w * .1, h * .7, w * .8, h * .015); letra(x, 'TULLAMORE', w / 2, h * .3, h * .13, '#f0dfae', { max: w * .82 }); letra(x, 'D.E.W.', w / 2, h * .6, h * .26, '#f0dfae', { max: w * .8 }); letra(x, 'IRISH WHISKEY', w / 2, h * .85, h * .075, '#d8b765', { max: w * .76 });
  } },
  baileys: { vidro: '#2a1a12', desenha(x, w, h) {
    x.fillStyle = '#d8c394'; x.fillRect(0, 0, w, h); letra(x, 'BAILEYS', w / 2, h * .5, h * .2, '#3a1c10', { max: w * .88 });
  } },
  smithwicks: { vidro: '#5a1c0e', desenha(x, w, h) {
    x.fillStyle = '#7d1512'; x.fillRect(0, 0, w, h); letra(x, "SMITHWICK'S", w / 2, h * .46, h * .16, CREME, { max: w * .9 }); letra(x, 'RED ALE', w / 2, h * .7, h * .11, OURO);
  } },
};
export const rotulo = (m, w = 256, h = 200) => tela(w, h, marcas[m].desenha);
export const redondo = m => tela(512, 512, (x) => { // bolacha, tampo de barril, placa redonda
  const M = marcas[m]; x.save(); x.beginPath(); x.arc(256, 256, 256, 0, 7); x.clip();
  M.desenha(x, 512, 512); x.lineWidth = 34; x.strokeStyle = m === 'heineken' ? '#e9efe0' : OURO; x.beginPath(); x.arc(256, 256, 240, 0, 7); x.stroke(); x.restore();
});

export const fachada = nome => tela(2048, 160, (x, w, h) => {
  x.fillStyle = '#0c2419'; x.fillRect(0, 0, w, h); x.strokeStyle = OURO; x.lineWidth = 5; x.strokeRect(14, 14, w - 28, h - 28);
  x.shadowColor = '#000'; x.shadowOffsetX = 4; x.shadowOffsetY = 5;
  letra(x, nome, w / 2, h / 2 + 2, 128, '#f3f7f1', { esp: 2, peso: '900 expanded', fonte: '"Flex", sans-serif' });
  harpa(x, 190, h / 2, 96, OURO); harpa(x, w - 190, h / 2, 96, OURO);
});
export const vitral = () => tela(512, 256, (x, w, h) => {
  const c = ['#1f8f4a', '#2fbf6a', '#d9a441', '#0f5f38', '#b3312a', '#e8d9a0'];
  x.fillStyle = '#0f5f38'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.fillStyle = c[(i * 3 + j * 5) % 4]; x.beginPath(); x.moveTo(i * 64 + 32, j * 64); x.lineTo(i * 64 + 64, j * 64 + 32); x.lineTo(i * 64 + 32, j * 64 + 64); x.lineTo(i * 64, j * 64 + 32); x.fill(); }
  for (const cx of [128, 384]) for (let k = 0; k < 3; k++) { x.save(); x.translate(cx, 128); x.rotate(k * 2.094); x.fillStyle = c[k ? 1 : 4]; x.beginPath(); x.ellipse(0, -36, 24, 36, 0, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = '#0b0b09'; x.stroke(); x.restore(); }
  x.strokeStyle = '#0b0b09'; x.lineWidth = 5;
  for (let i = -4; i < 9; i++) { x.beginPath(); x.moveTo(i * 64 + 32, 0); x.lineTo(i * 64 + 288, 256); x.stroke(); x.beginPath(); x.moveTo(i * 64 + 288, 0); x.lineTo(i * 64 + 32, 256); x.stroke(); }
});

// ---------- quadros
const ceu = (x, w, h, a, b) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); };
export const mostrador = () => tela(512, 512, (x) => {
  x.fillStyle = '#efe2bf'; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill();
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i * Math.PI / 6; x.save(); x.translate(256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); x.rotate(a); letra(x, n, 0, 0, 62, '#1a120a'); x.restore(); });
  letra(x, 'DUBLIN', 256, 350, 32, '#5b3a18', { esp: 5 });
});
export const brilho = () => tela(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });

export const janelaRua = () => tela(512, 300, (x, w, h) => { // chuva e luz borrada do lado de fora
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#04090c'); g.addColorStop(1, '#0d1b1c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (const [a, b, r, c] of [[90, 120, 46, '255,176,90'], [330, 90, 34, '255,200,140'], [410, 190, 52, '60,220,130'], [220, 210, 26, '255,120,70'], [150, 230, 30, '90,150,190']]) { const q = x.createRadialGradient(a, b, 1, a, b, r); q.addColorStop(0, `rgba(${c},.55)`); q.addColorStop(.7, `rgba(${c},.22)`); q.addColorStop(1, `rgba(${c},0)`); x.fillStyle = q; x.fillRect(a - r, b - r, r * 2, r * 2); }
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(190,220,215,${rnd(.03, .2)})`; const a = rnd(w), b = rnd(h); rnd() < .3 ? x.fillRect(a, b, 1.4, rnd(10, 60)) : x.fillRect(a, b, rnd(1, 3), rnd(1, 4)); }
});

// A parede do palco segue a do Nova York Irish Pub: palavras gigantes, uma encostada na outra. brilho = só as que acendem.
const PAREDE = [['NOVA YORK', 'THE FOURTH BELL', 'PELOTAS'], ['LOUDER', 'SLÁINTE', 'JAMES JOYCE', '4 A.M.'], ['ONE MORE', 'DUBLIN', 'RING IT', 'A LITTLE RESPECT'], ['NO LAST ORDERS', 'IRISH PUB', 'ONE TEQUILA', 'ENCORE'], ['GOOD TIMES', 'GREAT FRIENDS', 'TURN IT UP'], ['WHERE THE STREETS', 'HAVE NO NAME', 'CRAIC'], ['STAY', 'SUB-CULTURE', 'HUNTING HIGH', 'AND LOW']];
export const parede = luz => tela(2048, 1376, (x, w, h) => {
  x.fillStyle = luz ? '#000' : '#0a1524'; x.fillRect(0, 0, w, h); x.textBaseline = 'middle'; const H = h / PAREDE.length;
  PAREDE.forEach((l, j) => { let a = 14; const larg = l.map(t => { x.font = `600 ${H * 1.02}px "Barlow Condensed"`; return x.measureText(t).width; }), k = (w - 28 - (l.length - 1) * 26) / larg.reduce((p, c) => p + c, 0); l.forEach((t, i) => { const forte = (i * 3 + j * 5) % 4 === 0; x.save(); x.translate(a, H * (j + .52)); x.scale(k, 1); x.fillStyle = luz ? (forte ? '#fff' : '#1c1c1c') : ['#7f97a8', '#4a6479', '#a9b7bd'][(i + j) % 3]; x.fillText(t, 0, 0); x.restore(); a += larg[i] * k + 26; }); });
  if (!luz) for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(10,21,36,${rnd(.7)})`; x.fillRect(rnd(w), rnd(h), rnd(2, 14), rnd(1, 5)); }
});
// toldo do Nova York: lona laranja queimada pela luz, letra e trevo dourados, barra recortada
export const toldo = () => tela(2048, 640, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7a2f07'); g.addColorStop(.35, '#c65a10'); g.addColorStop(.855, '#e8852a'); g.addColorStop(.865, '#b04c0c'); g.addColorStop(1, '#c96014'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const a = i * w / 8, q = x.createLinearGradient(a - 26, 0, a + 26, 0); q.addColorStop(0, 'rgba(60,18,0,0)'); q.addColorStop(.5, 'rgba(60,18,0,.5)'); q.addColorStop(1, 'rgba(60,18,0,0)'); x.fillStyle = q; x.fillRect(a - 26, 0, 52, h); } for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '255,210,150' : '50,14,0'},${rnd(.07)})`; x.fillRect(rnd(w), rnd(h), rnd(2, 22), 1); }
  x.shadowColor = 'rgba(50,12,0,.8)'; x.shadowOffsetY = 5; letra(x, 'Nova York', w / 2, h * .6, 190, '#f6cf6e', { max: w * .6 }); letra(x, 'IRISH PUB · PELOTAS', w / 2, h * .79, 56, '#f6cf6e', { esp: 12, max: w * .7 }); for (const a of [w * .12, w * .88]) for (let k = 0; k < 3; k++) { x.save(); x.translate(a, h * .66); x.rotate(k * 2.094); x.fillStyle = '#f6cf6e'; x.beginPath(); x.moveTo(0, -6); x.bezierCurveTo(-16, -40, -74, -52, -56, -98); x.bezierCurveTo(-42, -128, -10, -122, 0, -96); x.bezierCurveTo(10, -122, 42, -128, 56, -98); x.bezierCurveTo(74, -52, 16, -40, 0, -6); x.fill(); x.restore(); } x.shadowColor = 'transparent'; x.fillStyle = '#f6cf6e'; x.fillRect(0, h * .855, w, 5);
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * w / 16, h); x.lineTo(i * w / 16, h - 6); x.quadraticCurveTo((i + .02) * w / 16, h - 70, i * w / 16, h - 74); x.lineTo(i * w / 16, h); x.fill(); const c = (i + .5) * w / 16; x.beginPath(); x.moveTo(i * w / 16, h); x.lineTo(i * w / 16, h - 74); x.quadraticCurveTo(i * w / 16 + 8, h - 2, c, h - 2); x.quadraticCurveTo((i + 1) * w / 16 - 8, h - 2, (i + 1) * w / 16, h - 74); x.lineTo((i + 1) * w / 16, h); x.fill(); } });
// mármore verde de Connemara: fundo escuro, nuvem clara e veio branco quebrado
export const marmore = () => tela(1024, 1024, (x, w) => { x.fillStyle = '#06251a'; x.fillRect(0, 0, w, w); for (let i = 0; i < 240; i++) { const a = rnd(w), b = rnd(w), r = rnd(30, 170), g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${['18,92,62', '8,52,36', '46,128,88', '2,18,12'][i % 4]},${rnd(.1, .34)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
  for (let i = 0; i < 46; i++) { let a = rnd(w), b = rnd(-80, w), an = rnd(.5, 1.5); x.strokeStyle = i % 5 ? `rgba(150,215,180,${rnd(.08, .3)})` : `rgba(235,250,240,${rnd(.35, .75)})`; x.lineWidth = rnd(.6, i % 5 ? 2.2 : 3.4); x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 26; k++) { an += rnd(-.42, .42); a += Math.cos(an) * 24; b += Math.sin(an) * 24; x.lineTo(a, b); } x.stroke(); } }, true);
export const saida = () => tela(256, 96, (x, w, h) => { x.fillStyle = '#063d22'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9ffe0'; x.font = '600 70px "Barlow Condensed"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NO EXIT', w / 2, h / 2 + 4, w * .9); });

export const tranca = () => tela(256, 64, (x, w, h) => { // trança celta, em ouro velho
  x.fillStyle = '#0c2219'; x.fillRect(0, 0, w, h); x.lineCap = 'round';
  const fio = (f, a, b) => { x.beginPath(); for (let u = a; u <= b; u += 2) x.lineTo(u, h / 2 + Math.sin(u / w * 12.566 + f) * 17); x.stroke(); }, par = (f, a, b) => { x.strokeStyle = '#07130e'; x.lineWidth = 17; fio(f, a, b); x.strokeStyle = '#c4933c'; x.lineWidth = 11; fio(f, a, b); x.strokeStyle = '#f1cf83'; x.lineWidth = 2.5; fio(f, a, b); };
  for (const f of [0, 2.094, 4.189]) par(f, -4, w + 4); for (let k = 0; k < 6; k++) par([0, 2.094, 4.189][k % 3], (k + .15) * w / 6, (k + .62) * w / 6);
}, 1);
const listras = (x, w, h, l) => l.forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / l.length, 0, w / l.length + 1, h); });
export const CONDADOS = { eire: ['ÉIRE', ['#14804a', '#efe9dc', '#e58126'], '#14804a'], dublin: ['DUBLIN', ['#6fb4e6', '#16264f', '#6fb4e6'], '#efe9dc'], cork: ['CORK', ['#c4212a', '#f3f1ea', '#c4212a'], '#c4212a'], galway: ['GALWAY', ['#6e1230', '#f3f1ea', '#6e1230'], '#6e1230'], kerry: ['KERRY', ['#0f7a3c', '#e9b521', '#0f7a3c'], '#0f7a3c'], limerick: ['LIMERICK', ['#12834a', '#f3f1ea', '#12834a'], '#12834a'], mayo: ['MAYO', ['#0f7a3c', '#c4212a', '#0f7a3c'], '#f3f1ea'], clare: ['CLARE', ['#f0b428', '#1d4f9c', '#f0b428'], '#f0b428'] };
export const cachecol = p => tela(512, 84, (x, w, h) => { const [nome, l, tinta] = CONDADOS[p]; listras(x, w, h, l); for (const a of [0, w - 22]) for (let i = 0; i < 14; i++) { x.clearRect(a, i * 6 + 3, 22, 2.4); } x.font = '600 60px "Barlow Condensed"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 9; x.strokeStyle = l[1]; x.strokeText(nome, w / 2, h / 2 + 3, w * .8); x.fillStyle = tinta; x.fillText(nome, w / 2, h / 2 + 3, w * .8); for (let i = 0; i < w; i += 3) { x.fillStyle = 'rgba(0,0,0,.09)'; x.fillRect(i, 0, 1, h); } });
export const bandeira = p => tela(384, 256, (x, w, h) => { if (p === 'irlanda') return listras(x, w, h, CONDADOS.eire[1]); x.fillStyle = '#0a6b3a'; x.fillRect(0, 0, w, h); harpa(x, w / 2, h / 2, h * .74, '#f0c042'); });

// ---------- rótulos: um atlas só, para 200 garrafas custarem um desenho
const etiqueta = (fundo, tinta, nome, sub, { faixa, selo, moldura = tinta, tam = .2 } = {}) => (x, w, h) => {
  x.fillStyle = fundo; x.fillRect(0, 0, w, h); x.strokeStyle = moldura; x.lineWidth = h * .018; x.strokeRect(w * .035, h * .045, w * .93, h * .91); x.lineWidth = h * .007; x.strokeRect(w * .06, h * .08, w * .88, h * .84);
  if (faixa) { x.fillStyle = faixa; x.fillRect(0, h * .4, w, h * .3); } if (selo) { x.fillStyle = selo; x.beginPath(); x.arc(w / 2, h * .22, h * .1, 0, 7); x.fill(); for (let k = 0; k < 3; k++) { const a = k * 2.094 - 1.57; x.fillStyle = fundo; x.beginPath(); x.arc(w / 2 + Math.cos(a) * h * .035, h * .22 + Math.sin(a) * h * .035, h * .033, 0, 7); x.fill(); } }
  letra(x, nome, w / 2, h * .55, h * tam, tinta, { max: w * .82, esp: h * .006 }); letra(x, sub, w / 2, h * .8, h * .085, tinta, { max: w * .78, esp: h * .02, peso: 'normal' }); };
const papel = (x, w, h, fundo, fio) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, fundo); g.addColorStop(1, fundo); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(90,60,20,${rnd(.05)})`; x.fillRect(rnd(w), rnd(h), rnd(2, 10), 1); } x.strokeStyle = fio; x.lineWidth = 4; x.strokeRect(8, 8, w - 16, h - 16); x.lineWidth = 1.5; x.strokeRect(14, 14, w - 28, h - 28); };
export const ROTULOS = { ...marcas,
  redbreast: { desenha(x, w, h) { papel(x, w, h, '#efe2bf', '#7a1a12'); x.fillStyle = '#5a3a22'; x.beginPath(); x.ellipse(w * .5, h * .25, w * .13, h * .1, -.25, 0, 7); x.fill(); x.beginPath(); x.arc(w * .6, h * .17, h * .06, 0, 7); x.fill(); x.beginPath(); x.moveTo(w * .4, h * .25); x.lineTo(w * .27, h * .33); x.lineTo(w * .42, h * .32); x.fill(); x.fillStyle = '#d2401c'; x.beginPath(); x.ellipse(w * .575, h * .25, w * .068, h * .078, .1, 0, 7); x.fill(); x.fillStyle = '#20130b'; x.beginPath(); x.moveTo(w * .67, h * .155); x.lineTo(w * .72, h * .175); x.lineTo(w * .67, h * .19); x.fill(); x.beginPath(); x.arc(w * .62, h * .155, h * .011, 0, 7); x.fill(); x.fillRect(w * .5, h * .34, 2, h * .04); x.fillRect(w * .54, h * .34, 2, h * .04); letra(x, 'Redbreast', w / 2, h * .54, h * .19, '#7a1a12', { max: w * .84 }); x.fillStyle = '#7a1a12'; x.fillRect(w * .12, h * .64, w * .76, h * .13); letra(x, '12 YEAR OLD', w / 2, h * .737, h * .09, '#efe2bf', { max: w * .7, esp: 3 }); letra(x, 'SINGLE POT STILL', w / 2, h * .87, h * .06, '#3a2416', { max: w * .7, esp: 2 }); } },
  powers: { desenha(x, w, h) { papel(x, w, h, '#e0b04c', '#8c1414'); x.fillStyle = '#a5161a'; x.beginPath(); x.arc(w / 2, h * .27, h * .17, 0, 7); x.fill(); x.strokeStyle = '#f7dc93'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h * .27, h * .14, 0, 7); x.stroke(); letra(x, 'P', w / 2, h * .345, h * .22, '#f7dc93'); x.fillStyle = '#a5161a'; x.fillRect(0, h * .5, w, h * .22); letra(x, 'POWERS', w / 2, h * .675, h * .18, '#fff2cc', { max: w * .84, esp: 3 }); letra(x, 'GOLD LABEL', w / 2, h * .83, h * .085, '#5a0f12', { max: w * .7, esp: 4 }); letra(x, 'IRISH WHISKEY', w / 2, h * .91, h * .05, '#5a0f12', { max: w * .7, esp: 2 }); } },
  greenspot: { desenha(x, w, h) { papel(x, w, h, '#ece8d6', '#1b3d2a'); x.fillStyle = '#12934a'; x.beginPath(); x.arc(w / 2, h * .34, h * .21, 0, 7); x.fill(); letra(x, 'GREEN SPOT', w / 2, h * .7, h * .13, '#14311f', { max: w * .84, esp: 3 }); letra(x, 'SINGLE POT STILL', w / 2, h * .79, h * .055, '#14311f', { max: w * .7, esp: 2 }); letra(x, 'IRISH WHISKEY', w / 2, h * .87, h * .055, '#14311f', { max: w * .7, esp: 2 }); } },
  teeling: { desenha(x, w, h) { x.fillStyle = '#0d0f10'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a767'; x.lineWidth = 3; x.strokeRect(9, 9, w - 18, h - 18); x.lineWidth = 5; x.lineCap = 'round'; for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(w / 2, h * .4); x.quadraticCurveTo(w / 2 + s * (18 + k * 10), h * (.36 - k * .015), w / 2 + s * (34 + k * 9), h * (.3 - k * .045)); x.stroke(); } x.fillStyle = '#c9a767'; x.beginPath(); x.ellipse(w / 2, h * .32, 7, h * .1, 0, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2 + 4, h * .19, 8, 0, 7); x.fill(); letra(x, 'TEELING', w / 2, h * .64, h * .18, '#e8d3a0', { max: w * .82, esp: 5 }); letra(x, 'SMALL BATCH', w / 2, h * .76, h * .07, '#c9a767', { max: w * .7, esp: 4 }); letra(x, 'DUBLIN', w / 2, h * .88, h * .07, '#c9a767', { max: w * .7, esp: 6 }); } },
  paddy: { desenha(x, w, h) { papel(x, w, h, '#f6f1df', '#1d3f7a'); letra(x, 'OLD IRISH WHISKEY', w / 2, h * .2, h * .07, '#1d3f7a', { max: w * .76, esp: 2 }); x.fillStyle = '#1d3f7a'; x.beginPath(); x.moveTo(0, h * .32); x.quadraticCurveTo(w / 2, h * .22, w, h * .32); x.lineTo(w, h * .68); x.quadraticCurveTo(w / 2, h * .58, 0, h * .68); x.fill(); letra(x, 'Paddy', w / 2, h * .56, h * .28, '#f6f1df', { max: w * .8 }); letra(x, 'CORK', w / 2, h * .84, h * .09, '#a5161a', { esp: 6 }); } },
  dingle: { desenha(x, w, h) { x.fillStyle = '#0d5560'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8b04a'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, h * .3, h * .19, 0, 7); x.stroke(); x.fillStyle = '#ee7a24'; x.beginPath(); x.arc(w / 2, h * .19, h * .045, 0, 7); x.fill(); x.beginPath(); x.moveTo(w * .5, h * .23); x.quadraticCurveTo(w * .6, h * .3, w * .59, h * .44); x.lineTo(w * .41, h * .44); x.quadraticCurveTo(w * .4, h * .3, w * .5, h * .23); x.fill(); x.fillStyle = '#e8b04a'; for (let k = 0; k < 9; k++) { const a = -2.7 + k * .28; x.fillRect(w / 2 + Math.cos(a) * h * .15 - 2, h * .3 + Math.sin(a) * h * .15 - 2, 4, 4); } letra(x, 'DINGLE', w / 2, h * .68, h * .2, '#f7efd9', { max: w * .82, esp: 3 }); letra(x, 'ORIGINAL GIN', w / 2, h * .82, h * .08, '#e8b04a', { max: w * .7, esp: 4 }); } }, kilkenny: { desenha: etiqueta('#f0e0bc', '#8c1414', 'Kilkenny', 'IRISH CREAM ALE', { tam: .21 }) }, murphys: { desenha: etiqueta('#15120f', '#e4c072', "Murphy's", 'IRISH STOUT', { tam: .22 }) }, tequila: { desenha: etiqueta('#1fd07a', '#07140d', 'TEQUILA', 'RING THE BELL', { selo: '#07140d', tam: .23 }) } };
const NR = Object.keys(ROTULOS);
export const atlas = () => tela(2048, 2048, x => x.scale(2, 2) ?? NR.forEach((k, i) => { x.save(); x.translate(i % 4 * 256, Math.floor(i / 4) * 256); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); ROTULOS[k].desenha(x, 256, 256); x.restore(); }));
export const noAtlas = (geo, k) => { const i = NR.indexOf(k), u = geo.attributes.uv; for (let j = 0; j < u.count; j++) u.setXY(j, (i % 4 + .01 + u.getX(j) * .98) / 4, 1 - (Math.floor(i / 4) + 1 - (.01 + u.getY(j) * .98)) / 4); return geo; };

// luz quente atrás das prateleiras, com o vulto das garrafas no espelho
export const fundoBar = () => tela(1024, 768, (x, w, h) => { x.fillStyle = '#160803'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) { const y = j * h / 4, g = x.createLinearGradient(0, y, 0, y + h / 4); g.addColorStop(0, '#ffc779'); g.addColorStop(.28, '#c9762a'); g.addColorStop(1, '#3a1807'); x.fillStyle = g; x.fillRect(0, y + 8, w, h / 4 - 8); for (let i = 0; i < 26; i++) { const a = i * w / 26 + rnd(8), l = rnd(18, 26), al = rnd(90, 130); x.fillStyle = ['rgba(20,45,20,.55)', 'rgba(70,28,6,.55)', 'rgba(15,8,4,.6)'][i % 3]; x.fillRect(a, y + h / 4 - al * .66, l, al * .66); x.fillRect(a + l * .33, y + h / 4 - al, l * .34, al); } } });
export const chapaTeto = () => tela(512, 512, (x, w) => { // teto de chapa estampada, laca vermelha, como no Long Hall
  x.fillStyle = '#4a0a10'; x.fillRect(0, 0, w, w); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const a = i * 256 + 128, b = j * 256 + 128; for (const [r, c] of [[118, '#2a0508'], [112, '#6d141b'], [92, '#3a070c'], [86, '#5a0e15']]) { x.fillStyle = c; x.fillRect(a - r, b - r, r * 2, r * 2); } for (let k = 0; k < 8; k++) { x.save(); x.translate(a, b); x.rotate(k * .785); x.fillStyle = k % 2 ? '#8a1f27' : '#7a4a1c'; x.beginPath(); x.ellipse(0, -44, 13, 32, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#a8732c'; x.beginPath(); x.arc(a, b, 15, 0, 7); x.fill(); } }, true);
export const lousa = l => tela(512, 384, (x, w, h) => { x.fillStyle = '#0d1512'; x.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(220,235,225,${rnd(.035)})`; x.fillRect(rnd(w), rnd(h), rnd(30, 160), rnd(2, 18)); } l.forEach(([t, c], i) => { x.save(); x.translate(w / 2, 62 + i * (i ? 60 : 0) + (i ? 18 : 0)); x.rotate(rnd(-.02, .02)); x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${i ? 700 : 900} ${i ? 38 : 60}px "Flex"`; x.fillText(t, 0, 0, w * .88); x.restore(); }); });
export const nota = () => tela(256, 128, (x, w, h) => { x.fillStyle = '#b9c9a8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3f6a52'; x.lineWidth = 7; x.strokeRect(9, 9, w - 18, h - 18); harpa(x, 74, 64, 74, '#3f6a52'); letra(x, '10', 172, 66, 64, '#2f5743'); });

// ---------- néon: tubo branco por dentro, cor por fora
const tubo = (x, cor, esp, f) => { x.lineJoin = x.lineCap = 'round'; x.strokeStyle = cor; x.shadowColor = cor; for (const [b, l, a] of [[46, esp * 1.5, .55], [18, esp * 1.2, .9]]) { x.shadowBlur = b; x.lineWidth = l; x.globalAlpha = a; f(); } x.globalAlpha = 1; x.shadowBlur = 5; x.strokeStyle = '#fff'; x.lineWidth = esp * .42; f(); x.shadowBlur = 0; };
const trevoTubo = (x, a, b, r) => { x.beginPath(); for (let k = 0; k < 3; k++) { const g = k * 2.094, p = (u, v) => [a + (u * Math.cos(g) - v * Math.sin(g)) * r, b + (u * Math.sin(g) + v * Math.cos(g)) * r]; x.moveTo(...p(0, 0)); x.bezierCurveTo(...p(-.12, -.35), ...p(-.72, -.4), ...p(-.5, -.88)); x.bezierCurveTo(...p(-.38, -1.12), ...p(-.1, -1.05), ...p(0, -.8)); x.bezierCurveTo(...p(.1, -1.05), ...p(.38, -1.12), ...p(.5, -.88)); x.bezierCurveTo(...p(.72, -.4), ...p(.12, -.35), ...p(0, 0)); } x.stroke(); };
export const NEONS = {
  goon: [1024, 384, x => tubo(x, '#ff2a22', 15, () => { x.font = '900 190px "Flex"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('Ah, go on.', 512, 190, 900); })],
  selo: [768, 768, x => { tubo(x, '#1dff86', 14, () => { x.beginPath(); x.arc(384, 384, 330, 0, 7); x.stroke(); }); tubo(x, '#1dff86', 10, () => trevoTubo(x, 384, 262, 96)); tubo(x, '#ffb03a', 11, () => { x.font = '900 118px "Flex"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('Irish Pub', 384, 440, 560); }); tubo(x, '#1dff86', 8, () => { x.font = '800 62px "Flex"'; x.textAlign = 'center'; x.strokeText('Four A.M.', 384, 556, 400); }); }],
  pint: [512, 768, x => { tubo(x, '#ffab2e', 14, () => { x.beginPath(); x.moveTo(120, 190); x.lineTo(176, 660); x.lineTo(336, 660); x.lineTo(392, 190); x.stroke(); for (const y of [330, 430, 530]) { x.beginPath(); x.moveTo(206, y); x.lineTo(300, y - 24); x.stroke(); } }); tubo(x, '#fff1d0', 14, () => { x.beginPath(); x.moveTo(104, 190); x.bezierCurveTo(70, 90, 180, 70, 206, 116); x.bezierCurveTo(230, 60, 320, 64, 328, 118); x.bezierCurveTo(400, 80, 452, 130, 408, 190); x.closePath(); x.stroke(); }); }],
  harpa: [512, 640, x => tubo(x, '#23d6ff', 13, () => { x.beginPath(); x.moveTo(390, 90); x.bezierCurveTo(460, 330, 370, 500, 200, 570); x.lineTo(96, 240); x.bezierCurveTo(140, 110, 250, 300, 390, 90); x.stroke(); for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(110 + i * 38, 236 - i * 4); x.lineTo(112 + i * 30, 290 + i * 38); x.stroke(); } })],
  tequila: [1024, 512, x => { tubo(x, '#ffd23a', 15, () => { x.font = '900 200px "Flex"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('Tequila’s', 512, 160, 900); }); tubo(x, '#1dff86', 15, () => { x.font = '900 200px "Flex"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('Day', 512, 366, 500); }); }],
};
export const neon = k => { const [w, h, f] = NEONS[k]; return tela(w, h, f); };

// ---------- quadros: espelho de destilaria, cartaz de luta, retrato da casa. Tirados do que se pendura em pub de verdade.
const espelho = (nome, sub, cidade) => (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#31413a'); g.addColorStop(.45, '#8ba095'); g.addColorStop(.55, '#53665c'); g.addColorStop(1, '#18221d'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = OURO; x.lineWidth = 6; x.strokeRect(16, 16, w - 32, h - 32); x.lineWidth = 2; x.strokeRect(27, 27, w - 54, h - 54);
  for (const [a, b, s] of [[60, 60, 0], [w - 60, 60, 1.57], [w - 60, h - 60, 3.14], [60, h - 60, 4.71]]) { x.save(); x.translate(a, b); x.rotate(s); x.lineWidth = 4; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(k * 15, k * 15, 24 - k * 6, 2.6, 5.4); x.stroke(); } x.restore(); }
  x.shadowColor = '#000c'; x.shadowOffsetY = 4; letra(x, nome, w / 2, h * .36, h * .19, '#f0c766', { max: w * .78 }); harpa(x, w / 2, h * .58, h * .2, '#f0c766'); letra(x, sub, w / 2, h * .76, h * .085, '#f6ecd0', { max: w * .7, esp: 3 }); letra(x, cidade, w / 2, h * .87, h * .06, '#f0c766', { esp: 6 }); x.shadowColor = 'transparent'; x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(w * .55, 0); x.lineTo(w * .74, 0); x.lineTo(w * .4, h); x.lineTo(w * .21, h); x.fill(); };
const busto = (x, a, b, s, { pele = '#c99a78', bigode = 1, chapeu = 1, fita = '#17b356', cao } = {}) => { x.save(); x.translate(a, b); x.scale(s, s); x.fillStyle = '#0e1012'; x.beginPath(); x.moveTo(-120, 190); x.bezierCurveTo(-120, 80, -60, 66, 0, 62); x.bezierCurveTo(60, 66, 120, 80, 120, 190); x.fill(); x.fillStyle = '#e9e2d0'; x.beginPath(); x.moveTo(-26, 64); x.lineTo(26, 64); x.lineTo(0, 150); x.fill(); x.fillStyle = fita; x.beginPath(); x.moveTo(-9, 72); x.lineTo(9, 72); x.lineTo(13, 160); x.lineTo(-13, 160); x.fill();
  if (cao) { x.fillStyle = '#6a5d4b'; x.beginPath(); x.ellipse(0, 6, 50, 58, 0, 0, 7); x.fill(); x.fillStyle = '#4d4235'; for (const q of [-1, 1]) { x.beginPath(); x.ellipse(q * 48, 8, 17, 44, q * .25, 0, 7); x.fill(); } x.fillStyle = '#8f8069'; x.beginPath(); x.ellipse(0, 34, 29, 26, 0, 0, 7); x.fill(); x.fillStyle = '#0b0a09'; x.beginPath(); x.ellipse(0, 22, 12, 9, 0, 0, 7); x.fill(); for (const q of [-1, 1]) { x.beginPath(); x.arc(q * 20, -8, 6, 0, 7); x.fill(); } }
  else { x.fillStyle = pele; x.fillRect(-20, 40, 40, 34); x.beginPath(); x.ellipse(0, 6, 44, 56, 0, 0, 7); x.fill(); x.fillStyle = '#00000038'; x.beginPath(); x.ellipse(18, 10, 28, 52, 0, 0, 7); x.fill(); x.fillStyle = '#17110d'; for (const q of [-1, 1]) { x.beginPath(); x.ellipse(q * 17, 0, 5, 4, 0, 0, 7); x.fill(); x.fillRect(q * 17 - 11, -13, 22, 5); } if (bigode) { x.beginPath(); x.moveTo(0, 24); x.bezierCurveTo(-18, 18, -28, 34, -38, 22); x.bezierCurveTo(-30, 46, -8, 40, 0, 32); x.bezierCurveTo(8, 40, 30, 46, 38, 22); x.bezierCurveTo(28, 34, 18, 18, 0, 24); x.fill(); } }
  if (chapeu) { x.fillStyle = '#08090a'; x.beginPath(); x.ellipse(0, -30, 78, 14, -.05, 0, 7); x.fill(); x.beginPath(); x.moveTo(-46, -32); x.bezierCurveTo(-46, -92, -22, -92, 0, -80); x.bezierCurveTo(22, -92, 46, -92, 46, -32); x.fill(); x.fillStyle = fita; x.fillRect(-46, -50, 92, 14); } x.restore(); };
const quadroNovo = f => tela(512, 400, (x, w, h) => { f(x, w, h); const g = x.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, h * .85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(12,6,2,.5)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const cartazT = (x, w, l) => l.forEach(([t, y, s, c]) => { x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${s}px "Flex"`; x.fillText(t, w / 2, y, w * .88); });
export const pendurados = () => [
  espelho('Fourth Bell', 'Old Irish Whiskey', 'DUBLIN'),
  (x, w, h) => { ceu(x, w, h, '#0d3b2a', '#04120c'); busto(x, w / 2, 185, 1.15, { cao: 1 }); cartazT(x, w, [['The Owner', 370, 40, '#f3e6c4']]); },
  (x, w, h) => { x.fillStyle = '#d8402a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2d9a0'; x.fillRect(0, 128, w, 176); busto(x, 128, 210, .66, { fita: '#0f7a42' }); busto(x, 384, 210, .66, { pele: '#8a5a3c', fita: '#d8402a' }); cartazT(x, w, [['Saturday, 4 A.M.', 34, 30, '#f2d9a0'], ['Big Tom', 84, 60, '#fff4d8'], ['vs', 214, 60, '#1a0f0a'], ['The Rain', 344, 66, '#fff4d8']]); },
  (x, w, h) => { const c = ['#17a35a', '#e23d7b', '#f0b52e', '#1f6fd6', '#d8402a', '#7a35c9', '#0fb7b0', '#f3e6c4']; x.fillStyle = '#5b2f22'; x.fillRect(0, 0, w, h); c.forEach((q, i) => { const a = 22 + i % 4 * 120, b = 18 + Math.floor(i / 4) * 190; x.fillStyle = '#efe6d2'; x.beginPath(); x.arc(a + 54, b + 54, 54, 3.14, 0); x.fill(); x.fillRect(a, b + 52, 108, 122); x.fillStyle = '#ffdf9a'; x.beginPath(); x.arc(a + 54, b + 52, 42, 3.14, 0); x.fill(); x.fillStyle = q; x.fillRect(a + 18, b + 58, 72, 116); x.fillStyle = '#0003'; for (const [u, v] of [[27, 68], [58, 68], [27, 120], [58, 120]]) x.fillRect(a + u, b + v, 23, 42); x.fillStyle = OURO; x.beginPath(); x.arc(a + 54, b + 114, 5, 0, 7); x.fill(); }); }, // portas de Dublin
  espelho('Róisín & Sons', 'Stout, Porter and Trouble', 'CORK'),
  (x, w, h) => { x.fillStyle = '#e2d0a2'; x.fillRect(0, 0, w, h); busto(x, w / 2, 205, .92, {}); cartazT(x, w, [['WANTED', 46, 66, '#2a1408'], ['For one missing hat', 366, 32, '#7d1a1a']]); },
  (x, w, h) => { ceu(x, w, h, '#06131f', '#0e5a49'); for (let i = 0; i < 5; i++) { x.strokeStyle = ['#1dff8644', '#23d6ff33'][i % 2]; x.lineWidth = 26; x.beginPath(); for (let u = 0; u <= w; u += 20) x.lineTo(u, 70 + i * 26 + Math.sin(u * .014 + i) * 34); x.stroke(); } x.fillStyle = '#04100c'; [[w, 150], [360, 156], [330, 220], [345, 400], [w, 400]].forEach(([a, b], i) => i ? x.lineTo(a, b) : (x.beginPath(), x.moveTo(a, b))); x.fill(); x.fillStyle = '#0a2a26'; x.fillRect(0, 300, 340, 100); for (let i = 0; i < 40; i++) { x.fillStyle = '#ffffffaa'; x.fillRect(rnd(w), rnd(140), 2, 2); } }, // falésias de Moher com aurora
  (x, w, h) => { x.fillStyle = '#0c3a24'; x.fillRect(0, 0, w, h); for (const [a, g] of [[206, .5], [306, -.5]]) { x.save(); x.translate(a, 190); x.rotate(g); x.fillStyle = '#d9b27a'; x.beginPath(); x.roundRect(-10, -150, 20, 230, 8); x.fill(); x.beginPath(); x.ellipse(8, 104, 34, 48, .3, 0, 7); x.fill(); x.strokeStyle = '#2a1408'; x.lineWidth = 6; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-10, -146 + i * 14); x.lineTo(10, -140 + i * 14); x.stroke(); } x.restore(); } x.fillStyle = '#f6f0e0'; x.beginPath(); x.arc(256, 90, 24, 0, 7); x.fill(); cartazT(x, w, [['Hurling Club, 1916', 366, 38, '#f0c766']]); },
  (x, w, h) => { x.fillStyle = '#0a0b0c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.save(); x.beginPath(); x.rect(i % 2 * 256 + 5, (i > 1) * 200 + 5, 246, 190); x.clip(); x.fillStyle = ['#ff2fa0', '#1dff86', '#ffb03a', '#23d6ff'][i]; x.fillRect(0, 0, w, h); busto(x, i % 2 * 256 + 128, (i > 1) * 200 + 104, .72, { pele: ['#ffe3f1', '#eafff3', '#fff0d2', '#e0f9ff'][i], fita: '#0a0b0c' }); x.restore(); } }, // a família, em quatro cores
  espelho('Black & Late', 'Extra Stout', 'GALWAY'),
].map(quadroNovo);
