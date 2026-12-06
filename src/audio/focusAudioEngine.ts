import type { SoundProfileKey } from '../data/catalog';

interface ProfileSynthesisConfig {
  chords: number[][]; // Frequencies in Hz
  waveform: OscillatorType;
  filterCutoff: number;
  crackleLevel: number;
  chordBars: number;
}

const PROFILE_CONFIGS: Record<SoundProfileKey, ProfileSynthesisConfig> = {
  'deep-work': {
    // Dm9 -> Bbmaj7 -> Gm7 -> A7sus4
    chords: [
      [146.83, 220.0, 261.63, 329.63],
      [116.54, 174.61, 220.0, 293.66],
      [196.0, 233.08, 293.66, 349.23],
      [110.0, 164.81, 220.0, 293.66],
    ],
    waveform: 'triangle',
    filterCutoff: 620,
    crackleLevel: 0.018,
    chordBars: 2,
  },
  'flow-state': {
    // Fmaj7 -> Em7 -> Dm9 -> Cmaj7
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 329.63],
    ],
    waveform: 'sine',
    filterCutoff: 780,
    crackleLevel: 0.012,
    chordBars: 2,
  },
  'late-night': {
    // Cm9 -> Abmaj7 -> Fm9 -> G7sus4
    chords: [
      [130.81, 196.0, 233.08, 293.66],
      [103.83, 155.56, 196.0, 261.63],
      [174.61, 207.65, 261.63, 311.13],
      [98.0, 146.83, 196.0, 261.63],
    ],
    waveform: 'sine',
    filterCutoff: 500,
    crackleLevel: 0.025,
    chordBars: 2,
  },
  'software-dev': {
    // Em9 -> Cmaj9 -> Am9 -> B7sus4
    chords: [
      [164.81, 246.94, 293.66, 369.99],
      [130.81, 196.0, 246.94, 293.66],
      [110.0, 164.81, 246.94, 293.66],
      [123.47, 185.0, 246.94, 329.63],
    ],
    waveform: 'triangle',
    filterCutoff: 700,
    crackleLevel: 0.014,
    chordBars: 1,
  },
  'design-art': {
    // Gmaj7 -> Dmaj7 -> Em9 -> Cmaj7
    chords: [
      [196.0, 246.94, 293.66, 369.99],
      [146.83, 220.0, 277.18, 329.63],
      [164.81, 246.94, 293.66, 369.99],
      [130.81, 196.0, 246.94, 329.63],
    ],
    waveform: 'sine',
    filterCutoff: 840,
    crackleLevel: 0.01,
    chordBars: 2,
  },
  writing: {
    // Bbmaj7 -> Gm9 -> Ebmaj7 -> F6
    chords: [
      [116.54, 174.61, 220.0, 293.66],
      [196.0, 233.08, 293.66, 349.23],
      [155.56, 196.0, 233.08, 293.66],
      [174.61, 220.0, 261.63, 293.66],
    ],
    waveform: 'sine',
    filterCutoff: 460,
    crackleLevel: 0.02,
    chordBars: 2,
  },
};

class FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private crackleGain: GainNode | null = null;
  private crackleSource: AudioBufferSourceNode | null = null;
  private stepTimer: number | null = null;

  private isPlaying = false;
  private isMuted = false;
  private volume = 0.72;
  private bpm = 84;
  private profile: SoundProfileKey = 'deep-work';
  private chordIndex = 0;
  private stepCount = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = PROFILE_CONFIGS[this.profile].filterCutoff;
      this.filterNode.Q.value = 0.8;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.setupVinylCrackle();
    }
    return this.ctx;
  }

  private setupVinylCrackle() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink/brown noise + occasional delicate vinyl dust pop
      lastOut = (lastOut + 0.03 * white) / 1.03;
      const pop = Math.random() > 0.9993 ? (Math.random() * 0.45 - 0.225) : 0;
      data[i] = lastOut * 0.65 + pop;
    }

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1800;
    noiseFilter.Q.value = 0.7;

    this.crackleGain = this.ctx.createGain();
    this.crackleGain.gain.value = PROFILE_CONFIGS[this.profile].crackleLevel;

    this.crackleSource = this.ctx.createBufferSource();
    this.crackleSource.buffer = buffer;
    this.crackleSource.loop = true;

    this.crackleSource.connect(noiseFilter);
    noiseFilter.connect(this.crackleGain);
    this.crackleGain.connect(this.masterGain);
    this.crackleSource.start();
  }

  private updateMasterVolume() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.isPlaying && !this.isMuted ? this.volume * 0.36 : 0;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  private triggerChord(frequencies: number[], durationSec: number) {
    if (!this.ctx || !this.filterNode || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const config = PROFILE_CONFIGS[this.profile];

    frequencies.forEach((freq, idx) => {
      if (!this.ctx || !this.filterNode) return;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sine' : config.waveform;
      // Subtle analog tape pitch warmth
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 8, now);

      const peak = idx === 0 ? 0.16 : 0.085;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(peak, now + 0.35);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.4);

      osc.connect(noteGain);
      noteGain.connect(this.filterNode);

      osc.start(now);
      osc.stop(now + durationSec + 0.5);
    });
  }

  private triggerSoftPulse(freq: number, durationSec: number) {
    if (!this.ctx || !this.filterNode || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.filterNode);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  private scheduleLoop() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (!this.isPlaying) return;

    const beatMs = (60 / this.bpm) * 1000;
    const tick = () => {
      if (!this.isPlaying) return;
      const config = PROFILE_CONFIGS[this.profile];
      const beatsPerChord = config.chordBars * 4;
      const currentChord = config.chords[this.chordIndex % config.chords.length];

      if (this.stepCount % beatsPerChord === 0) {
        const chordDuration = (beatsPerChord * beatMs) / 1000;
        this.triggerChord(currentChord, chordDuration);
        this.chordIndex = (this.chordIndex + 1) % config.chords.length;
      } else if (this.stepCount % 2 === 1) {
        const note = currentChord[this.stepCount % currentChord.length];
        this.triggerSoftPulse(note, (beatMs / 1000) * 1.4);
      }

      this.stepCount++;
    };

    tick();
    this.stepTimer = window.setInterval(tick, beatMs);
  }

  public async play(profile?: SoundProfileKey, bpm?: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Browser may require another user gesture
      }
    }

    if (profile) this.profile = profile;
    if (bpm) this.bpm = bpm;

    const config = PROFILE_CONFIGS[this.profile];
    if (this.filterNode) {
      this.filterNode.frequency.setTargetAtTime(config.filterCutoff, ctx.currentTime, 0.2);
    }
    if (this.crackleGain) {
      this.crackleGain.gain.setTargetAtTime(config.crackleLevel, ctx.currentTime, 0.2);
    }

    this.isPlaying = true;
    this.chordIndex = 0;
    this.stepCount = 0;
    this.updateMasterVolume();
    this.scheduleLoop();
  }

  public pause() {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    this.updateMasterVolume();
  }

  public setProfileAndTempo(profile: SoundProfileKey, bpm: number) {
    this.profile = profile;
    this.bpm = bpm;
    if (this.ctx && this.filterNode && this.crackleGain) {
      const config = PROFILE_CONFIGS[profile];
      this.filterNode.frequency.setTargetAtTime(config.filterCutoff, this.ctx.currentTime, 0.25);
      this.crackleGain.gain.setTargetAtTime(config.crackleLevel, this.ctx.currentTime, 0.25);
    }
    if (this.isPlaying) {
      this.chordIndex = 0;
      this.stepCount = 0;
      this.scheduleLoop();
    }
  }

  public setVolume(volPercent: number) {
    this.volume = Math.max(0, Math.min(1, volPercent / 100));
    this.updateMasterVolume();
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    this.updateMasterVolume();
  }
}

export const focusAudio = new FocusAudioEngine();
