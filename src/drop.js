// O drop: quem segura o botão puxa a casa para o escuro e todo mundo agacha; quem solta manda o clarão, o salto, e o gelo seco.
// Referência: um vídeo de cabine. Um clarão só e pulsos na batida (menos de 3 por segundo), por causa de quem é sensível a luz.
import * as THREE from 'three';
import { brilho, rnd } from './texturas.js';
import * as som from './som.js';
export const DURA = 11;
export class Drop {
  constructor(cena, { X0, X1, Z0, Z1, ALTO }, calmo) {
    Object.assign(this, { prende: 0, segura: false, t: -1, meu: false, preso: 0, calmo, prox: 0, som: null, lim: { X0, X1, Z0, Z1, ALTO } });
    const N = 420, p = new Float32Array(N * 3), v = new Float32Array(N * 4); for (let i = 0; i < N; i++) { p.set([i % 2 ? 6.8 : 9.9, .3, -.85], i * 3); v.set([rnd(-.5, .5), rnd(4.5, 7.5), rnd(-.1, .55), rnd(.75)], i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('voo', new THREE.BufferAttribute(v, 4)); this.u = { t: { value: 9 }, px: { value: 600 }, mapa: { value: brilho() } };
    this.gelo = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 voo;uniform float t,px;varying float a; void main(){ float b=max(0.,t-voo.w),q=1.-exp(-b*2.6); vec3 p=position+vec3(voo.x*(.25+b*.9),voo.y*q*.55,voo.z*(b+.1)); p.y=min(p.y,3.9); a=step(.001,b)*(1.-smoothstep(.5,2.1,b)); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=px*(.16+.7*q)/max(.5,-m.z); }`, fragmentShader: 'uniform sampler2D mapa;varying float a;void main(){gl_FragColor=vec4(.86,.93,1.,texture2D(mapa,gl_PointCoord).a*a*.13);}' })); this.gelo.frustumCulled = false; this.gelo.visible = false; this.gelo.renderOrder = 9; cena.add(this.gelo);
  }
  get on() { return this.t >= 0 || this.segura; }
  comeca(meu) { if (this.segura) return; this.segura = true; this.meu = meu; this.preso = 0; this.prox = 0; if (meu) this.som = som.sobe(); }
  larga() { if (!this.segura) return false; this.segura = false; this.som?.(); this.som = null; if (this.prende < .3) return false; this.solta(); return true; }
  solta() { this.segura = false; this.som?.(); this.som = null; this.t = 0; this.prende = 0; this.gelo.visible = true; }
  cancela() { this.segura = false; this.som?.(); this.som = null; this.prende = 0; this.t = -1; }
  passo(dt, batida, altura) {
    if (this.segura) { this.preso += dt; this.prende = Math.min(1, this.prende + dt / 2.6); if (this.meu && (this.prox -= dt) < 0) { this.prox = .5 - .33 * this.prende; som.surdo(.25 + .5 * this.prende); } } else this.prende = Math.max(0, this.prende - dt * 5);
    let salto = 0, clarao = 0; if (this.t >= 0) { this.t += dt; salto = Math.min(1, this.t * 9) * (1 - Math.max(0, (this.t - DURA + 1.5) / 1.5)); const forte = this.calmo ? .12 : .8; clarao = this.t < .5 ? forte * Math.pow(1 - this.t / .5, 1.6) : this.calmo || this.t > 5 ? 0 : .1 * Math.pow(1 - batida % 1, 6); if (this.t > DURA) { this.t = -1; salto = 0; } }
    this.u.t.value = this.t < 0 ? 9 : this.t; this.u.px.value = altura; this.gelo.visible = this.t >= 0 && this.t < 3.2;
    return { prende: this.prende * this.prende * (3 - 2 * this.prende), salto, clarao };
  }
}
