// Lentera Senja — synthesized sound effects (WebAudio, no audio files).
// Every sound is built from oscillators and filtered noise at play time,
// so the game ships no audio assets and loads nothing over the network.
export class SoundBank {
  constructor() {
    this.context = null;
    this.enabled = true;
  }

  // Created lazily on the first user gesture: browsers block audio before one.
  ensureContext() {
    if (this.context) return this.context;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      this.context = new Ctor();
    } catch {
      this.context = null;
    }
    return this.context;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  tone(freq, dur, type, gainValue, when = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainValue, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, filterFreq, gainValue, when = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  }

  click() { this.tone(660, 0.07, 'triangle', 0.12); }
  hover() { this.tone(880, 0.04, 'sine', 0.05); }
  pour() {
    this.noise(0.9, 900, 0.14);
    this.tone(220, 0.5, 'sine', 0.06, 0.1);
    this.tone(330, 0.5, 'sine', 0.05, 0.35);
  }
  drawer() {
    this.noise(0.25, 500, 0.16);
    this.tone(180, 0.12, 'square', 0.05, 0.2);
  }
  keyClink() {
    this.tone(1240, 0.09, 'triangle', 0.12);
    this.tone(1560, 0.12, 'triangle', 0.1, 0.07);
  }
  wipe() { this.noise(0.5, 2400, 0.08); }
  chestOpen() {
    this.tone(140, 0.3, 'sawtooth', 0.07);
    this.noise(0.3, 300, 0.12, 0.1);
    this.keyClink();
  }
  lanternLit() {
    this.tone(523, 0.25, 'sine', 0.1);
    this.tone(659, 0.25, 'sine', 0.1, 0.12);
    this.tone(784, 0.4, 'sine', 0.12, 0.24);
  }
  denied() { this.tone(160, 0.18, 'square', 0.08); }
  solvedJingle() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.3, 'triangle', 0.11, i * 0.14));
  }
}
