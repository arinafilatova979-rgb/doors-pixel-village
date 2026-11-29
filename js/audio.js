window.DG = window.DG || {};

DG.Audio = {
  ctx: null,
  muted: false,

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) this.ctx = new AC();
  },

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  tone(freq, dur, type, vol, slideTo) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  },

  noise(dur, vol, lowpass) {
    if (this.muted || !this.ctx) return;
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, Math.floor(sr * dur), sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = lowpass || 600;
    const gain = this.ctx.createGain();
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(vol || 0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t);
  },

  play(name) {
    this.resume();
    if (name === 'jump') this.tone(240, 0.12, 'triangle', 0.08, 420);
    else if (name === 'key') {
      this.tone(660, 0.12, 'triangle', 0.12, 880);
      setTimeout(() => this.tone(990, 0.2, 'triangle', 0.12, 1320), 90);
    } else if (name === 'lever') this.tone(180, 0.08, 'square', 0.08, 120);
    else if (name === 'plate') this.tone(140, 0.1, 'sine', 0.09, 210);
    else if (name === 'chest') this.tone(310, 0.22, 'sawtooth', 0.07, 520);
    else if (name === 'hide') this.tone(120, 0.14, 'triangle', 0.1, 80);
    else if (name === 'flash') this.tone(720, 0.04, 'square', 0.05, 520);
    else if (name === 'flicker') {
      this.noise(0.35, 0.08, 900);
      this.tone(65, 0.45, 'sawtooth', 0.09, 45);
    } else if (name === 'rush') {
      this.noise(1.1, 0.22, 340);
      this.tone(55, 1.0, 'sawtooth', 0.14, 95);
    } else if (name === 'psst') {
      this.noise(0.28, 0.14, 3400);
      this.tone(1200, 0.15, 'sine', 0.05, 800);
    } else if (name === 'scare_off') {
      this.tone(520, 0.15, 'sawtooth', 0.09, 240);
    } else if (name === 'hurt') {
      this.noise(0.18, 0.16, 700);
      this.tone(160, 0.22, 'sawtooth', 0.14, 65);
    } else if (name === 'dupe') {
      this.noise(0.25, 0.2, 420);
      this.tone(95, 0.3, 'sawtooth', 0.16, 42);
    } else if (name === 'door') {
      this.tone(340, 0.12, 'triangle', 0.1, 440);
      setTimeout(() => this.tone(540, 0.24, 'triangle', 0.1, 680), 100);
    } else if (name === 'win') {
      [523, 659, 784, 1046].forEach((f, i) =>
        setTimeout(() => this.tone(f, 0.26, 'triangle', 0.12), i * 110)
      );
    }
  }
};
