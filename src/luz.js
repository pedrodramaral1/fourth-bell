// Luz fixa pré-calculada: um mapa visto de cima guarda âmbar (R), verde (G) e vermelho (B).
// Troca doze luzes por ponto de tela por uma única leitura de textura.
import * as THREE from 'three';
const X = -18, Z = -8, W = 36, D = 26, NX = 288, NZ = 208, fontes = [];
export const nivel = { value: new THREE.Vector3(1, 1, 1) }, mapa = { value: null };
export const fonte = (canal, i, x, y, z) => fontes.push([canal, i, x, y, z]);
export function calcula() {
  const d = new Uint16Array(NX * NZ * 4), h = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = X + (i + .5) / NX * W, z = Z + (j + .5) / NZ * D, s = [0, 0, 0];
    for (const [c, I, a, y, b] of fontes) { if ((b < 7) !== (z < 7.05)) continue; const q = (x - a) ** 2 + (z - b) ** 2 + (y - .7) ** 2 * .55, k = Math.max(0, 1 - q / 34); s[c] += I / (q + .7) * k * k / Math.PI; }
    d.set([h(s[0]), h(s[1]), h(s[2]), h(1)], (j * NX + i) * 4);
  }
  const t = mapa.value = new THREE.DataTexture(d, NX, NZ, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
}
function injeta(s) {
  s.uniforms.uCampo = mapa; s.uniforms.uNivel = nivel;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vChao;').replace('#include <project_vertex>', '#include <project_vertex>\nvChao=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vChao;uniform sampler2D uCampo;uniform vec3 uNivel;')
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { vec3 nm=inverseTransformDirection(normal,viewMatrix); vec3 c=texture2D(uCampo,(vChao.xz+nm.xz*.45-vec2(${X}.,${Z}.))/vec2(${W}.,${D}.)).rgb*uNivel;
      vec3 l=c.r*vec3(1.3,.82,.42)+c.g*vec3(.1,1.,.42)+c.b*vec3(1.,.1,.07);
      float alto=1.-.72*smoothstep(2.2,4.4,vChao.y); totalEmissiveRadiance+=diffuseColor.rgb*l*(.62+.38*nm.y)*alto*mix(1.,.45,metalnessFactor); }`);
}
export function ilumina(raiz) { const v = new Set(); raiz.traverse(o => [o.material].flat().forEach(m => m?.isMeshStandardMaterial && v.add(m))); v.forEach(prepara); }
export const prepara = m => { m.onBeforeCompile = injeta; return m; };
