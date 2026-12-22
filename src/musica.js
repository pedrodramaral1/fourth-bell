import { contexto } from './som.js'; import { meusArquivos } from './sozinho.js'; import { proprias } from './proprias.js';
// Toca o que o servidor diz que está tocando, no mesmo ponto para todo mundo. Nunca repete sozinha.
export function lerLink(s) { // aceita youtu.be, watch, shorts, live, embed, music.youtube e o tempo do link (t=83, t=1m23s)
  s = s.trim(); if (/spotify/i.test(s)) return { erro: "Spotify can't play inside other apps. Paste the YouTube link for that song." };
  const m = s.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})(?![\w-])/) || s.match(/^([\w-]{11})$/); if (!m) return { erro: "That isn't a YouTube link." };
  const t = s.match(/[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?/); return { id: m[1], s: t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0 };
}
export class Musica {
  constructor(elemento, avisa) {
    this.avisa = avisa; this.volume = 85; this.fade = .12; this.audio = new Audio(); this.tocando = false; this.m = null;
    this.audio.onended = () => this.avisa('fim', this.m?.n); this.audio.onplay = () => this.muda(true); this.audio.onpause = () => this.muda(false); this.audio.onerror = () => this.arq && this.avisa('erro', this.m?.n);
    window.onYouTubeIframeAPIReady = () => { this.yt = new YT.Player(elemento, { width: 640, height: 360, playerVars: { controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, origin: location.origin }, events: {
      onReady: () => { this.pronto = true; this.posto = null; this.aplica(); if (this.m && !this.arq) this.carrega(); },
      onStateChange: e => { if (!this.m || this.arq) return; if (e.data === 0) { this.muda(false); this.avisa('fim', this.m.n); } else if (e.data === 1) { this.muda(true); this.acerta(); } else if (e.data === 2) this.muda(false); },
      onError: () => { if (this.m && !this.arq) { this.muda(false); this.falhou = this.m.n; this.avisa('erro', this.m.n); } } } }); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => this.avisa('rede'); document.head.append(s);
  }
  get arq() { return !!this.m && (this.m.id.startsWith('arq-') || proprias.has(this.m.id)); }
  get duracao() { return (this.arq ? this.audio.duration : this.yt?.getDuration?.()) || 0; }
  get certo() { return this.m ? this.m.pos + (this.m.pausada ? 0 : (performance.now() - this.m.visto) / 1000) : 0; }
  get agora() { return this.arq ? this.audio.currentTime : this.yt?.getCurrentTime?.() ?? 0; }
  muda(v) { if (this.tocando !== v) { this.tocando = v; this.avisa('estado'); } }
  cutuca() { if (this.m && !this.m.pausada && !this.tocando) this.arq ? this.audio.play().catch(() => {}) : this.pronto && this.yt.playVideo(); } // o navegador só solta o som depois de um toque
  aplica() { const v = Math.round(this.volume * this.fade); if (v === this.posto) return; this.posto = v; if (this.sala) this.sala.ganho.gain.setTargetAtTime(v / 100, this.sala.c.currentTime, .05); else this.audio.volume = v / 100; if (this.pronto) { this.yt.setVolume(v); v ? this.yt.unMute() : this.yt.mute(); } }
  // arquivo próprio passa pela sala: abafado na rua, aberto lá dentro, eco no fundo, lado certo. O YouTube só deixa mexer no volume.
  monta() { const c = contexto(); if (this.sala || !c) return; const n = c.sampleRate * 1.3, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } const f = c.createMediaElementSource(this.audio), abafa = c.createBiquadFilter(), grave = c.createBiquadFilter(), pan = c.createStereoPanner(), eco = c.createConvolver(), molhado = c.createGain(), ganho = c.createGain(); abafa.frequency.value = 380; grave.type = 'lowshelf'; grave.frequency.value = 110; eco.buffer = b; molhado.gain.value = .2; this.audio.volume = 1; f.connect(abafa).connect(grave).connect(pan).connect(ganho).connect(c.destination); grave.connect(eco).connect(molhado).connect(ganho); this.sala = { c, abafa, grave, pan, molhado, ganho }; this.posto = null; }
  lugar(lado, dentro, perto) { const s = this.sala; if (!s || !this.arq) return; const t = s.c.currentTime; s.abafa.frequency.setTargetAtTime(380 * Math.pow(45, dentro), t, .12); s.pan.pan.setTargetAtTime(lado * (1 - perto * .5), t, .08); s.molhado.gain.setTargetAtTime(.34 - perto * .26, t, .15); s.grave.gain.setTargetAtTime(perto * 7, t, .15); }
  segue(m) { // m vem do servidor, ou null quando a lista acabou
    const antes = this.m; this.m = m && { ...m, visto: performance.now() };
    if (!m) { this.audio.pause(); if (this.pronto) this.yt.stopVideo(); return this.muda(false); }
    if (antes?.n !== m.n) { if (this.arq) { if (this.pronto) this.yt.stopVideo(); } else this.audio.pause(); return this.carrega(); }
    const o = this.arq ? { p: () => this.audio.play(), s: () => this.audio.pause() } : this.pronto && { p: () => this.yt.playVideo(), s: () => this.yt.pauseVideo() }; if (!o) return;
    if (antes && antes.salto !== m.salto) { this.arq ? this.audio.currentTime = m.pos : this.yt.seekTo(m.pos, true); if (!m.pausada) o.p(); } else if (m.pausada) o.s(); else if (!this.tocando) { this.acerta(); o.p(); }
  }
  carrega() { const s = this.certo; if (this.arq) { this.monta(); if (this.pronto) this.yt.stopVideo(); this.audio.src = proprias.get(this.m.id) ?? meusArquivos.get(this.m.id)?.url ?? 'arquivo/' + this.m.id; this.audio.currentTime = s; if (!this.m.pausada) this.audio.play().catch(() => {}); } else if (this.pronto) { this.yt[this.m.pausada ? 'cueVideoById' : 'loadVideoById']({ videoId: this.m.id, startSeconds: s < 2 ? 0 : s }); this.posto = null; this.aplica(); } }
  acerta() { if (this.sozinho) { const olha = () => this.tocando && Math.abs(this.agora - this.certo) > 1 && this.avisa('acerto', this.agora); olha(); clearTimeout(this.reolha); this.reolha = setTimeout(olha, 1500); return; } /* sem outros para acompanhar, quem manda é o tocador: anúncio ou internet lenta não comem o começo */ if (Math.abs(this.agora - this.certo) > 2.5) this.arq ? this.audio.currentTime = this.certo : this.yt.seekTo(this.certo, true); }
}
