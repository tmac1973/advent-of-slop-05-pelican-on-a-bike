export interface AudioLevels {
  bass: number;
  mids: number;
  highs: number;
  energy: number;
  beat: boolean;
}

export class ShowAudio {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private gainNode: GainNode | null = null;
  private muted = false;

  private smoothBass = 0;
  private smoothMids = 0;
  private smoothHighs = 0;
  private smoothEnergy = 0;
  private prevBass = 0;
  private lastBeatTime = 0;

  constructor(audioSrc: string) {
    this.audioEl = new Audio(audioSrc);
    this.audioEl.preload = 'auto';
    this.audioEl.crossOrigin = 'anonymous';
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.72;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = this.muted ? 0 : 0.92;

      this.sourceNode = this.ctx.createMediaElementSource(this.audioEl);
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.gainNode);
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(mute ? 0 : 0.92, this.ctx.currentTime, 0.03);
    }
    this.audioEl.muted = mute;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public get element(): HTMLAudioElement {
    return this.audioEl;
  }

  public get currentTime(): number {
    return this.audioEl.currentTime || 0;
  }

  public get duration(): number {
    return Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0 ? this.audioEl.duration : 100;
  }

  public async playSong(): Promise<void> {
    this.unlock();
    this.audioEl.currentTime = 0;
    try {
      await this.audioEl.play();
    } catch {
      // Browser autoplay fallback handled by user click
    }
  }

  public stopSong(): void {
    this.audioEl.pause();
    this.audioEl.currentTime = 0;
  }

  public togglePause(): boolean {
    if (this.audioEl.paused) {
      void this.audioEl.play();
      return false;
    }
    this.audioEl.pause();
    return true;
  }

  public sample(): AudioLevels {
    if (!this.analyser || !this.freqData || this.audioEl.paused) {
      this.smoothBass *= 0.85;
      this.smoothMids *= 0.85;
      this.smoothHighs *= 0.85;
      this.smoothEnergy *= 0.85;
      return {
        bass: this.smoothBass,
        mids: this.smoothMids,
        highs: this.smoothHighs,
        energy: this.smoothEnergy,
        beat: false,
      };
    }

    this.analyser.getByteFrequencyData(this.freqData);
    const len = this.freqData.length;

    const avg = (start: number, end: number): number => {
      let sum = 0;
      const hi = Math.min(len, end);
      for (let i = start; i < hi; i++) sum += this.freqData![i] ?? 0;
      return hi > start ? sum / ((hi - start) * 255) : 0;
    };

    // Sample rate ~48kHz, 512 FFT -> ~93.75 Hz per bin
    const rawBass = avg(1, 5);
    const rawMids = avg(5, 24);
    const rawHighs = avg(24, 90);
    const rawEnergy = rawBass * 0.4 + rawMids * 0.4 + rawHighs * 0.2;

    this.smoothBass = this.smoothBass * 0.55 + rawBass * 0.45;
    this.smoothMids = this.smoothMids * 0.5 + rawMids * 0.5;
    this.smoothHighs = this.smoothHighs * 0.5 + rawHighs * 0.5;
    this.smoothEnergy = this.smoothEnergy * 0.6 + rawEnergy * 0.4;

    const now = performance.now();
    const beat = rawBass - this.prevBass > 0.11 && rawBass > 0.42 && now - this.lastBeatTime > 210;
    if (beat) this.lastBeatTime = now;
    this.prevBass = rawBass;

    return {
      bass: Math.min(1, this.smoothBass * 1.25),
      mids: Math.min(1, this.smoothMids * 1.35),
      highs: Math.min(1, this.smoothHighs * 1.55),
      energy: Math.min(1, this.smoothEnergy * 1.3),
      beat,
    };
  }

  /* ---- Procedural Stage SFX ---- */

  private sfxGain(): GainNode | null {
    if (!this.ctx || this.muted) return null;
    const g = this.ctx.createGain();
    g.connect(this.ctx.destination);
    return g;
  }

  public playBikeBell(): void {
    const out = this.sfxGain();
    if (!out || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.11].forEach((offset) => {
      const t = now + offset;
      const osc1 = this.ctx!.createOscillator();
      const osc2 = this.ctx!.createOscillator();
      const env = this.ctx!.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(1960, t);
      osc2.frequency.setValueAtTime(3925, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.exponentialRampToValueAtTime(0.2, t + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
      osc1.connect(env);
      osc2.connect(env);
      env.connect(out);
      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + 0.34);
      osc2.stop(t + 0.34);
    });
  }

  public playPedalSqueak(): void {
    const out = this.sfxGain();
    if (!out || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(590, t + 0.14);
    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(0.05, t + 0.04);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(env);
    env.connect(out);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  public playBikeCrash(): void {
    const out = this.sfxGain();
    if (!out || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Noise burst crash
    const bufLen = Math.floor(this.ctx.sampleRate * 0.55);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.Q.value = 0.8;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.35, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    noise.connect(bp);
    bp.connect(env);
    env.connect(out);
    noise.start(now);

    // Metallic rim clangs
    [0.02, 0.12, 0.24, 0.37].forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420 + idx * 145, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.16);
      g.gain.setValueAtTime(0.14 / (idx + 1), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.19);
    });

    // Angry pelican squawk
    const sq = this.ctx.createOscillator();
    const sqEnv = this.ctx.createGain();
    sq.type = 'sawtooth';
    sq.frequency.setValueAtTime(340, now + 0.15);
    sq.frequency.linearRampToValueAtTime(520, now + 0.25);
    sq.frequency.exponentialRampToValueAtTime(190, now + 0.45);
    sqEnv.gain.setValueAtTime(0.001, now + 0.15);
    sqEnv.gain.linearRampToValueAtTime(0.12, now + 0.19);
    sqEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    sq.connect(sqEnv);
    sqEnv.connect(out);
    sq.start(now + 0.15);
    sq.stop(now + 0.48);
  }

  public playFootstep(): void {
    const out = this.sfxGain();
    if (!out || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200 + Math.random() * 55, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.055);
    env.gain.setValueAtTime(0.13, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(env);
    env.connect(out);
    osc.start(t);
    osc.stop(t + 0.065);
  }

  public playCurtainWhoosh(): void {
    const out = this.sfxGain();
    if (!out || !this.ctx) return;
    const now = this.ctx.currentTime;
    const dur = 0.7;
    const bufLen = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const p = i / bufLen;
      ch[i] = (Math.random() * 2 - 1) * Math.sin(p * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(350, now);
    lp.frequency.exponentialRampToValueAtTime(1200, now + dur * 0.5);
    lp.frequency.exponentialRampToValueAtTime(280, now + dur);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.24, now);
    src.connect(lp);
    lp.connect(env);
    env.connect(out);
    src.start(now);
  }

  public playMicDropAndFly(): void {
    const out = this.sfxGain();
    if (!out || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Mic thud
    const thud = this.ctx.createOscillator();
    const thudEnv = this.ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    thudEnv.gain.setValueAtTime(0.32, now);
    thudEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    thud.connect(thudEnv);
    thudEnv.connect(out);
    thud.start(now);
    thud.stop(now + 0.2);

    // Quick mic feedback squeal
    const fb = this.ctx.createOscillator();
    const fbEnv = this.ctx.createGain();
    fb.type = 'sine';
    fb.frequency.setValueAtTime(2480, now + 0.04);
    fb.frequency.exponentialRampToValueAtTime(2220, now + 0.35);
    fbEnv.gain.setValueAtTime(0.001, now + 0.04);
    fbEnv.gain.linearRampToValueAtTime(0.08, now + 0.08);
    fbEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    fb.connect(fbEnv);
    fbEnv.connect(out);
    fb.start(now + 0.04);
    fb.stop(now + 0.38);

    // Wing-flap whooshes + festive sparkle chimes
    [0.55, 0.95, 1.35, 1.75].forEach((offset, idx) => {
      const t = now + offset;
      const dur = 0.22;
      const bufLen = Math.floor(this.ctx!.sampleRate * dur);
      const buf = this.ctx!.createBuffer(1, bufLen, this.ctx!.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.sin((i / bufLen) * Math.PI);
      }
      const src = this.ctx!.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx!.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(650 - idx * 60, t);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.18 * (1 - idx * 0.16), t);
      src.connect(filt);
      filt.connect(g);
      g.connect(out);
      src.start(t);
    });

    // Cheerful holiday sleigh-chime arpeggio as pelican flies free
    [1046.5, 1318.5, 1568.0, 2093.0, 2637.0].forEach((freq, i) => {
      const t = now + 0.7 + i * 0.14;
      const osc = this.ctx!.createOscillator();
      const env = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.09, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0008, t + 0.75);
      osc.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }
}
