// Procedural romantic Web Audio engine: soft music-box melody + tactile UI SFX.
// Zero external audio assets required; respects autoplay policies cleanly.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private isPlayingMusic = false;
  private loopTimer: number | null = null;
  private stepIndex = 0;

  // Tender music-box progression in F major / D minor (frequencies in Hz)
  private readonly melody: Array<{ freq: number; bass?: number }> = [
    { freq: 523.25, bass: 174.61 }, // C5 / F3
    { freq: 659.25 }, // E5
    { freq: 698.46 }, // F5
    { freq: 880.0 }, // A5
    { freq: 783.99, bass: 146.83 }, // G5 / D3
    { freq: 698.46 }, // F5
    { freq: 659.25 }, // E5
    { freq: 587.33 }, // D5
    { freq: 523.25, bass: 116.54 }, // C5 / Bb2
    { freq: 587.33 }, // D5
    { freq: 698.46 }, // F5
    { freq: 880.0 }, // A5
    { freq: 783.99, bass: 130.81 }, // G5 / C3
    { freq: 659.25 }, // E5
    { freq: 587.33 }, // D5
    { freq: 523.25 } // C5
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.musicGain && this.ctx) {
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.22;
        this.musicGain.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public getMusicState(): boolean {
    return this.isPlayingMusic;
  }

  public toggleMusic(): boolean {
    if (this.isPlayingMusic) {
      this.stopMusic();
      return false;
    }
    this.startMusic();
    return true;
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.scheduleNextNote();
  }

  public stopMusic(): void {
    this.isPlayingMusic = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private scheduleNextNote(): void {
    if (!this.isPlayingMusic) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const note = this.melody[this.stepIndex % this.melody.length];
    this.stepIndex += 1;

    this.playMusicBoxTone(ctx, note.freq, 0.14, 1.45);
    if (note.bass) {
      this.playWarmPadTone(ctx, note.bass, 0.08, 2.2);
    }

    this.loopTimer = window.setTimeout(() => {
      this.scheduleNextNote();
    }, 520);
  }

  private playMusicBoxTone(ctx: AudioContext, freq: number, volume: number, duration: number): void {
    if (!this.musicGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(freq * 2, now);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.08, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    shimmer.start(now);
    osc.stop(now + duration + 0.05);
    shimmer.stop(now + duration + 0.05);
  }

  private playWarmPadTone(ctx: AudioContext, freq: number, volume: number, duration: number): void {
    if (!this.musicGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playBubblePop(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } catch {
      // Ignore audio errors
    }
  }

  public playBalloonPop(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Short filtered noise burst + bright pop pitch
      const bufferSize = Math.floor(ctx.sampleRate * 0.09);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(750, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);

      // Soft sparkle chime immediately after
      this.playSparkle(740);
    } catch {
      // Ignore
    }
  }

  public playSparkle(baseFreq = 880): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.045);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
        gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.045 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.3);
      });
    } catch {
      // Ignore
    }
  }

  public playBowRelease(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch {
      // Ignore
    }
  }

  public playChimeSuccess(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.07);
        gain.gain.setValueAtTime(0.0001, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.09, now + i * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.8);
      });
    } catch {
      // Ignore
    }
  }
}

export const soundEngine = new SoundEngine();
