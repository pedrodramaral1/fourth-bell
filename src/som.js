// Sons do lugar, gerados na hora. Nenhum ruído contínuo: chiado de fundo soa como chuva e briga com a música.
let c, mestre, vozes = .2;
export const saida = () => mestre;
export const contexto = () => c;
export function liga() {
  if (c) { c.resume(); return; } try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} c = new (window.AudioContext ?? window.webkitAudioContext)(); c.resume(); document.addEventListener('visibilitychange', () => document.hidden ? c.suspend() : c.resume()); mestre = c.createGain(); mestre.gain.value = .5; mestre.connect(c.destination);
  setInterval(() => Math.random() < .5 && vozes > .1 && tinir(.03), 1900);
}
export const plateia = v => { vozes = v; };
const nota = (f, dur, v, tipo = 'sine') => { if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(v, c.currentTime + .003); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + dur); o.connect(g).connect(mestre); o.start(); o.stop(c.currentTime + dur); };
export const tinir = (v = .14) => { const f = 2300 + Math.random() * 900; nota(f, .5, v); nota(f * 1.51, .35, v * .6); nota(f * 2.7, .16, v * .4); };
const badala = (v = 1) => [[1, 2.6, .34], [2.01, 1.9, .2], [2.74, 1.3, .16], [3.76, .9, .1], [5.4, .5, .07]].forEach(([m, t, a]) => nota(880 * m, t, a * v));
export const sino = (n = 3) => { for (let i = 0; i < n; i++) setTimeout(badala, i * 330); };
export const servir = () => nota(180 + Math.random() * 120, .09, .05, 'triangle');
export const gole = () => [0, 190, 380].forEach(d => setTimeout(() => nota(150 + Math.random() * 40, .12, .16), d));
export function pum(v = .9) { if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(110, c.currentTime); o.frequency.exponentialRampToValueAtTime(34, c.currentTime + .7); g.gain.setValueAtTime(v, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + 1.1); o.connect(g).connect(mestre); o.start(); o.stop(c.currentTime + 1.2); }
// a galera: vozes que sobem e caem num "êêê", afinadas cada uma no seu tom
export function gritaria(v = .5) { if (!c) return; const t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .3, t + .16); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); g.connect(mestre); const bocas = [[620, 1], [1750, .5]].map(([f, a]) => { const k = c.createBiquadFilter(), q = c.createGain(); k.type = 'bandpass'; k.frequency.value = f; k.Q.value = 3.5; q.gain.value = a; k.connect(q).connect(g); return k; });
  for (let i = 0; i < 12; i++) { const o = c.createOscillator(), q = c.createGain(), f = (i % 3 ? 165 : 290) * (.82 + Math.random() * .45), a = t + Math.random() * .16; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .85, a); o.frequency.linearRampToValueAtTime(f * 1.3, a + .3); o.frequency.linearRampToValueAtTime(f * .95, a + 1.5); q.gain.value = .22; o.connect(q); bocas.forEach(k => q.connect(k)); o.start(a); o.stop(t + 1.7); } }
export function quebra(v = 1) { if (!c) return; for (let i = 0; i < 9; i++) setTimeout(() => nota(2600 + Math.random() * 4200, .16 + Math.random() * .2, .09 * v, 'triangle'), i * 24 + Math.random() * 30); }
export const surdo = v => { if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(78, c.currentTime); o.frequency.exponentialRampToValueAtTime(40, c.currentTime + .16); g.gain.setValueAtTime(v, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .24); o.connect(g).connect(mestre); o.start(); o.stop(c.currentTime + .25); };
export const passada = () => nota(70 + Math.random() * 20, .07, .1);
export const brilha = () => [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => setTimeout(() => nota(f, 1.6, .07), i * 85));
// a subida antes do drop: um tom que sobe. Devolve quem corta.
export function sobe() { if (!c) return () => {}; const g = c.createGain(), k = c.createBiquadFilter(), t = c.currentTime; k.type = 'lowpass'; k.frequency.setValueAtTime(300, t); k.frequency.exponentialRampToValueAtTime(4000, t + 3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + 3); k.connect(g).connect(mestre); const os = [1, 1.007, 1.5].map(m => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110 * m, t); o.frequency.exponentialRampToValueAtTime(660 * m, t + 3); o.connect(k); o.start(); return o; }); return () => { const a = c.currentTime; g.gain.cancelScheduledValues(a); g.gain.setTargetAtTime(0, a, .02); os.forEach(o => o.stop(a + .2)); }; }
