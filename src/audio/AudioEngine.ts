// Procedural audio engine for the instruments and one-shot SFX.
// Four local MP3 loops carry the ambience, the tension and the menu theme.
// Everything is loaded from ./assets/audio: no CDN, no remote request.

type Scene = "menu" | "hunt" | "identify" | "end";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverb: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;

  private started = false;
  private _muted = false;
  private _volume = 0.7;
  private scene: Scene = "menu";

  private loops = new Map<string, HTMLAudioElement>();
  private fades = new Map<string, number>();

  // Ambient procedural layers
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

  private tension = 0;
  private emfLevel = 0;
  private spiritOn = false;
  private schedulerId: number | null = null;
  private nextBeep = 0;
  private nextHeart = 0;
  private nextWhisper = 0;

  get muted() {
    return this._muted;
  }

  get volume() {
    return this._volume;
  }

  /** Must be called from a user gesture. */
  init() {
    if (this.started) {
      void this.ctx?.resume();
      this.applyScene();
      return;
    }
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    const ctx = this.ctx;

    this.master = ctx.createGain();
    this.master.gain.value = this._muted ? 0 : 0.9 * this._volume;
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -18;
    this.compressor.ratio.value = 6;

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.makeImpulse(3.2, 2.6);
    this.reverbGain = ctx.createGain();
    this.reverbGain.gain.value = 0.32;

    this.master.connect(this.compressor);
    this.compressor.connect(ctx.destination);
    this.reverb.connect(this.reverbGain);
    this.reverbGain.connect(this.master);

    this.buildAmbient();
    this.buildLoops();
    this.started = true;
    this.startScheduler();
    this.applyScene();
  }

  private makeImpulse(duration: number, decay: number) {
    const ctx = this.ctx;
    if (!ctx) return null;
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c += 1) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i += 1) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  private makeNoiseBuffer(seconds: number) {
    const ctx = this.ctx;
    if (!ctx) return null;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) ch[i] = Math.random() * 2 - 1;
    return buf;
  }

  private buildLoops() {
    const files: Array<[string, string]> = [
      ["menu", "./assets/audio/menu-theme.mp3"],
      ["ambiance", "./assets/audio/ambiance-manoir.mp3"],
      ["drone", "./assets/audio/tension-drone.mp3"],
      ["spirit", "./assets/audio/spirit-box-static.mp3"],
    ];
    for (const [name, src] of files) {
      const el = new Audio(src);
      el.loop = true;
      el.preload = "auto";
      el.volume = 0;
      el.addEventListener("error", () => {
        // Un fichier absent ne doit pas interrompre la partie.
      });
      this.loops.set(name, el);
    }
  }

  private playLoop(name: string) {
    const el = this.loops.get(name);
    if (!el || !el.paused) return;
    void el.play().catch(() => {
      // L'autoplay peut etre refuse tant que le geste utilisateur n'a pas eu lieu.
    });
  }

  private setLoopVolume(name: string, target: number, ms = 650) {
    const el = this.loops.get(name);
    if (!el) return;
    const previous = this.fades.get(name);
    if (previous) window.clearInterval(previous);
    const start = el.volume;
    const clamped = Math.max(0, Math.min(1, target));
    if (Math.abs(start - clamped) < 0.002) {
      el.volume = clamped;
      return;
    }
    const t0 = performance.now();
    const id = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      el.volume = Math.max(0, Math.min(1, start + (clamped - start) * k));
      if (k >= 1) {
        window.clearInterval(id);
        this.fades.delete(name);
      }
    }, 50);
    this.fades.set(name, id);
  }

  private desiredVolumes(): Record<string, number> {
    const audible = this._muted ? 0 : this._volume;
    switch (this.scene) {
      case "menu":
        return { menu: 0.48 * audible, ambiance: 0.1 * audible, drone: 0, spirit: 0 };
      case "hunt":
        return {
          menu: 0,
          ambiance: 0.42 * audible,
          drone: (0.12 + this.tension * 0.3) * audible,
          spirit: this.spiritOn ? 0.55 * audible : 0,
        };
      case "identify":
        return { menu: 0, ambiance: 0.16 * audible, drone: 0.3 * audible, spirit: 0 };
      case "end":
        return { menu: 0, ambiance: 0.08 * audible, drone: 0, spirit: 0 };
    }
  }

  private applyScene() {
    const desired = this.desiredVolumes();
    for (const [name, volume] of Object.entries(desired)) {
      this.setLoopVolume(name, volume);
      if (volume > 0.002) this.playLoop(name);
    }
  }

  setScene(scene: Scene) {
    this.scene = scene;
    this.applyScene();
  }

  setVolume(value: number) {
    this._volume = Math.max(0, Math.min(1, value));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        this._muted ? 0 : 0.9 * this._volume,
        this.ctx.currentTime,
        0.08,
      );
    }
    this.applyScene();
  }

  setMuted(muted: boolean) {
    this._muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        muted ? 0 : 0.9 * this._volume,
        this.ctx.currentTime,
        0.08,
      );
    }
    this.applyScene();
  }

  toggleMute() {
    this.setMuted(!this._muted);
    return this._muted;
  }

  setSpiritBox(active: boolean) {
    this.spiritOn = active;
    if (this.scene === "hunt") {
      this.setLoopVolume("spirit", active ? 0.55 * (this._muted ? 0 : this._volume) : 0, 260);
      if (active) this.playLoop("spirit");
    }
  }

  private buildAmbient() {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return;
    const now = ctx.currentTime;

    this.subOsc = ctx.createOscillator();
    this.subOsc.type = "sine";
    this.subOsc.frequency.value = 27.5;
    this.subGain = ctx.createGain();
    this.subGain.gain.value = 0.12;
    this.subOsc.connect(this.subGain);
    this.subGain.connect(this.master);
    this.subOsc.start(now);

    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0;
    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = "lowpass";
    this.droneFilter.frequency.value = 320;
    this.droneFilter.Q.value = 6;

    [55, 58.27, 82.41, 110].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      osc.type = index % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.value = frequency;
      osc.detune.value = (Math.random() - 0.5) * 14;
      osc.connect(this.droneGain!);
      osc.start(now);
      this.droneOscs.push(osc);
    });
    this.droneGain.connect(this.droneFilter);
    this.droneFilter.connect(this.master);
    this.droneFilter.connect(this.reverb);

    this.droneLfo = ctx.createOscillator();
    this.droneLfo.type = "sine";
    this.droneLfo.frequency.value = 0.07;
    this.droneLfoGain = ctx.createGain();
    this.droneLfoGain.gain.value = 180;
    this.droneLfo.connect(this.droneLfoGain);
    this.droneLfoGain.connect(this.droneFilter.frequency);
    this.droneLfo.start(now);

    this.fearOsc = ctx.createOscillator();
    this.fearOsc.type = "sine";
    this.fearOsc.frequency.value = 1320;
    this.fearGain = ctx.createGain();
    this.fearGain.gain.value = 0;
    this.fearOsc.connect(this.fearGain);
    this.fearGain.connect(this.master);
    this.fearGain.connect(this.reverb);
    this.fearOsc.start(now);

    this.noiseSrc = ctx.createBufferSource();
    this.noiseSrc.buffer = this.makeNoiseBuffer(4);
    this.noiseSrc.loop = true;
    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = 0;
    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = "bandpass";
    this.noiseFilter.frequency.value = 600;
    this.noiseFilter.Q.value = 0.7;
    this.noiseSrc.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.master);
    this.noiseSrc.start(now);

    this.noiseLfo = ctx.createOscillator();
    this.noiseLfo.type = "sine";
    this.noiseLfo.frequency.value = 0.12;
    this.noiseLfoGain = ctx.createGain();
    this.noiseLfoGain.gain.value = 400;
    this.noiseLfo.connect(this.noiseLfoGain);
    this.noiseLfoGain.connect(this.noiseFilter.frequency);
    this.noiseLfo.start(now);

    this.droneGain.gain.linearRampToValueAtTime(0.14, now + 4);
  }

  /** Drive the atmosphere. tension 0..1, emf 0..5. */
  setTension(tension: number, emf: number) {
    this.tension = Math.max(0, Math.min(1, tension));
    this.emfLevel = Math.max(0, Math.min(5, emf));
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (this.droneFilter) {
      this.droneFilter.frequency.setTargetAtTime(260 + this.tension * 900, now, 0.5);
    }
    if (this.droneGain) {
      this.droneGain.gain.setTargetAtTime(0.12 + this.tension * 0.1, now, 0.6);
    }
    if (this.fearGain) {
      this.fearGain.gain.setTargetAtTime(this.tension > 0.35 ? (this.tension - 0.35) * 0.05 : 0, now, 0.4);
    }
    if (this.fearOsc) {
      this.fearOsc.frequency.setTargetAtTime(1180 + this.tension * 700, now, 0.6);
    }
    if (this.noiseGain) {
      this.noiseGain.gain.setTargetAtTime(0.015 + this.tension * 0.1, now, 0.4);
    }
    if (this.scene === "hunt") {
      this.setLoopVolume(
        "drone",
        (0.12 + this.tension * 0.3) * (this._muted ? 0 : this._volume),
        900,
      );
    }
  }

  setCalm() {
    this.setTension(0.08, 0);
  }

  private startScheduler() {
    this.schedulerId = window.setInterval(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      if (this.emfLevel >= 1.2 && now > this.nextBeep) {
        this.playEmfBeep(this.emfLevel);
        const period = 760 - this.emfLevel * 120;
        this.nextBeep = now + Math.max(70, period) / 1000;
      }

      if (this.tension > 0.5 && now > this.nextHeart) {
        this.playHeartbeat(this.tension);
        const period = 1.25 - this.tension * 0.6;
        this.nextHeart = now + period;
      }

      if (this.tension > 0.55 && now > this.nextWhisper) {
        this.playWhisper(0.5 + Math.random() * 0.4);
        this.nextWhisper = now + 3 + Math.random() * 6;
      }
    }, 60);
  }

  private env(node: GainNode, peak: number, attack: number, release: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    node.gain.setValueAtTime(0.0001, t);
    node.gain.exponentialRampToValueAtTime(peak, t + attack);
    node.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  }

  private playEmfBeep(level: number) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = 360 + level * 150;
    osc.connect(gain);
    gain.connect(this.master);
    const t = ctx.currentTime;
    this.env(gain, 0.04 + level * 0.018, 0.004, 0.05);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  private playHeartbeat(tension: number) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const thump = (start: number, volume: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(90, start);
      osc.frequency.exponentialRampToValueAtTime(38, start + 0.12);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume * (0.6 + tension * 0.4), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(gain);
      gain.connect(this.master!);
      osc.start(start);
      osc.stop(start + 0.26);
    };
    thump(t, 0.5);
    thump(t + 0.18, 0.32);
  }

  playWhisper(volume = 0.6) {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return;
    const t = ctx.currentTime;
    const duration = 1.4 + Math.random() * 1.2;

    const src = ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer(duration);
    src.loop = true;

    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 5;
    band.frequency.setValueAtTime(700 + Math.random() * 600, t);
    band.frequency.linearRampToValueAtTime(1100 + Math.random() * 500, t + duration);

    const band2 = ctx.createBiquadFilter();
    band2.type = "bandpass";
    band2.frequency.value = 2400;
    band2.Q.value = 8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    for (let i = 0; i < duration * 4; i += 1) {
      const step = t + i * 0.25;
      gain.gain.setValueAtTime(0.0001, step);
      gain.gain.exponentialRampToValueAtTime(volume * (0.04 + Math.random() * 0.05), step + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, step + 0.2);
    }

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4 + Math.random() * 5;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 200;
    lfo.connect(lfoGain);
    lfoGain.connect(band.frequency);

    src.connect(band);
    band.connect(band2);
    band2.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);

    src.start(t);
    lfo.start(t);
    src.stop(t + duration + 0.1);
    lfo.stop(t + duration + 0.1);
  }

  /** Dramatic paranormal spike: sub drop + metallic ping + noise burst. */
  playSpike() {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return;
    const t = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(140, t);
    sub.frequency.exponentialRampToValueAtTime(28, t + 0.6);
    subGain.gain.setValueAtTime(0.0001, t);
    subGain.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    sub.connect(subGain);
    subGain.connect(this.master);

    [880, 1320, 1740].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12 / (index + 1), t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 + index * 0.1);
      osc.connect(gain);
      gain.connect(this.reverb!);
      osc.start(t);
      osc.stop(t + 0.8);
    });

    const noise = ctx.createBufferSource();
    noise.buffer = this.makeNoiseBuffer(0.5);
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 2000;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    noise.connect(highpass);
    highpass.connect(noiseGain);
    noiseGain.connect(this.master);
    sub.start(t);
    noise.start(t);
    sub.stop(t + 1);
    noise.stop(t + 0.5);
  }

  playUiClick() {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(300, t + 0.05);
    this.env(gain, 0.045, 0.002, 0.05);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  playScan() {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(1180, t + 0.22);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  playFootstep() {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return;
    const t = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.makeNoiseBuffer(0.2);
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 220;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    noise.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(this.reverb);
    noise.start(t);
    noise.stop(t + 0.22);

    const creak = ctx.createOscillator();
    const creakGain = ctx.createGain();
    creak.type = "sawtooth";
    creak.frequency.setValueAtTime(120 + Math.random() * 80, t);
    creak.frequency.linearRampToValueAtTime(90, t + 0.25);
    creakGain.gain.setValueAtTime(0.0001, t);
    creakGain.gain.exponentialRampToValueAtTime(0.035, t + 0.05);
    creakGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    creak.connect(creakGain);
    creakGain.connect(this.master);
    creak.start(t);
    creak.stop(t + 0.32);
  }

  playGhostMove() {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(70, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 1.1);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    osc.start(t);
    osc.stop(t + 1.5);
    this.playWhisper(0.7);
  }

  playWin() {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return;
    const t0 = ctx.currentTime;
    [196, 261.63, 329.63, 392].forEach((frequency, index) => {
      const t = t0 + index * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.15, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      osc.connect(gain);
      gain.connect(this.reverb!);
      osc.start(t);
      osc.stop(t + 1.5);
    });
    this.setCalm();
  }

  playWrong() {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return;
    const t0 = ctx.currentTime;
    [180, 191].forEach((frequency) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(frequency, t0);
      osc.frequency.exponentialRampToValueAtTime(frequency * 0.55, t0 + 0.9);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1);
      osc.connect(gain);
      gain.connect(this.master!);
      gain.connect(this.reverb!);
      osc.start(t0);
      osc.stop(t0 + 1.1);
    });
  }

  playLose() {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return;
    const t0 = ctx.currentTime;
    [220, 233, 207].forEach((frequency) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(frequency, t0);
      osc.frequency.exponentialRampToValueAtTime(frequency * 0.4, t0 + 2.2);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.13, t0 + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
      osc.connect(gain);
      gain.connect(this.master!);
      gain.connect(this.reverb!);
      osc.start(t0);
      osc.stop(t0 + 2.8);
    });
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(120, t0 + 0.3);
    sub.frequency.exponentialRampToValueAtTime(30, t0 + 2);
    subGain.gain.setValueAtTime(0.0001, t0 + 0.3);
    subGain.gain.exponentialRampToValueAtTime(0.38, t0 + 0.36);
    subGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(t0 + 0.3);
    sub.stop(t0 + 2.5);
    this.setCalm();
  }

  dispose() {
    if (this.schedulerId) window.clearInterval(this.schedulerId);
    for (const audio of this.loops.values()) {
      audio.pause();
      audio.src = "";
    }
    this.loops.clear();
    void this.ctx?.close();
    this.ctx = null;
    this.started = false;
  }
}

export const audio = new AudioEngine();
