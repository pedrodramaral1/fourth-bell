// A TV do palco: cantos redondos e laterais que avançam para quem assiste, como tela de cinema curva.
// O vídeo do YouTube é plano e não dobra. Quem curva é o recorte e a moldura, então a borda da imagem acompanha a curva.
import * as THREE from 'three';
export const CURVA = .3; // quanto a lateral avança, em metros
const N = 176, expo = 2 / 5.5, pot = v => Math.sign(v) * Math.abs(v) ** expo;
const contorno = (a, b) => { // superelipse com pontos à mesma distância uns dos outros
  const c = Array.from({ length: 721 }, (_, i) => { const t = i / 720 * Math.PI * 2; return [a * pot(Math.cos(t)), b * pot(Math.sin(t))]; }), d = [0]; for (let i = 1; i < c.length; i++) d.push(d[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  let k = 0; return Array.from({ length: N + 1 }, (_, i) => { const q = i / N * d.at(-1); while (k < 719 && d[k + 1] < q) k++; const u = (q - d[k]) / (d[k + 1] - d[k] || 1); return [c[k][0] + (c[k + 1][0] - c[k][0]) * u, c[k][1] + (c[k + 1][1] - c[k][1]) * u, q]; });
};
const fundo = (x, w) => CURVA * (x / (w / 2)) ** 2;
const malha = (pos, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
export function tela(w, h) { // o recorte por onde o vídeo aparece
  const p = [], uv = [], ix = [], A = 12, c = contorno(w / 2, h / 2); for (let j = 0; j <= A; j++) for (const [x, y] of c) { const k = j / A; p.push(x * k, y * k, fundo(x * k, w)); uv.push(x * k / w + .5, y * k / h + .5); }
  for (let j = 0; j < A; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i, r = q + N + 1; ix.push(q, r, r + 1, q, r + 1, q + 1); } return malha(p, uv, ix);
}
export function faixa(w, h, de, ate, z0, z1, rep = 0) { // anel que acompanha a curva, de um perfil ao outro
  const a = contorno(w / 2 + de, h / 2 + de), b = contorno(w / 2 + ate, h / 2 + ate), p = [], uv = [], ix = [], T = a.at(-1)[2]; for (let i = 0; i <= N; i++) { p.push(a[i][0], a[i][1], fundo(a[i][0], w) + z0, b[i][0], b[i][1], fundo(b[i][0], w) + z1); const u = a[i][2] / T * (rep || 1); uv.push(u, 0, u, 1); }
  for (let i = 0; i < N; i++) { const q = i * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); } return malha(p, uv, ix);
}
