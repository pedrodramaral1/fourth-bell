// Tequila's Day. O sino apaga a casa, três badaladas acendem três folhas, a quarta serve todo mundo. Depois do gole a festa cresce: brinde, dança, agito. Todo mundo com o pé no chão (22/12/2026).
import * as THREE from 'three';
import { brilho, rnd } from './texturas.js';
const liso = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
export const GOLE = 6, POUSO = 13.5, FIM = 34;
export class Tequila {
  constructor(cena, { X0, X1, Z0, Z1, ALTO }, calmo) {
    this.t = -1; this.ultimo = -1e9; this.calmo = calmo; const N = this.N = 1500, p = new Float32Array(N * 3), f = new Float32Array(N), v = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const k = i % 10 === 9 ? 3 : i % 3; let x, y; // três folhas em coração e o talo
      if (k === 3) { const u = rnd(); x = .1 * Math.sin(u * 2.4) + rnd(-.02, .02); y = -u * 1.15; } else { let a = rnd(6.283), q = Math.sqrt(rnd()); if (rnd() < .55) q = 1; const hx = .5 * Math.sin(a) ** 3 * q, hy = (.42 * Math.cos(a) - .16 * Math.cos(2 * a) - .07 * Math.cos(3 * a) + .44) * q ** .9 + .06, g = k * 2.094; x = hx * Math.cos(g) - hy * Math.sin(g); y = hx * Math.sin(g) + hy * Math.cos(g); }
      p.set([x, y, rnd(-.04, .04)], i * 3); f[i] = k; const a = rnd(6.283), s = rnd(1.2, 5.2); v.set([Math.cos(a) * s, rnd(-.4, 3.2), Math.sin(a) * s], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('folha', new THREE.BufferAttribute(f, 1)); g.setAttribute('voo', new THREE.BufferAttribute(v, 3));
    this.u = { t: { value: 0 }, px: { value: 600 }, mapa: { value: brilho() } };
    this.trevo = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute float folha;attribute vec3 voo;uniform float t,px;varying float a;varying float o;
      void main(){ float nasce=.15+folha*.9,s=smoothstep(nasce,nasce+.45,t),b=max(0.,t-${GOLE.toFixed(1)}); vec3 p=position*(1.+.03*sin(t*5.+position.y*4.))*(2.-s); p.y-=(1.-s)*1.5;
        vec4 m=modelViewMatrix*vec4(p*1.05,1.); if(b>0.){ vec3 w=(modelMatrix*vec4(p*1.05,1.)).xyz+voo*(1.-exp(-b*1.3))*1.15; w.y-=.05*b*b; w.x+=sin(b*1.3+voo.x*9.)*.12*b; if(w.y<.05) w.y=.05; m=viewMatrix*vec4(w,1.); }
        o=smoothstep(0.,.6,b); a=s*(1.-smoothstep(${(POUSO - GOLE).toFixed(1)},${(POUSO + 7 - GOLE).toFixed(1)},b))*(.55+.45*sin(t*7.+position.x*40.+voo.z*6.)); gl_Position=projectionMatrix*m; gl_PointSize=px*(.034+.02*fract(voo.x*7.))/max(.4,-m.z); }`, fragmentShader: 'uniform sampler2D mapa;varying float a;varying float o;void main(){vec4 c=texture2D(mapa,gl_PointCoord);gl_FragColor=vec4(mix(vec3(.15,1.9,.7),vec3(2.4,1.5,.35),o),c.a*a);}' }));
    this.trevo.position.set(5.9, 2.15, 2.1); this.trevo.frustumCulled = false; this.trevo.visible = false; this.trevo.renderOrder = 8; cena.add(this.trevo);
    // o teto abre: aurora e estrelas
    this.ceu = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, f: { value: 0 } }, vertexShader: 'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t,f;varying vec2 q;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      void main(){ vec3 c=vec3(.004,.012,.03); vec2 g=q*7.,i=floor(g); float r=h(i); vec2 d=fract(g)-.5-vec2(h(i+3.)-.5,h(i+7.)-.5)*.6; c+=vec3(1.4,1.6,1.8)*step(.72,r)*smoothstep(.09,0.,length(d))*(.6+.4*sin(t*3.+r*60.));
        for(int k=0;k<3;k++){ float n=float(k),y=q.y-1.8*sin(q.x*.38+t*.35+n*2.1)-.8*sin(q.x*.9-t*.5+n)-n*1.2+1.4; float w=exp(-y*y*1.5)*(.55+.45*sin(q.x*3.2+t*1.4+n*3.)); c+=w*mix(vec3(.05,1.5,.6),n>1.5?vec3(1.5,.1,.85):vec3(.1,.8,1.5),n*.4); }
        gl_FragColor=vec4(c,f); }` }));
    this.ceu.position.set((X0 + X1) / 2, ALTO - .32, (Z0 + Z1) / 2); this.ceu.visible = false; this.ceu.renderOrder = -1; cena.add(this.ceu);
  }
  get on() { return this.t >= 0; }
  pode(T) { return !this.on && T - this.ultimo > 60; }
  comeca() { this.t = 0; }
  passo(dt, T, altura) { // devolve o que o resto da casa precisa saber
    if (!this.on) return null; const a = this.t, t = this.t += dt; if (t > FIM) { this.t = -1; this.ultimo = T; this.trevo.visible = this.ceu.visible = false; return { fim: true, luz: 1, ouro: 0, tempo: 1, som: null, agito: 0, passou: () => false }; }
    this.trevo.visible = t < POUSO + 7; this.u.t.value = t; this.u.px.value = altura; const ab = liso(GOLE, GOLE + 1.2, t) * (1 - liso(FIM - 5, FIM, t)); this.ceu.visible = ab > .01; this.ceu.material.uniforms.t.value = t; this.ceu.material.uniforms.f.value = ab * .96;
    return { luz: t < GOLE ? 1 - .94 * liso(0, .7, t) : 1, ouro: ab, tempo: t < GOLE ? 1 - .8 * liso(0, .8, t) : 1, som: t < GOLE ? 0 : t < FIM - 4 ? 1 : null, agito: (liso(GOLE + 4.2, POUSO, t) + liso(POUSO, POUSO + 6, t)) * (1 - liso(FIM - 3, FIM, t)), passou: q => a < q && t >= q || (q === 0 && a === 0) };
  }
}
