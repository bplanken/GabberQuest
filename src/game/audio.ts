import type { SoundCue } from './types';

class GabberAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private beatTimer: number | null = null;
  private bpm = 172;
  private beatStep = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopRaveLoop();
    }
  }

  public startRaveLoop(bpm = 172): void {
    this.bpm = bpm;
    if (this.muted) return;
    if (this.beatTimer !== null) return;

    const intervalMs = Math.round((60 / this.bpm) * 1000);
    this.beatTimer = window.setInterval(() => {
      if (this.muted) return;
      this.playMutedGabberKick(this.beatStep % 4 === 0 ? 0.08 : 0.055);
      this.beatStep += 1;
    }, intervalMs);
  }

  public stopRaveLoop(): void {
    if (this.beatTimer !== null) {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
  }

  private playMutedGabberKick(gainPeak = 0.07): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);

    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playCue(cue: SoundCue): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (cue) {
      case 'click': {
        this.tone(ctx, 'square', 680, 420, 0.045, 0.05, now);
        break;
      }
      case 'walk': {
        this.tone(ctx, 'triangle', 220, 310, 0.08, 0.06, now);
        this.tone(ctx, 'triangle', 310, 390, 0.08, 0.05, now + 0.07);
        break;
      }
      case 'talk': {
        this.tone(ctx, 'square', 460, 520, 0.05, 0.04, now);
        this.tone(ctx, 'square', 520, 480, 0.05, 0.035, now + 0.055);
        break;
      }
      case 'pickup': {
        this.tone(ctx, 'triangle', 523, 659, 0.08, 0.07, now);
        this.tone(ctx, 'triangle', 659, 880, 0.11, 0.07, now + 0.07);
        break;
      }
      case 'dose': {
        this.tone(ctx, 'sawtooth', 180, 740, 0.25, 0.06, now);
        this.tone(ctx, 'triangle', 520, 980, 0.22, 0.05, now + 0.15);
        break;
      }
      case 'levelup': {
        const notes = [440, 554, 659, 880];
        notes.forEach((n, idx) => {
          this.tone(ctx, 'square', n, n, 0.09, 0.06, now + idx * 0.075);
        });
        break;
      }
      case 'error': {
        this.tone(ctx, 'sawtooth', 210, 145, 0.14, 0.06, now);
        break;
      }
      case 'overdose': {
        // Absurdly accelerating 300 BPM distorted hardcore kick burst
        let t = now;
        for (let i = 0; i < 14; i++) {
          const step = Math.max(0.055, 0.18 - i * 0.011);
          this.tone(ctx, 'sawtooth', 190 + i * 24, 48, step * 0.9, 0.12, t);
          t += step;
        }
        break;
      }
      case 'gunshot': {
        // White noise burst + heavy low thump
        const bufferSize = Math.floor(ctx.sampleRate * 0.24);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        noise.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        this.tone(ctx, 'sawtooth', 160, 35, 0.22, 0.18, now);
        break;
      }
      case 'stab': {
        this.tone(ctx, 'sawtooth', 980, 180, 0.16, 0.12, now);
        this.tone(ctx, 'square', 340, 90, 0.24, 0.11, now + 0.08);
        break;
      }
      case 'victory': {
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((n, idx) => {
          this.tone(ctx, 'triangle', n, n, 0.28, 0.08, now + idx * 0.09);
        });
        this.tone(ctx, 'sawtooth', 1046.5, 1046.5, 0.45, 0.05, now + 0.36);
        break;
      }
    }
  }

  private tone(
    ctx: AudioContext,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    duration: number,
    peakGain: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        startTime + duration
      );
    }
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}

export const audioEngine = new GabberAudioEngine();
