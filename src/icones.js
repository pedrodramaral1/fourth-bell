// Ícones de cartaz de show, em linogravura: massa cheia, talho de goiva em negativo.
// Referência: Félix Vallotton, "La guitare" (1897). Caixa de 48, cor herdada do texto.
// Duas ferramentas fazem a mesma mão em todos: a faca treme o contorno, a goiva abre o talho.
const n1 = v => Math.round(v * 10) / 10;
const treme = (x, y) => { const s = Math.sin(x * 12.99 + y * 78.23) * 43758.5; return (s - Math.floor(s) - .5) * .5; };

// faca: recebe um caminho com M, L, Q e Z e devolve o mesmo caminho em cortes curtos e irregulares
const faca = d => {
  let x = 0, y = 0, s = '';
  const vai = (a, b, f) => { const k = Math.max(1, Math.round(Math.hypot(a - x, b - y) / 2.4)); for (let i = 1; i <= k; i++) { const [p, q] = f(i / k), m = i < k ? 1 : .5; s += `L${n1(p + treme(p, q) * m)} ${n1(q + treme(q, p) * m)}`; } x = a; y = b; };
  for (const [, c, r] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const v = r.trim().split(/[\s,]+/).map(Number), X = x, Y = y;
    if (c === 'M') { [x, y] = v; s += `M${x} ${y}`; }
    if (c === 'L') for (let i = 0; i < v.length; i += 2) { const A = x, B = y; vai(v[i], v[i + 1], t => [A + (v[i] - A) * t, B + (v[i + 1] - B) * t]); }
    if (c === 'Q') vai(v[2], v[3], t => { const u = 1 - t; return [u * u * X + 2 * u * t * v[0] + t * t * v[2], u * u * Y + 2 * u * t * v[1] + t * t * v[3]]; });
    if (c === 'Z') s += 'Z';
  }
  return s;
};
// goiva: entra fina, engorda depois do meio e sai. w é a largura, b é a barriga da curva
const goiva = (x1, y1, x2, y2, w = 2.2, b = 0) => { const l = Math.hypot(x2 - x1, y2 - y1), a = -(y2 - y1) / l, c = (x2 - x1) / l, x = x1 + (x2 - x1) * .62, y = y1 + (y2 - y1) * .62; return `M${x1} ${y1}Q${n1(x + a * (b + w))} ${n1(y + c * (b + w))} ${x2} ${y2}Q${n1(x + a * (b - w))} ${n1(y + c * (b - w))} ${x1} ${y1}Z`; };
// rabisco: linha de caneta em zigue-zague
const rabisco = (x1, x2, y, h, k, w = 2) => { const p = [...Array(k + 1)].map((_, i) => [n1(x1 + (x2 - x1) * i / k), y + (i % 2 ? -h : h)]); return `M${p.map(q => `${q[0]} ${n1(q[1] - w / 2)}`).join('L')}L${p.reverse().map(q => `${q[0]} ${n1(q[1] + w / 2)}`).join('L')}Z`; };
const bola = (x, y, r, q = r) => `M${x - r} ${y}Q${x - r} ${y - q} ${x} ${y - q}Q${x + r} ${y - q} ${x + r} ${y}Q${x + r} ${y + q} ${x} ${y + q}Q${x - r} ${y + q} ${x - r} ${y}Z`;
// roda: pontos em volta de um centro, do ângulo a até o b
const roda = (x, y, r, a, b, k = 12) => { const p = []; for (let g = a; g <= b; g += k) p.push(`${n1(x + r * Math.cos(g * Math.PI / 180))} ${n1(y + r * Math.sin(g * Math.PI / 180))}`); return p.join('L'); };
// sulco: talho que acompanha a borda redonda
const sulco = (x, y, r, a, b, w = 1.900) => { const k = (b - a) / 8, v = i => w / 2 * Math.sin(i * Math.PI / 8), f = (i, l) => roda(x, y, r + l * v(i), a + k * i, a + k * i); return `M${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => f(i, 1)).join('L')}L${[7, 6, 5, 4, 3, 2, 1].map(i => f(i, -1)).join('L')}Z`; };
const talha = (contorno, ...talhos) => `<path fill-rule="evenodd" d="${faca(contorno)}${talhos.join('')}"/>`;
// mexe: a parte que se anima, já com o eixo certo
const mexe = (eixo, ...p) => `<g class="mexe" style="transform-origin:${eixo}">${p.join('')}</g>`;
const vira = (g, p) => `<g transform="rotate(${g} 24 24)">${p}</g>`;

