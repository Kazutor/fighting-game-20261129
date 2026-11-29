// Synthesised sound effects for Ember & Tide — WebAudio only, no audio files,
// no network. Every effect is a short oscillator/noise burst built on demand.
export class AudioSys {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.35;
        this.master.connect(this.ctx.destination);
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.35;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = lowpass;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter); filter.connect(g); g.connect(this.master);
    src.start(t0);
  }

  // Named effects; the match calls these at the moment the hit lands.
  play(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'jab': this.noise(0.08, 0.5, 3000); this.tone(220, 0.08, 'square', 0.25, 110); break;
      case 'heavy': this.noise(0.16, 0.7, 1800); this.tone(140, 0.18, 'sawtooth', 0.4, 55); break;
      case 'kick': this.noise(0.12, 0.6, 2400); this.tone(180, 0.12, 'triangle', 0.35, 90); break;
      case 'special': this.tone(660, 0.25, 'sawtooth', 0.25, 1320); this.noise(0.2, 0.3, 5000); break;
      case 'block': this.tone(880, 0.07, 'square', 0.2, 660); this.noise(0.05, 0.25, 6000); break;
      case 'jump': this.tone(300, 0.12, 'sine', 0.18, 520); break;
      case 'ko': this.tone(90, 0.7, 'sawtooth', 0.5, 35); this.noise(0.5, 0.6, 900); break;
      case 'round': this.tone(523, 0.12, 'square', 0.25); this.tone(784, 0.2, 'square', 0.25); break;
      case 'select': this.tone(660, 0.08, 'sine', 0.25, 880); break;
      case 'win': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.3), i * 110)); break;
      default: break;
    }
  }
}
