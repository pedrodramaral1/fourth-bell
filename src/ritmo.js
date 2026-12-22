// O relógio da festa: em que tempo e em que trecho a música está. Tudo que dança pergunta aqui.
// O YouTube não deixa ouvir o áudio, então o mapa de cada música foi medido antes: batida por minuto e segundo em que cada trecho começa.
// Trechos: intro, verso, sobe (a galera se segura), refrao (explode), ponte, fim. zero: um tempo forte conhecido. calma: balada, ninguém pula.
const MAPAS = {
  x34icYC8zA0: { bpm: 114.15, zero: 42.2, t: [[0, 'intro'], [6.8, 'verso'], [38, 'sobe'], [42.2, 'refrao'], [59.1, 'ponte'], [66.6, 'verso'], [96.9, 'sobe'], [101.2, 'refrao'], [118, 'ponte'], [132.8, 'verso'], [147.5, 'sobe'], [151.6, 'refrao'], [186.9, 'fim']] },
  GzZWSrr5wFI: { bpm: 125.75, zero: 215.6, t: [[0, 'intro'], [155.2, 'verso'], [211, 'sobe'], [215.6, 'refrao'], [246.8, 'verso'], [271.4, 'sobe'], [276, 'refrao'], [303.4, 'ponte'], [340.6, 'sobe'], [345.2, 'refrao'], [372, 'fim']] },
  tkOr12AQpnU: { bpm: 118.3, zero: 59.1, t: [[0, 'intro'], [19.2, 'verso'], [54.6, 'sobe'], [59.1, 'refrao'], [75.1, 'ponte'], [83.7, 'verso'], [111.6, 'sobe'], [116.2, 'refrao'], [148.1, 'ponte'], [160, 'sobe'], [164.6, 'refrao'], [211.1, 'fim']] },
  s6VaeFCxta8: { bpm: 105.5, zero: 28.3, calma: true, t: [[0, 'intro'], [6, 'verso'], [28.3, 'refrao'], [56, 'verso'], [87.8, 'refrao'], [112, 'ponte'], [143.7, 'verso'], [186.8, 'refrao'], [213, 'fim']] },
  '6H7wyPSinUU': { bpm: 125.6, zero: 68.8, t: [[0, 'intro'], [22.7, 'verso'], [64.4, 'sobe'], [68.8, 'refrao'], [96.6, 'ponte'], [111.8, 'verso'], [141.2, 'sobe'], [145.7, 'refrao'], [172.5, 'ponte'], [183.7, 'verso'], [218.4, 'sobe'], [222.7, 'refrao'], [241.5, 'ponte'], [253.3, 'verso'], [280.7, 'fim']] },
};
const CLIPE = { GzZWSrr5wFI: 76.5, s6VaeFCxta8: 1.5 }; // segundos de cena antes da música no clipe: o arquivo de áudio não tem
// música colada por link: não há mapa, então a noite alterna trechos de 8 compassos e quem quiser marca a batida com o dedo
const CICLO = [['verso', 32], ['sobe', 8], ['refrao', 32], ['ponte', 16]], VOLTA = CICLO.reduce((s, c) => s + c[1], 0);
const FORCA = { intro: .45, verso: .68, sobe: .82, refrao: 1, ponte: .74, fim: .5 };
const guarda = 'fourth-bell-batida';

export class Ritmo {
  constructor() { this.batida = 0; this.forca = .3; this.trecho = 'intro'; this.dentro = 0; this.falta = 99; this.subida = 0; this.toques = []; try { this.meus = JSON.parse(localStorage.getItem(guarda)) ?? {}; } catch { this.meus = {}; } }
  mapa(m) { const base = MAPAS[m?.id], meu = this.meus[m?.id]; return { bpm: m?.bpm ?? 118, zero: 0, ...base, ...meu }; }
  // o relógio do vídeo anda aos trancos: aqui ele corre liso e só é puxado de leve para o lugar certo
  passo(dt, musica) {
    const m = musica.m, antes = this.trecho; this.mudou = false;
    if (!m || !musica.tocando) { this.pos = null; this.batida += dt * 40 / 60; this.forca += (.12 - this.forca) * (1 - Math.exp(-dt * 1.5)); this.subida = 0; if (!m || m.pausada) this.trecho = 'parada'; return this; }
    const real = musica.agora + (musica.arq ? CLIPE[m.id] ?? 0 : 0); if (this.pos == null || this.id !== m.id || Math.abs(real - this.pos) > .6) this.pos = real; else { this.pos += dt; if (real !== this.visto) this.pos += (real - this.pos) * .12; } this.visto = real; this.id = m.id;
    const M = this.mapa(m), b = (this.pos - M.zero) * M.bpm / 60, pulo = Math.abs(b + (this.base ?? 0) - this.batida); if (this.base == null || pulo > 1.5) this.base = Math.ceil((this.batida - b) / 32) * 32; // a contagem nunca anda para trás: quem usa o número não leva susto
    this.batida = Math.max(this.batida, b + this.base); this.calma = !!M.calma;
    if (M.t) { let i = 0; while (i < M.t.length - 1 && this.pos >= M.t[i + 1][0]) i++; this.trecho = M.t[i][1]; this.dentro = (this.pos - M.t[i][0]) * M.bpm / 60; this.falta = i < M.t.length - 1 ? M.t[i + 1][0] - this.pos : 99; this.dura = this.dentro + this.falta * M.bpm / 60; }
    else { let q = ((b % VOLTA) + VOLTA) % VOLTA, i = 0; while (q >= CICLO[i][1]) q -= CICLO[i++][1]; this.trecho = CICLO[i][0]; this.dentro = q; this.dura = CICLO[i][1]; this.falta = (this.dura - q) * 60 / M.bpm; }
    this.subida = this.trecho === 'sobe' ? Math.min(1, this.dentro / this.dura) : 0; this.mudou = antes !== this.trecho;
    this.forca += ((this.calma ? .55 : 1) * FORCA[this.trecho] - this.forca) * (1 - Math.exp(-dt * (this.trecho === 'refrao' ? 9 : 2))); return this;
  }
  // quem está jogando bate o dedo no tempo: seis toques bastam para achar a velocidade e o tempo forte
  marca() {
    const p = this.pos; if (p == null) return 0; const T = this.toques; if (T.length && (p - T.at(-1) > 2 || p < T.at(-1))) T.length = 0; T.push(p); if (T.length < 6) return T.length;
    const n = T.length, mi = (n - 1) / 2, mt = T.reduce((a, b) => a + b) / n, per = T.reduce((s, t, i) => s + (i - mi) * (t - mt), 0) / T.reduce((s, _, i) => s + (i - mi) ** 2, 0); let bpm = 60 / per; const base = MAPAS[this.id]?.bpm; if (base && Math.abs(bpm / base - 1) < .06) bpm = base; if (bpm < 50 || bpm > 200) return n;
    this.meus[this.id] = { bpm: +bpm.toFixed(2), zero: +(mt - mi * 60 / bpm).toFixed(3) }; if (MAPAS[this.id]) { const z = MAPAS[this.id].zero, q = 60 / bpm; this.meus[this.id].zero = +(z + ((this.meus[this.id].zero - z) % q)).toFixed(3); } this.base = null; try { localStorage.setItem(guarda, JSON.stringify(this.meus)); } catch { } return n;
  }
}
