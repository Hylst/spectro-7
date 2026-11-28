// Procedural audio engine — synthesizes all music & SFX via the Web Audio API.
// No external files needed. Everything is generated at runtime.

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverb: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;

  private started = false;
  private _muted = false;

  // Ambient layers
  private subOsc: OscillatorNode | null = null;
  private subGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneLfo: OscillatorNode | null = null;
  private droneLfoGain: GainNode | null = null;
  private fearOsc: OscillatorNode | null = null;
  private fearGain: GainNode | null = null;
  private noiseSrc: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseLfo: OscillatorNode | null = null;
  private noiseLfoGain: GainNode | null = null;

  private tension = 0; // 0..1
  private emfLevel = 0; // 0..5
  private schedulerId: number | null = null;
  private nextBeep = 0;
  private nextHeart = 0;
  private nextWhisper = 0;

  get muted() {
    return this._muted;
  }

  /** Must be called from a user gesture. */
  init() {
    if (this.started) {
      this.ctx?.resume();
      return;
    }
    const Ctx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    const ctx = this.ctx;

    this.master = ctx.createGain();
    this.master.gain.value = this._muted ? 0 : 0.9;
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -18;
    this.compressor.ratio.value = 6;

    // Reverb
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.makeImpulse(3.2, 2.6);
    this.reverbGain = ctx.createGain();
    this.reverbGain.gain.value = 0.32;

    this.master.connect(this.compressor);
    this.compressor.connect(ctx.destination);
    this.reverb.connect(this.reverbGain);
    this.reverbGain.connect(this.master);

    this.buildAmbient();
    this.started = true;
    this.startScheduler();
  }

  private makeImpulse(duration: number, decay: number) {
    const ctx = this.ctx!;
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  private makeNoiseBuffer(seconds: number) {
    const ctx = this.ctx!;
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    return buf;
  }

  private buildAmbient() {
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // ---- Sub bass drone ----
    this.subOsc = ctx.createOscillator();
    this.subOsc.type = "sine";
    this.subOsc.frequency.value = 27.5;
    this.subGain = ctx.createGain();
    this.subGain.gain.value = 0.12;
    this.subOsc.connect(this.subGain);
    this.subGain.connect(this.master!);
    this.subOsc.start(now);

    // ---- Detuned drone pad ----
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.0;
    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = "lowpass";
    this.droneFilter.frequency.value = 320;
    this.droneFilter.Q.value = 6;

    const baseFreqs = [55, 58.27, 82.41, 110];
    baseFreqs.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 === 0 ? "sawtooth" : "triangle";
      o.frequency.value = f;
      o.detune.value = (Math.random() - 0.5) * 14;
      o.connect(this.droneGain!);
      o.start(now);
      this.droneOscs.push(o);
    });
    this.droneGain.connect(this.droneFilter);
    this.droneFilter.connect(this.master!);
    this.droneFilter.connect(this.reverb!);

    // Slow LFO on filter cutoff for movement
    this.droneLfo = ctx.createOscillator();
    this.droneLfo.type = "sine";
    this.droneLfo.frequency.value = 0.07;
    this.droneLfoGain = ctx.createGain();
    this.droneLfoGain.gain.value = 180;
    this.droneLfo.connect(this.droneLfoGain);
    this.droneLfoGain.connect(this.droneFilter.frequency);
    this.droneLfo.start(now);

    // ---- Fear oscillator (dissonant high tone, rises with tension) ----
    this.fearOsc = ctx.createOscillator();
    this.fearOsc.type = "sine";
    this.fearOsc.frequency.value = 1320;
    this.fearGain = ctx.createGain();
    this.fearGain.gain.value = 0.0;
    this.fearOsc.connect(this.fearGain);
    this.fearGain.connect(this.master!);
    this.fearGain.connect(this.reverb!);
    this.fearOsc.start(now);

    // ---- Wind / static bed ----
    this.noiseSrc = ctx.createBufferSource();
    this.noiseSrc.buffer = this.makeNoiseBuffer(4);
    this.noiseSrc.loop = true;
    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = 0.0;
    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = "bandpass";
    this.noiseFilter.frequency.value = 600;
    this.noiseFilter.Q.value = 0.7;
    this.noiseSrc.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.master!);
    this.noiseSrc.start(now);

    // LFO sweeping the wind filter
    this.noiseLfo = ctx.createOscillator();
    this.noiseLfo.type = "sine";
    this.noiseLfo.frequency.value = 0.12;
    this.noiseLfoGain = ctx.createGain();
    this.noiseLfoGain.gain.value = 400;
    this.noiseLfo.connect(this.noiseLfoGain);
    this.noiseLfoGain.connect(this.noiseFilter.frequency);
    this.noiseLfo.start(now);

    // Fade in drone
    this.droneGain.gain.linearRampToValueAtTime(0.16, now + 4);
  }

  /** Drive the atmosphere. tension 0..1, emf 0..5 */
  setTension(tension: number, emf: number) {
    this.tension = Math.max(0, Math.min(1, tension));
    this.emfLevel = Math.max(0, Math.min(5, emf));
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const t = this.tension;

    if (this.droneFilter) {
      this.droneFilter.frequency.setTargetAtTime(260 + t * 900, now, 0.5);
    }
    if (this.droneGain) {
      this.droneGain.gain.setTargetAtTime(0.14 + t * 0.1, now, 0.6);
    }
    if (this.fearGain) {
      this.fearGain.gain.setTargetAtTime(t > 0.35 ? (t - 0.35) * 0.05 : 0, now, 0.4);
    }
    if (this.fearOsc) {
      this.fearOsc.frequency.setTargetAtTime(1180 + t * 700, now, 0.6);
    }
    if (this.noiseGain) {
      this.noiseGain.gain.setTargetAtTime(0.02 + t * 0.12, now, 0.4);
    }
  }

  /** When entering menu / calm areas */
  setCalm() {
    this.setTension(0.08, 0);
  }

  private startScheduler() {
    this.schedulerId = window.setInterval(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // EMF beep (authentic K2-like chirp; faster + higher with level)
      if (this.emfLevel >= 1.2 && now > this.nextBeep) {
        this.playEmfBeep(this.emfLevel);
        const period = 760 - this.emfLevel * 120;
        this.nextBeep = now + Math.max(70, period) / 1000;
      }

      // Heartbeat when tension high / sanity low
      if (this.tension > 0.5 && now > this.nextHeart) {
        this.playHeartbeat(this.tension);
        const period = 1.25 - this.tension * 0.6;
        this.nextHeart = now + period;
      }

      // Random distant whispers at high tension
      if (this.tension > 0.55 && now > this.nextWhisper) {
        this.playWhisper(0.5 + Math.random() * 0.4);
        this.nextWhisper = now + 3 + Math.random() * 6;
      }
    }, 60);
  }

  // ---------- One-shot SFX ----------
  private env(node: GainNode, peak: number, attack: number, release: number) {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    node.gain.setValueAtTime(0.0001, t);
    node.gain.exponentialRampToValueAtTime(peak, t + attack);
    node.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  }

  private playEmfBeep(level: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "square";
    o.frequency.value = 360 + level * 150;
    o.connect(g);
    g.connect(this.master!);
    const t = ctx.currentTime;
    this.env(g, 0.04 + level * 0.018, 0.004, 0.05);
    o.start(t);
    o.stop(t + 0.08);
  }

  private playHeartbeat(tension: number) {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const mkThump = (start: number, vol: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(90, start);
      o.frequency.exponentialRampToValueAtTime(38, start + 0.12);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol * (0.6 + tension * 0.4), start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      o.connect(g);
      g.connect(this.master!);
      o.start(start);
      o.stop(start + 0.26);
    };
    mkThump(t, 0.5);
    mkThump(t + 0.18, 0.32);
  }

  /** Spectral whisper: filtered noise with formant-ish sweep. */
  playWhisper(vol = 0.6) {
    const ctx = this.ctx!;
    if (!this.master) return;
    const t = ctx.currentTime;
    const dur = 1.4 + Math.random() * 1.2;

    const src = ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer(dur);
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 5;
    bp.frequency.setValueAtTime(700 + Math.random() * 600, t);
    bp.frequency.linearRampToValueAtTime(1100 + Math.random() * 500, t + dur);

    const bp2 = ctx.createBiquadFilter();
    bp2.type = "bandpass";
    bp2.frequency.value = 2400;
    bp2.Q.value = 8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    // wobbling amplitude like syllables
    for (let i = 0; i < dur * 4; i++) {
      const tt = t + i * 0.25;
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.exponentialRampToValueAtTime(vol * (0.04 + Math.random() * 0.05), tt + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.2);
    }

    // detune-ish pitch via a tremolo LFO
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4 + Math.random() * 5;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 200;
    lfo.connect(lfoG);
    lfoG.connect(bp.frequency);

    src.connect(bp);
    bp.connect(bp2);
    bp2.connect(g);
    g.connect(this.master);
    g.connect(this.reverb!);

    src.start(t);
    lfo.start(t);
    src.stop(t + dur + 0.1);
    lfo.stop(t + dur + 0.1);
  }

  /** Dramatic paranormal spike: sub drop + metallic ping + noise burst. */
  playSpike() {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    if (!this.master) return;

    // Sub drop
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(140, t);
    sub.frequency.exponentialRampToValueAtTime(28, t + 0.6);
    subG.gain.setValueAtTime(0.0001, t);
    subG.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
    subG.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    sub.connect(subG);
    subG.connect(this.master);

    // Metallic ping (cluster)
    [880, 1320, 1740].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12 / (i + 1), t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 + i * 0.1);
      o.connect(g);
      g.connect(this.reverb!);
      o.start(t);
      o.stop(t + 0.8);
    });

    // Noise burst
    const n = ctx.createBufferSource();
    n.buffer = this.makeNoiseBuffer(0.5);
    const nf = ctx.createBiquadFilter();
    nf.type = "highpass";
    nf.frequency.value = 2000;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    n.connect(nf);
    nf.connect(ng);
    ng.connect(this.master);
    sub.start(t);
    n.start(t);
    sub.stop(t + 1);
    n.stop(t + 0.5);
  }

  playUiClick() {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(620, t);
    o.frequency.exponentialRampToValueAtTime(300, t + 0.05);
    this.env(g, 0.05, 0.002, 0.05);
    o.connect(g);
    g.connect(this.master!);
    o.start(t);
    o.stop(t + 0.08);
  }

  playFootstep() {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const n = ctx.createBufferSource();
    n.buffer = this.makeNoiseBuffer(0.2);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 220;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    n.connect(f);
    f.connect(g);
    g.connect(this.reverb!);
    n.start(t);
    n.stop(t + 0.22);
    // creak
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(120 + Math.random() * 80, t);
    o.frequency.linearRampToValueAtTime(90, t + 0.25);
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.04, t + 0.05);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(og);
    og.connect(this.master!);
    o.start(t);
    o.stop(t + 0.32);
  }

  playWin() {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime;
    const notes = [196, 261.63, 329.63, 392]; // G C E G major
    notes.forEach((f, i) => {
      const t = t0 + i * 0.18;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g);
      g.connect(this.reverb!);
      o.start(t);
      o.stop(t + 1.5);
    });
    this.setCalm();
  }

  playLose() {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime;
    // Descending dissonant cluster
    [220, 233, 207].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, t0);
      o.frequency.exponentialRampToValueAtTime(f * 0.4, t0 + 2.2);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
      o.connect(g);
      g.connect(this.master!);
      g.connect(this.reverb!);
      o.start(t0);
      o.stop(t0 + 2.8);
      void i;
    });
    // Boom
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(120, t0 + 0.3);
    sub.frequency.exponentialRampToValueAtTime(30, t0 + 2);
    subG.gain.setValueAtTime(0.0001, t0 + 0.3);
    subG.gain.exponentialRampToValueAtTime(0.4, t0 + 0.36);
    subG.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    sub.connect(subG);
    subG.connect(this.master!);
    sub.start(t0 + 0.3);
    sub.stop(t0 + 2.5);
    this.setCalm();
  }

  setMuted(m: boolean) {
    this._muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.1);
    }
  }

  toggleMute() {
    this.setMuted(!this._muted);
    return this._muted;
  }

  dispose() {
    if (this.schedulerId) clearInterval(this.schedulerId);
    this.ctx?.close();
    this.started = false;
  }
}

export const audio = new AudioEngine();