const folha = `<g class="folha" style="transform-origin:24px 24px">${talha(
  'M24 21.800Q19.500 18 15.500 15Q10.500 11.500 12.500 6.500Q15 1.800 19.700 2.500Q23 3.200 24 7Q25 3.200 28.300 2.500Q33 1.800 35.500 6.500Q37.500 11.500 32.500 15Q28.500 18 24 21.800Z',
  goiva(24, 19, 24, 9.500, 2.200), goiva(21, 15.500, 16.200, 7, 2.400), goiva(27, 15.500, 31.800, 7, 2.400))}</g>`;

const D = {
  trevo: () => folha + vira(120, folha) + vira(240, folha) + `<g class="talo" style="transform-origin:24px 24px">${talha('M23.200 26L24.800 26Q25 36 29.500 43L25.500 46.500Q22 38 23.200 26Z')}</g>`,

  bolacha: () => mexe('24px 40px', talha('M24 4Q45 4 45 21Q45 38 25 38L20 38L9.500 46L11 35.500Q3 31 3 21Q3 4 24 4Z', bola(24, 14.500, 4.300), bola(16.300, 25.500, 4.300), bola(31.700, 25.500, 4.300))),

  oculos: () => mexe('24px 18px', talha('M1.500 11L20 12Q24 14.500 28 12L46.500 11L46 18L43.800 19.500Q43.500 36.500 34 36.500Q26.500 36.500 25.700 22.500Q24 19.500 22.300 22.500Q21.500 36.500 14 36.500Q4.500 36.500 4.200 19.500L2 18Z',
    goiva(8.500, 29, 14.500, 17, 2.600), goiva(13, 32, 18.500, 20.500, 2), goiva(29.500, 29, 35.500, 17, 2.600), goiva(34, 32, 39.500, 20.500, 2))),

  nota: () => mexe('24px 24px', talha('M16 8.500Q29 7 43 2L43.500 34Q43.500 42.500 34.500 42.800Q26.500 42.800 26.500 36.500Q27 30 36 29.800L36 15.500Q29 18 23 18.500L22.500 39Q22 46.500 13.500 46.800Q5 46.500 5 40.300Q5.500 34 15.500 33.800Z', goiva(20, 14.500, 39, 9, 2.200), goiva(9.500, 41, 16, 38.500, 2.400), goiva(31, 37.500, 37.500, 35, 2.400))),

  tv: () => mexe('24px 14px', talha('M13 1.500L16 .5L24.500 10L33 .5L36 1.500L27.500 13L21.500 13Z')) + talha('M7 12Q24 9.500 41 12Q46 12.500 46.500 18Q47.500 28 46 37Q45.500 41.500 40 42L37 42.300L38.500 46.500L33.500 46.500L31.500 42.700Q24 43.200 16.500 42.700L14.500 46.500L9.500 46.500L11 42.300L8 42Q2.500 41.500 2 37Q.5 28 1.500 18Q2 12.500 7 12Z', 'M8.500 17.500Q20 15.500 31.500 17.500Q34 18 34.300 21Q35 28 34.200 33Q34 36.300 31 36.600Q20 38 9 36.600Q6 36.300 5.800 33Q5 28 5.700 21Q6 18 8.500 17.500Z', bola(40.500, 21.500, 2.300), bola(40.500, 29, 2.300)),

  pint: () => talha('M9 16.500L39 16.500Q39 26 35.500 33L34 46.500L14 46.500L12.500 33Q9 26 9 16.500Z', goiva(18.500, 42, 14.500, 21, 3.200))
    + mexe('24px 12px', talha('M8 13.500Q5.500 2 17 4Q24 -1.500 31 4Q42.500 2 40 13.500Z')),

  sino: () => talha('M2.500 2.500L7 2.500L7 5.500L29.500 5.500L29.500 9L7 9L7 14L2.500 14Z')
    + mexe('26px 8px', talha('M23.500 10.500L28.500 10.500L29 13Q36 15 36.500 23Q37 30 43 33L43 37L9 37L9 33Q15 30 15.500 23Q16 15 23 13Z',
      goiva(17, 30, 21, 16.500, 2.600, -.8), goiva(22.500, 29.500, 24, 19, 1.800, -.3), goiva(14, 33.800, 38, 33.800, 1.700)),
      talha(`M${roda(26, 42.500, 3.900, -60, 240, 30)}L24.800 38.600L27.200 38.600Z`)),

  luz: () => talha('M22 1L26 1L26 6Q38 8 40.500 20L7.500 20Q10 8 22 6Z', goiva(15, 17, 22, 9.500, 2.200)) + mexe('24px 20px', talha('M20.500 24L27.500 24L29 45L19 45Z') + talha('M10 24L16.500 24L11 42L2.500 38Z') + talha('M31.500 24L38 24L45.500 38L37 42Z')),

  maos: () => mexe('24px 44px', talha('M29.500 1.500L8 27.500L21 28L16.500 46.500L40.500 18.500L27 18Z', goiva(17, 25, 26.500, 11, 2.400))),

  esfregao: () => mexe('24px 44px', talha('M22 2Q36.500 20 36.500 30.500Q36.500 45.500 22 45.500Q7.500 45.500 7.500 30.500Q7.500 20 22 2Z', goiva(20, 40, 13.500, 28, 3, -1.500))) + talha('M39 3L41.300 9.200L47.500 11.500L41.300 13.800L39 20L36.700 13.800L30.500 11.500L36.700 9.200Z'),

  fechar: () => talha('M12 5.500Q15 5.500 24 16.500Q33 5.500 36 5.500Q42.500 5.500 42.500 12Q42.500 15 31.500 24Q42.500 33 42.500 36Q42.500 42.500 36 42.500Q33 42.500 24 31.500Q15 42.500 12 42.500Q5.500 42.500 5.500 36Q5.500 33 16.500 24Q5.500 15 5.500 12Q5.500 5.500 12 5.500Z'),
  voto: () => mexe('24px 44px', talha('M24 45Q20 36 10.500 28.500Q-1 19 5 9.500Q12 -.5 21 6Q23.500 8 24 12Q24.500 8 27 6Q36 -.5 43 9.500Q49 19 37.500 28.500Q28 36 24 45Z', goiva(24, 38, 24, 18, 3))),
  enviar: () => mexe('24px 24px', talha('M3.500 8Q3 2.500 8.500 4.500L43 21Q47.500 24 43 27L8.500 43.500Q3 45.500 3.500 40L7.500 27L27 24L7.500 21Z')),
  volume: () => talha('M3 16.500L12 16.500L25 5L25 43L12 31.500L3 31.500Z', goiva(15, 28.500, 21.500, 14, 2.400), goiva(6.500, 28, 7, 19.500, 1.900))
    + mexe('25px 24px', talha('M29 15.500L32 13Q38.500 24 32 35L29 32.500Q33.500 24 29 15.500Z'), talha('M36 9.500L39.500 7Q49.500 24 39.500 41L36 38.500Q44 24 36 9.500Z')),
  pular: () => mexe('24px 24px', talha('M6 5L32 24L6 43Z', goiva(10.500, 34.500, 11, 13.500, 2.400), goiva(15.500, 31, 16, 18, 1.900))) + talha('M34.500 5.500L42 5L42.500 43L35 42.500Z', goiva(38.500, 37, 38.500, 12, 1.900)),
};
export const nomes = Object.keys(D);
const pronto = Object.fromEntries(nomes.map(n => [n, `<svg class="i i-${n}" viewBox="0 0 48 48" width="1em" height="1em" fill="currentColor" aria-hidden="true">${D[n]()}</svg>`]));
export const icone = n => pronto[n] ?? '';
