/** All sound is made on the spot with Web Audio; there are no audio files. */
export type Sfx = "click" | "page" | "hoof" | "discover" | "coin" | "hammer" | "dice" | "crash" | "cheer" | "thud" | "win" | "lose" | "magic";

class Sound {
  on = false;
  private c: AudioContext | null = null; private out!: GainNode; private echo!: DelayNode; private wind!: GainNode; private rain!: GainNode; private timer = 0; private next = 0; private deg = 0; private noise!: AudioBuffer; private night = false;

  toggle(on: boolean) {
    this.on = on;
    if (on && !this.c) this.build();
    if (this.c) { if (on) void this.c.resume(); this.out.gain.setTargetAtTime(on ? 0.5 : 0, this.c.currentTime, 0.3); }
    clearInterval(this.timer); if (on) { this.next = this.c!.currentTime + 0.4; this.timer = window.setInterval(() => this.tune(), 250); }
  }
  weather(w: string, hour: number) { this.night = hour < 6 || hour > 20; if (!this.c) return; const t = this.c.currentTime; this.rain.gain.setTargetAtTime(w === "rain" ? 0.16 : 0, t, 1.2); this.wind.gain.setTargetAtTime(w === "clear" ? 0.035 : 0.09, t, 1.5); }

  private build() {
    const c = (this.c = new AudioContext()); this.out = c.createGain(); this.out.gain.value = 0; const comp = c.createDynamicsCompressor(); this.out.connect(comp).connect(c.destination);
    this.echo = c.createDelay(1); this.echo.delayTime.value = 0.31; const fb = c.createGain(); fb.gain.value = 0.34; const lp = c.createBiquadFilter(); lp.frequency.value = 1700; this.echo.connect(lp).connect(fb).connect(this.echo); lp.connect(this.out);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const bed = (f: number, q: number, type: BiquadFilterType) => { const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(this.out); s.start(); return { g, b }; };
    const w = bed(380, 0.8, "bandpass"); this.wind = w.g; this.wind.gain.value = 0.035; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 190; lfo.connect(lg).connect(w.b.frequency); lfo.start(); this.rain = bed(2600, 0.3, "highpass").g;
  }

  /** A plucked string: a short burst of noise in a tuned, decaying loop. */
  private pluck(f: number, at: number, gain = 0.3, long = 1.6) {
    const c = this.c!, n = Math.floor(c.sampleRate * long), N = Math.max(2, Math.round(c.sampleRate / f)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < N && i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin((i / N) * Math.PI));
    for (let i = N; i < n; i++) d[i] = (d[i - N] + d[Math.max(0, i - N - 1)]) * 0.4985;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.setValueAtTime(gain, at); g.gain.linearRampToValueAtTime(0, at + long); s.connect(g); g.connect(this.out); g.connect(this.echo); s.start(at);
  }

  private tune() {
    const c = this.c!; if (c.state !== "running") return; const scale = [0, 2, 3, 5, 7, 9, 10], hz = (d: number, o: number) => 146.83 * Math.pow(2, o + Math.floor(d / 7) + scale[((d % 7) + 7) % 7] / 12), beat = this.night ? 0.52 : 0.36;
    while (this.next < c.currentTime + 0.7) {
      const bar = Math.round(this.next / beat) % 32;
      if (bar < 26) { this.deg += [-2, -1, -1, 1, 1, 2, 3, -3][(Math.random() * 8) | 0]; this.deg = Math.max(-1, Math.min(9, this.deg)); if (Math.random() < 0.72) this.pluck(hz(this.deg, 1), this.next, 0.17); if (bar % 4 === 0) { this.pluck(hz([0, 4, 3, 0][(bar / 8) | 0], -1), this.next, 0.24, 2.4); this.pluck(hz([4, 8, 7, 4][(bar / 8) | 0], -1), this.next + 0.02, 0.14, 2.2); } }
      if (!this.night && Math.random() < 0.03) this.chirp(this.next);
      this.next += beat;
    }
  }
  private chirp(at: number) { for (let i = 0; i < 3 + Math.random() * 3; i++) this.tone(2600 + Math.random() * 900, at + i * 0.11, 0.07, 0.025, "sine", 3600); }
  private tone(f: number, at: number, len: number, gain: number, type: OscillatorType = "sine", to?: number) { const c = this.c!, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g).connect(this.out); o.start(at); o.stop(at + len + 0.02); }
  private hiss(at: number, len: number, gain: number, f: number, q = 1) { const c = this.c!, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(b).connect(g).connect(this.out); s.start(at, Math.random()); s.stop(at + len); }

  play(s: Sfx) {
    if (!this.on || !this.c) return; const t = this.c.currentTime + 0.005;
    switch (s) {
      case "click": this.hiss(t, 0.04, 0.3, 1800, 3); break;
      case "page": this.hiss(t, 0.26, 0.22, 3200, 0.6); this.hiss(t + 0.09, 0.2, 0.14, 1900, 0.6); break;
      case "hoof": this.tone(150, t, 0.07, 0.12, "sine", 70); this.hiss(t, 0.03, 0.05, 900); break;
      case "discover": [0, 4, 7, 12].forEach((n, i) => this.pluck(293.66 * Math.pow(2, n / 12), t + i * 0.09, 0.26, 2)); break;
      case "coin": this.tone(2100, t, 0.18, 0.1, "triangle"); this.tone(3150, t + 0.06, 0.25, 0.08, "triangle"); break;
      case "hammer": this.tone(1240, t, 0.7, 0.2, "triangle"); this.tone(1873, t, 0.5, 0.12); this.hiss(t, 0.05, 0.6, 2400); break;
      case "dice": for (let i = 0; i < 7; i++) this.hiss(t + i * 0.05 + Math.random() * 0.03, 0.04, 0.4, 1300 + Math.random() * 900, 4); break;
      case "crash": this.hiss(t, 0.5, 0.9, 700, 0.5); this.tone(110, t, 0.4, 0.4, "triangle", 45); for (let i = 0; i < 6; i++) this.hiss(t + Math.random() * 0.3, 0.05, 0.4, 2400, 3); break;
      case "cheer": for (let i = 0; i < 14; i++) this.hiss(t + Math.random() * 0.8, 0.5, 0.1, 700 + Math.random() * 1200, 3); break;
      case "thud": this.tone(95, t, 0.22, 0.4, "sine", 42); break;
      case "win": [0, 3, 7, 12, 15].forEach((n, i) => this.pluck(220 * Math.pow(2, n / 12), t + i * 0.11, 0.3, 2.2)); break;
      case "lose": [7, 3, 0].forEach((n, i) => this.pluck(147 * Math.pow(2, n / 12), t + i * 0.2, 0.3, 2)); break;
      case "magic": for (let i = 0; i < 10; i++) this.tone(500 + i * 190, t + i * 0.045, 0.3, 0.05); break;
    }
  }
}
export const sound = new Sound();
