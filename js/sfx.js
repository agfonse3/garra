export const Sfx = {
  ctx: null,
  muted: false,

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },

  tone(freq, dur, { type = 'sine', vol = 0.12, to = null, delay = 0 } = {}) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const t0 = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  },

  drop() { this.tone(520, 0.3, { type: 'triangle', to: 240 }); },
  grab() {
    this.tone(660, 0.1, { type: 'square', vol: 0.05 });
    this.tone(880, 0.14, { type: 'square', vol: 0.05, delay: 0.08 });
  },
  miss() { this.tone(320, 0.32, { type: 'sawtooth', vol: 0.04, to: 150 }); },
  slip() { this.tone(560, 0.4, { type: 'triangle', to: 110 }); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.2, { type: 'triangle', delay: i * 0.09 }));
  },
  join() {
    this.tone(880, 0.08, { vol: 0.08 });
    this.tone(1320, 0.12, { vol: 0.08, delay: 0.07 });
  },
  tick() { this.tone(1000, 0.05, { type: 'square', vol: 0.04 }); },
  go() { this.tone(784, 0.4, { type: 'square', vol: 0.06 }); },
  fanfare() {
    [523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', delay: i * 0.13 }));
  },
};
