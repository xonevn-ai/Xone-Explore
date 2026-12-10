import type {
  AudioBridgeState,
  B2bIndustrySlug,
  ShowcaseAudioBridge,
  StemId,
  StemStateMap,
  TimeOfDaySlot,
} from '../core/types';
import { B2B_SPACE_MAP, TIME_OF_DAY_SLOTS } from '../core/xoneCatalog';

const STEM_IDS: StemId[] = ['vocals', 'drums', 'bass', 'other'];

function createDefaultStems(): StemStateMap {
  return {
    vocals: { muted: false, solo: false },
    drums: { muted: false, solo: false },
    bass: { muted: false, solo: false },
    other: { muted: false, solo: false },
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class DemoSandboxAdapter implements ShowcaseAudioBridge {
  private ctx: AudioContext | null = null;
  private stemGains: Record<StemId, GainNode | null> = {
    vocals: null,
    drums: null,
    bass: null,
    other: null,
  };
  private mixBus: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private masterLowShelf: BiquadFilterNode | null = null;
  private masterPresence: BiquadFilterNode | null = null;
  private masterAir: BiquadFilterNode | null = null;
  private masterCompressor: DynamicsCompressorNode | null = null;
  private masterMakeup: GainNode | null = null;
  private crowdGain: GainNode | null = null;
  private crowdSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainAmbienceEnabled = false;
  private analyser: AnalyserNode | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private listeners = new Set<(state: AudioBridgeState) => void>();
  private disposed = false;

  private state: AudioBridgeState = {
    isPlaying: false,
    isMastered: false,
    crowdNoiseLevel: 0.18,
    stems: createDefaultStems(),
    industrySlug: 'cafe',
    timeOfDay: '16:00',
    currentBpm: 94,
    estimatedLufs: -18.2,
  };

  constructor() {
    this.recomputeBpmAndLufs();
  }

  private recomputeBpmAndLufs(): void {
    const seg = B2B_SPACE_MAP[this.state.industrySlug] ?? B2B_SPACE_MAP.cafe;
    const slotInfo =
      TIME_OF_DAY_SLOTS.find((s) => s.slot === this.state.timeOfDay) ?? TIME_OF_DAY_SLOTS[2];
    const targetBpm = clamp(seg.defaultBpm + slotInfo.bpmOffset, seg.minBpm, seg.maxBpm);
    this.state.currentBpm = Math.round(targetBpm);

    const anySolo = STEM_IDS.some((id) => this.state.stems[id].solo);
    const activeCount = STEM_IDS.filter((id) =>
      anySolo ? this.state.stems[id].solo : !this.state.stems[id].muted,
    ).length;

    const baseLufs = this.state.isMastered ? -14.0 : -18.2;
    const stemPenalty = activeCount === 0 ? -24 : (4 - activeCount) * -1.4;
    this.state.estimatedLufs = Number((baseLufs + stemPenalty).toFixed(1));
  }

  private emit(): void {
    const snapshot = this.getState();
    this.listeners.forEach((listener) => listener(snapshot));
  }

  private ensureAudioGraph(): boolean {
    if (this.disposed) return false;
    if (this.ctx) return true;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.mixBus = ctx.createGain();
      this.mixBus.gain.value = 0.85;

      // 4 independent stem channels
      for (const id of STEM_IDS) {
        const gain = ctx.createGain();
        gain.gain.value = 1;
        gain.connect(this.mixBus);
        this.stemGains[id] = gain;
      }

      // Parallel Dry (unmastered) vs Mastered BS.1770-5 chain
      this.dryGain = ctx.createGain();
      this.masterGain = ctx.createGain();

      this.masterLowShelf = ctx.createBiquadFilter();
      this.masterLowShelf.type = 'lowshelf';
      this.masterLowShelf.frequency.value = 115;
      this.masterLowShelf.gain.value = 3.2;

      this.masterPresence = ctx.createBiquadFilter();
      this.masterPresence.type = 'peaking';
      this.masterPresence.frequency.value = 2800;
      this.masterPresence.Q.value = 0.9;
      this.masterPresence.gain.value = 2.4;

      this.masterAir = ctx.createBiquadFilter();
      this.masterAir.type = 'highshelf';
      this.masterAir.frequency.value = 7800;
      this.masterAir.gain.value = 2.8;

      this.masterCompressor = ctx.createDynamicsCompressor();
      this.masterCompressor.threshold.value = -16;
      this.masterCompressor.knee.value = 14;
      this.masterCompressor.ratio.value = 4.2;
      this.masterCompressor.attack.value = 0.008;
      this.masterCompressor.release.value = 0.16;

      this.masterMakeup = ctx.createGain();
      this.masterMakeup.gain.value = 1.48;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqBuffer = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      // Dry path
      this.mixBus.connect(this.dryGain);
      this.dryGain.connect(this.analyser);

      // Master path
      this.mixBus.connect(this.masterLowShelf);
      this.masterLowShelf.connect(this.masterPresence);
      this.masterPresence.connect(this.masterAir);
      this.masterAir.connect(this.masterCompressor);
      this.masterCompressor.connect(this.masterMakeup);
      this.masterMakeup.connect(this.masterGain);
      this.masterGain.connect(this.analyser);

      // Filtered pink-noise crowd ambience channel
      this.noiseBuffer = this.createPinkNoiseBuffer(ctx, 4);
      this.crowdGain = ctx.createGain();
      this.crowdGain.gain.value = 0;

      const crowdLowpass = ctx.createBiquadFilter();
      crowdLowpass.type = 'bandpass';
      crowdLowpass.frequency.value = 620;
      crowdLowpass.Q.value = 0.7;

      const crowdSoftShelf = ctx.createBiquadFilter();
      crowdSoftShelf.type = 'highshelf';
      crowdSoftShelf.frequency.value = 2200;
      crowdSoftShelf.gain.value = -10;

      const crowdSource = ctx.createBufferSource();
      crowdSource.buffer = this.noiseBuffer;
      crowdSource.loop = true;
      crowdSource.connect(crowdLowpass);
      crowdLowpass.connect(crowdSoftShelf);
      crowdSoftShelf.connect(this.crowdGain);
      this.crowdGain.connect(this.analyser);
      crowdSource.start();
      this.crowdSource = crowdSource;

      // Subtle filtered rain ambience channel (only active when weatherMode === 'light_rain' && playing)
      this.rainGain = ctx.createGain();
      this.rainGain.gain.value = 0;

      const rainHighpass = ctx.createBiquadFilter();
      rainHighpass.type = 'highpass';
      rainHighpass.frequency.value = 780;

      const rainBand = ctx.createBiquadFilter();
      rainBand.type = 'bandpass';
      rainBand.frequency.value = 2150;
      rainBand.Q.value = 0.62;

      const rainSource = ctx.createBufferSource();
      rainSource.buffer = this.noiseBuffer;
      rainSource.loop = true;
      rainSource.connect(rainHighpass);
      rainHighpass.connect(rainBand);
      rainBand.connect(this.rainGain);
      this.rainGain.connect(this.analyser);
      rainSource.start(0, 1.3);
      this.rainSource = rainSource;

      this.analyser.connect(ctx.destination);

      this.applyStemGains(true);
      this.applyMasterChain(true);
      this.applyCrowdLevel(true);
      this.applyRainLevel(true);

      return true;
    } catch {
      return false;
    }
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    return buffer;
  }

  private applyStemGains(immediate = false): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const anySolo = STEM_IDS.some((id) => this.state.stems[id].solo);

    for (const id of STEM_IDS) {
      const node = this.stemGains[id];
      if (!node) continue;
      const isActive = anySolo ? this.state.stems[id].solo : !this.state.stems[id].muted;
      const target = isActive ? 1.0 : 0.0001;
      node.gain.cancelScheduledValues(now);
      if (immediate) {
        node.gain.setValueAtTime(target, now);
      } else {
        node.gain.setTargetAtTime(target, now, 0.04);
      }
    }
  }

  private applyMasterChain(immediate = false): void {
    if (!this.ctx || !this.dryGain || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const dryTarget = this.state.isMastered ? 0.0001 : 0.72;
    const wetTarget = this.state.isMastered ? 1.0 : 0.0001;

    this.dryGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.cancelScheduledValues(now);

    if (immediate) {
      this.dryGain.gain.setValueAtTime(dryTarget, now);
      this.masterGain.gain.setValueAtTime(wetTarget, now);
    } else {
      this.dryGain.gain.setTargetAtTime(dryTarget, now, 0.05);
      this.masterGain.gain.setTargetAtTime(wetTarget, now, 0.05);
    }
  }

  private applyCrowdLevel(immediate = false): void {
    if (!this.ctx || !this.crowdGain) return;
    const now = this.ctx.currentTime;
    const target = this.state.isPlaying ? this.state.crowdNoiseLevel * 0.34 : 0;
    this.crowdGain.gain.cancelScheduledValues(now);
    if (immediate) {
      this.crowdGain.gain.setValueAtTime(target, now);
    } else {
      this.crowdGain.gain.setTargetAtTime(target, now, 0.08);
    }
  }

  private applyRainLevel(immediate = false): void {
    if (!this.ctx || !this.rainGain) return;
    const now = this.ctx.currentTime;
    const target = this.state.isPlaying && this.rainAmbienceEnabled ? 0.24 : 0;
    this.rainGain.gain.cancelScheduledValues(now);
    if (immediate) {
      this.rainGain.gain.setValueAtTime(target, now);
    } else {
      this.rainGain.gain.setTargetAtTime(target, now, 0.22);
    }
  }

  private scheduleStep(step: number, time: number): void {
    if (!this.ctx) return;
    const seg = B2B_SPACE_MAP[this.state.industrySlug] ?? B2B_SPACE_MAP.cafe;
    const scale = seg.musicalScale;
    const stepDuration = 60 / this.state.currentBpm / 4; // 16th note
    const barIndex = Math.floor(step / 16) % 4;
    const stepInBar = step % 16;

    // Chord root index pattern across 4 bars
    const chordProgression = [0, 3, 1, 4];
    const rootIdx = chordProgression[barIndex] % scale.length;
    const rootFreq = scale[rootIdx];

    // 1. OTHER STEM: Lush Rhodes / Electric piano pad chords on bar starts & syncopations
    if (stepInBar === 0 || (seg.grooveStyle === 'bossa' && stepInBar === 6) || (seg.grooveStyle === 'funk' && stepInBar === 10)) {
      const thirdFreq = scale[(rootIdx + 2) % scale.length];
      const fifthFreq = scale[(rootIdx + 4) % scale.length];
      const seventhFreq = scale[(rootIdx + 5) % scale.length] * 0.5;
      const chordDur = seg.grooveStyle === 'ambient' ? stepDuration * 15 : stepDuration * 8.5;
      this.triggerRhodesChord([rootFreq, thirdFreq, fifthFreq, seventhFreq], time, chordDur);
    }

    // 2. BASS STEM: Warm bassline
    const bassPattern =
      seg.grooveStyle === 'house' || seg.grooveStyle === 'energetic'
        ? [0, 3, 6, 8, 11, 14]
        : seg.grooveStyle === 'ambient'
          ? [0, 8]
          : [0, 6, 10, 14];
    if (bassPattern.includes(stepInBar)) {
      const octaveDrop = 0.5;
      const noteFreq = stepInBar === 14 ? scale[(rootIdx + 4) % scale.length] * octaveDrop : rootFreq * octaveDrop;
      this.triggerBassNote(noteFreq, time, stepDuration * 2.8);
    }

    // 3. DRUMS STEM: Kick, Brush Snare, Hi-Hat
    const isAmbient = seg.grooveStyle === 'ambient';
    const isHouse = seg.grooveStyle === 'house' || seg.grooveStyle === 'energetic';
    if (!isAmbient) {
      const kickSteps = isHouse ? [0, 4, 8, 12] : [0, 10];
      if (kickSteps.includes(stepInBar)) {
        this.triggerKick(time, isHouse ? 0.34 : 0.24);
      }

      const snareSteps = seg.grooveStyle === 'bossa' ? [4, 11] : [4, 12];
      if (snareSteps.includes(stepInBar)) {
        this.triggerSnare(time, isHouse ? 0.14 : 0.1);
      }

      const hatSteps = isHouse ? [0, 2, 4, 6, 8, 10, 12, 14] : [0, 2, 4, 6, 8, 10, 12, 14];
      if (hatSteps.includes(stepInBar)) {
        const accent = stepInBar % 4 === 2 ? 0.065 : 0.036;
        this.triggerHiHat(time, accent);
      }
    } else if (stepInBar === 0 || stepInBar === 8) {
      // Soft organic pulse for spa / gallery
      this.triggerKick(time, 0.08);
    }

    // 4. VOCALS / LEAD STEM: Expressive warm bell/marimba vocal-like melody
    const melodyTriggers =
      seg.grooveStyle === 'ambient' ? [0, 6, 12] : [0, 3, 6, 10, 12, 15];
    if (melodyTriggers.includes(stepInBar)) {
      const melodicOffset = (barIndex * 2 + stepInBar) % scale.length;
      const melodyFreq = scale[melodicOffset] * (stepInBar === 12 ? 2 : 1.5);
      const velocity = stepInBar === 0 || stepInBar === 6 ? 0.16 : 0.11;
      this.triggerLeadVoice(melodyFreq, time, stepDuration * 3.4, velocity);
    }
  }

  private triggerRhodesChord(freqs: number[], time: number, duration: number): void {
    const ctx = this.ctx;
    const bus = this.stemGains.other;
    if (!ctx || !bus) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, time);
    filter.frequency.exponentialRampToValueAtTime(680, time + duration);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, time);
    chordGain.gain.linearRampToValueAtTime(0.11, time + 0.05);
    chordGain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

    filter.connect(chordGain);
    chordGain.connect(bus);

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime((idx - 1.5) * 4, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    });
  }

  private triggerBassNote(freq: number, time: number, duration: number): void {
    const ctx = this.ctx;
    const bus = this.stemGains.bass;
    if (!ctx || !bus) return;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq * 0.5, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.24, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(time);
    subOsc.start(time);
    osc.stop(time + duration + 0.04);
    subOsc.stop(time + duration + 0.04);
  }

  private triggerKick(time: number, amplitude: number): void {
    const ctx = this.ctx;
    const bus = this.stemGains.drums;
    if (!ctx || !bus) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.14);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(amplitude, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  private triggerSnare(time: number, amplitude: number): void {
    const ctx = this.ctx;
    const bus = this.stemGains.drums;
    if (!ctx || !bus || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(1650, time);
    hp.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(amplitude, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(bus);
    src.start(time, Math.random() * 1.5, 0.16);
  }

  private triggerHiHat(time: number, amplitude: number): void {
    const ctx = this.ctx;
    const bus = this.stemGains.drums;
    if (!ctx || !bus || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(amplitude, time);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.055);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(bus);
    src.start(time, Math.random() * 2.0, 0.07);
  }

  private triggerLeadVoice(
    freq: number,
    time: number,
    duration: number,
    amplitude: number,
  ): void {
    const ctx = this.ctx;
    const bus = this.stemGains.vocals;
    if (!ctx || !bus) return;

    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, time);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, time);
    overtoneGain.gain.exponentialRampToValueAtTime(0.01, time + duration * 0.6);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(amplitude, time + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0008, time + duration);

    carrier.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(bus);

    carrier.start(time);
    overtone.start(time);
    carrier.stop(time + duration + 0.04);
    overtone.stop(time + duration + 0.04);
  }

  private startScheduler(): void {
    if (!this.ctx || this.schedulerTimer !== null) return;
    this.nextStepTime = this.ctx.currentTime + 0.04;

    this.schedulerTimer = window.setInterval(() => {
      if (!this.ctx || !this.state.isPlaying) return;
      const lookaheadSec = 0.14;
      while (this.nextStepTime < this.ctx.currentTime + lookaheadSec) {
        this.scheduleStep(this.stepIndex, this.nextStepTime);
        const stepDuration = 60 / this.state.currentBpm / 4;
        this.nextStepTime += stepDuration;
        this.stepIndex = (this.stepIndex + 1) % 64;
      }
    }, 35);
  }

  private stopScheduler(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  public async start(): Promise<boolean> {
    if (!this.ensureAudioGraph() || !this.ctx) return false;
    try {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.ctx.state !== 'running') {
        return false;
      }
      this.state.isPlaying = true;
      this.applyStemGains();
      this.applyMasterChain();
      this.applyCrowdLevel();
      this.applyRainLevel();
      this.startScheduler();
      this.emit();
      return true;
    } catch {
      return false;
    }
  }

  public stop(): void {
    this.state.isPlaying = false;
    this.stopScheduler();
    this.applyCrowdLevel();
    this.applyRainLevel();
    this.emit();
  }

  public async togglePlay(): Promise<boolean> {
    if (this.state.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public setStemMute(stem: StemId, muted: boolean): void {
    this.state.stems = {
      ...this.state.stems,
      [stem]: {
        ...this.state.stems[stem],
        muted,
        solo: muted ? false : this.state.stems[stem].solo,
      },
    };
    this.recomputeBpmAndLufs();
    this.applyStemGains();
    this.emit();
  }

  public setStemSolo(stem: StemId, solo: boolean): void {
    this.state.stems = {
      ...this.state.stems,
      [stem]: {
        ...this.state.stems[stem],
        solo,
        muted: solo ? false : this.state.stems[stem].muted,
      },
    };
    this.recomputeBpmAndLufs();
    this.applyStemGains();
    this.emit();
  }

  public setMastered(enabled: boolean): void {
    this.state.isMastered = enabled;
    this.recomputeBpmAndLufs();
    this.applyMasterChain();
    this.emit();
  }

  public setCrowdNoiseLevel(level: number): void {
    this.state.crowdNoiseLevel = clamp(level, 0, 1);
    this.applyCrowdLevel();
    this.emit();
  }

  public setMusicalContext(industrySlug: B2bIndustrySlug, timeOfDay: TimeOfDaySlot): void {
    this.state.industrySlug = industrySlug;
    this.state.timeOfDay = timeOfDay;
    this.recomputeBpmAndLufs();
    this.emit();
  }

  public setRainAmbienceEnabled(enabled: boolean): void {
    this.rainAmbienceEnabled = enabled;
    this.applyRainLevel();
  }

  public playInteractionChime(kind: 'creature' | 'water' | 'fireworks'): void {
    if (!this.state.isPlaying || !this.ctx || !this.analyser || this.ctx.state !== 'running') {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.01;

    const triggerTone = (
      freq: number,
      startTime: number,
      duration: number,
      peak: number,
      type: OscillatorType = 'sine',
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(kind === 'water' ? 1900 : 4200, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(peak, startTime + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.analyser!);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.03);
    };

    if (kind === 'water') {
      // Soft pentatonic droplet harmonic
      triggerTone(659.25, now, 0.34, 0.085, 'sine');
      triggerTone(987.77, now + 0.075, 0.42, 0.055, 'sine');
    } else if (kind === 'creature') {
      // Crystalline heritage bell duo
      triggerTone(1046.5, now, 0.46, 0.07, 'triangle');
      triggerTone(1567.98, now + 0.09, 0.52, 0.06, 'sine');
    } else {
      // Celebratory fireworks ascending sparkle chord + airy shimmer
      triggerTone(783.99, now, 0.36, 0.065, 'triangle');
      triggerTone(1174.66, now + 0.08, 0.44, 0.06, 'sine');
      triggerTone(1567.98, now + 0.16, 0.58, 0.055, 'sine');

      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(4200, now);
        const shimmerGain = ctx.createGain();
        shimmerGain.gain.setValueAtTime(0.0001, now);
        shimmerGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
        shimmerGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);
        src.connect(hp);
        hp.connect(shimmerGain);
        shimmerGain.connect(this.analyser);
        src.start(now, Math.random() * 1.5, 0.52);
      }
    }
  }

  public getSpectrumBands(bandCount = 12): number[] {
    const bands = new Array<number>(bandCount).fill(0);
    if (this.state.isPlaying && this.analyser && this.freqBuffer) {
      this.analyser.getByteFrequencyData(this.freqBuffer);
      const usableBins = Math.min(72, this.freqBuffer.length);
      const binsPerBand = Math.max(1, Math.floor(usableBins / bandCount));
      for (let i = 0; i < bandCount; i += 1) {
        let sum = 0;
        const start = i * binsPerBand;
        for (let j = 0; j < binsPerBand; j += 1) {
          sum += this.freqBuffer[start + j] ?? 0;
        }
        const avg = sum / binsPerBand / 255;
        const boost = this.state.isMastered ? 1.24 : 1.0;
        bands[i] = clamp(avg * boost, 0.06, 1.0);
      }
      return bands;
    }

    // Gentle organic idle breathing when paused
    const t = performance.now() * 0.0016;
    for (let i = 0; i < bandCount; i += 1) {
      bands[i] = 0.12 + 0.09 * Math.sin(t + i * 0.55) ** 2;
    }
    return bands;
  }

  public getState(): AudioBridgeState {
    return {
      ...this.state,
      stems: {
        vocals: { ...this.state.stems.vocals },
        drums: { ...this.state.stems.drums },
        bass: { ...this.state.stems.bass },
        other: { ...this.state.stems.other },
      },
    };
  }

  public subscribe(listener: (state: AudioBridgeState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public dispose(): void {
    this.disposed = true;
    this.stopScheduler();
    this.listeners.clear();
    try {
      this.crowdSource?.stop();
      this.crowdSource?.disconnect();
      this.rainSource?.stop();
      this.rainSource?.disconnect();
    } catch {
      // Ignore already-stopped source
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
