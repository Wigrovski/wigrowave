import { SynthParams, ScaleType } from '../types';

// Musical logic helpers
const SCALES: Record<ScaleType, number[]> = {
  'pentatonic_minor': [0, 3, 5, 7, 10, 12, 15],
  'minor': [0, 2, 3, 5, 7, 8, 10, 12, 14],
  'major': [0, 2, 4, 5, 7, 9, 11, 12, 14],
  'dorian': [0, 2, 3, 5, 7, 9, 10, 12, 14],
  'lydian': [0, 2, 4, 6, 7, 9, 11, 12, 14],
  'phrygian': [0, 1, 3, 5, 7, 8, 10, 12, 13]
};

const ROOT_FREQ = 110; // A2

export class AudioEngine {
  private ctx: AudioContext | null = null;
  
  // Drone Layer
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private osc1Gain: GainNode | null = null;
  private osc2Gain: GainNode | null = null;
  private osc1Panner: StereoPannerNode | null = null;
  private osc2Panner: StereoPannerNode | null = null;
  
  // Drone Drift
  private driftLfo1: OscillatorNode | null = null;
  private driftGain1: GainNode | null = null;
  private driftLfo2: OscillatorNode | null = null;
  private driftGain2: GainNode | null = null;

  // Texture
  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private fmGain: GainNode | null = null; 

  // Filter & LFO
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;

  // Effects
  private reverb: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private delay: DelayNode | null = null;
  private delayGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;

  // Sequencer State
  private isPlaying: boolean = false;
  private currentParams: SynthParams | null = null;
  private nextNoteTime: number = 0;
  private timerID: number | null = null;
  private lookahead = 25.0; // ms
  private scheduleAheadTime = 0.1; // s

  constructor() {
    // Context initialized on user interaction
  }

  public init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.8;
    }
  }

  private createReverbImpulse(duration: number, decay: number): AudioBuffer {
    const sampleRate = this.ctx!.sampleRate;
    const length = sampleRate * duration;
    const impulse = this.ctx!.createBuffer(2, length, sampleRate);
    const impulseL = impulse.getChannelData(0);
    const impulseR = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const n = i;
      // Exponential decay with noise
      impulseL[i] = (Math.random() * 2 - 1) * Math.pow(1 - n / length, decay);
      impulseR[i] = (Math.random() * 2 - 1) * Math.pow(1 - n / length, decay);
    }
    return impulse;
  }

  private createPinkNoise(): AudioBuffer {
    const bufferSize = 2 * this.ctx!.sampleRate;
    const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
    const output = buffer.getChannelData(0);
    let b0, b1, b2, b3, b4, b5, b6;
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168981;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.11; // (roughly) compensate for gain
        b6 = white * 0.115926;
    }
    return buffer;
  }

  public start(params: SynthParams) {
    if (!this.ctx) this.init();
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.isPlaying) return;

    this.currentParams = params;

    // --- Master Chain ---
    this.masterGain = this.ctx!.createGain();
    this.masterGain.connect(this.ctx!.destination);
    this.masterGain.connect(this.analyser!);

    this.dryGain = this.ctx!.createGain();
    this.reverbGain = this.ctx!.createGain();
    this.delayGain = this.ctx!.createGain();

    this.reverb = this.ctx!.createConvolver();
    this.reverb.buffer = this.createReverbImpulse(5, 2.5); 
    
    this.delay = this.ctx!.createDelay(5.0);
    const delayFeedback = this.ctx!.createGain();
    delayFeedback.gain.value = 0.5;
    this.delay.connect(delayFeedback);
    delayFeedback.connect(this.delay);

    this.filter = this.ctx!.createBiquadFilter();
    this.filter.type = 'lowpass';

    // --- Signal Routing ---
    this.filter.connect(this.dryGain);
    this.filter.connect(this.reverb);
    this.filter.connect(this.delay);

    this.reverb.connect(this.reverbGain);
    this.delay.connect(this.delayGain);

    this.dryGain.connect(this.masterGain);
    this.reverbGain.connect(this.masterGain);
    this.delayGain.connect(this.masterGain);

    // --- Drone Oscillators ---
    const now = this.ctx!.currentTime;

    this.driftLfo1 = this.ctx!.createOscillator();
    this.driftLfo1.frequency.value = 0.1;
    this.driftGain1 = this.ctx!.createGain();
    this.driftLfo1.connect(this.driftGain1);

    this.driftLfo2 = this.ctx!.createOscillator();
    this.driftLfo2.frequency.value = 0.13;
    this.driftGain2 = this.ctx!.createGain();
    this.driftLfo2.connect(this.driftGain2);

    this.osc1 = this.ctx!.createOscillator();
    this.osc1Gain = this.ctx!.createGain();
    this.osc1Panner = this.ctx!.createStereoPanner();
    
    this.driftGain1.connect(this.osc1.detune);
    this.osc1.connect(this.osc1Gain);
    this.osc1Gain.connect(this.osc1Panner);
    this.osc1Panner.connect(this.filter);

    this.osc2 = this.ctx!.createOscillator();
    this.osc2Gain = this.ctx!.createGain();
    this.osc2Panner = this.ctx!.createStereoPanner();

    this.driftGain2.connect(this.osc2.detune);
    this.osc2.connect(this.osc2Gain);
    this.osc2Gain.connect(this.osc2Panner);
    this.osc2Panner.connect(this.filter);

    this.fmGain = this.ctx!.createGain();
    this.osc1.connect(this.fmGain);
    this.fmGain.connect(this.osc2.frequency);

    this.noiseNode = this.ctx!.createBufferSource();
    this.noiseNode.buffer = this.createPinkNoise();
    this.noiseNode.loop = true;
    this.noiseGain = this.ctx!.createGain();
    this.noiseNode.connect(this.noiseGain);
    this.noiseGain.connect(this.filter);

    this.lfo = this.ctx!.createOscillator();
    this.lfoGain = this.ctx!.createGain();
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.filter.frequency);

    this.osc1.start(now);
    this.osc2.start(now);
    this.driftLfo1.start(now);
    this.driftLfo2.start(now);
    this.lfo.start(now);
    this.noiseNode.start(now);

    this.isPlaying = true;
    this.updateParams(params);
    
    this.nextNoteTime = this.ctx!.currentTime + 0.1;
    this.scheduler();
  }

  public stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    
    if (this.timerID) {
      window.clearTimeout(this.timerID);
      this.timerID = null;
    }

    const now = this.ctx!.currentTime;
    this.masterGain?.gain.setTargetAtTime(0, now, 0.2);

    setTimeout(() => {
      this.osc1?.stop();
      this.osc2?.stop();
      this.driftLfo1?.stop();
      this.driftLfo2?.stop();
      this.lfo?.stop();
      this.noiseNode?.stop();
      
      this.osc1?.disconnect();
      this.osc2?.disconnect();
      this.lfo?.disconnect();
      this.noiseNode?.disconnect();
      this.filter?.disconnect();
      this.masterGain?.disconnect();
    }, 250);
  }

  public updateParams(params: SynthParams) {
    if (!this.isPlaying || !this.ctx) {
        this.currentParams = params;
        return;
    }
    this.currentParams = params;
    const now = this.ctx.currentTime;
    const ramp = 0.2;

    this.osc1!.type = params.osc1Wave;
    this.osc1!.frequency.setTargetAtTime(ROOT_FREQ, now, ramp); 
    this.osc1!.detune.setTargetAtTime(params.osc1Detune, now, ramp);
    this.osc1Gain!.gain.setTargetAtTime(params.osc1Gain, now, ramp);
    this.osc1Panner!.pan.setTargetAtTime(-params.stereoSpread, now, ramp);

    this.osc2!.type = params.osc2Wave;
    this.osc2!.frequency.setTargetAtTime(ROOT_FREQ * 1.5, now, ramp); 
    this.osc2!.detune.setTargetAtTime(params.osc2Detune, now, ramp);
    this.osc2Gain!.gain.setTargetAtTime(params.osc2Gain, now, ramp);
    this.osc2Panner!.pan.setTargetAtTime(params.stereoSpread, now, ramp);

    this.driftGain1!.gain.setTargetAtTime(params.droneDrift, now, ramp);
    this.driftGain2!.gain.setTargetAtTime(params.droneDrift * 1.2, now, ramp);

    this.fmGain!.gain.setTargetAtTime(params.fmAmount, now, ramp);
    this.noiseGain!.gain.setTargetAtTime(params.noiseGain, now, ramp);

    this.filter!.frequency.setTargetAtTime(params.filterCutoff, now, ramp);
    this.filter!.Q.setTargetAtTime(params.filterResonance, now, ramp);
    this.lfo!.frequency.setTargetAtTime(params.filterLfoRate, now, ramp);
    this.lfoGain!.gain.setTargetAtTime(params.filterLfoDepth, now, ramp);

    const wet = params.reverbWet;
    const dry = 1 - (wet * 0.4);
    this.reverbGain!.gain.setTargetAtTime(wet, now, ramp);
    this.dryGain!.gain.setTargetAtTime(dry, now, ramp);
    
    this.delay!.delayTime.setTargetAtTime(params.delayTime + 0.01, now, ramp);
    this.delayGain!.gain.setTargetAtTime(params.delayTime * 0.5, now, ramp);

    this.masterGain!.gain.setTargetAtTime(params.masterVolume, now, ramp);
  }

  // --- Melodic Sequencer with ADSR & Timbre ---

  private scheduler() {
    if (!this.isPlaying || !this.ctx) return;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.nextNoteTime);
      this.nextNote();
    }
    this.timerID = window.setTimeout(() => this.scheduler(), this.lookahead);
  }

  private nextNote() {
    const secondsPerBeat = 60.0 / (this.currentParams?.bpm || 80);
    this.nextNoteTime += secondsPerBeat;
  }

  private scheduleNote(time: number) {
    if (!this.currentParams) return;
    
    if (Math.random() * 100 > this.currentParams.melodyDensity) return;

    const scale = SCALES[this.currentParams.scale];
    const interval = scale[Math.floor(Math.random() * scale.length)];
    // Add Octave shift parameter (+1 octave base offset + parameter)
    const baseOctave = 1; 
    const octaveShift = Math.floor(Math.random() * 2) + (this.currentParams.melodyOctave || 0); 
    
    // f = root * 2^(n/12)
    const freq = (ROOT_FREQ * 2) * Math.pow(2, (interval + ((baseOctave + octaveShift) * 12)) / 12); 

    this.triggerMelodyVoice(time, freq);
  }

  private triggerMelodyVoice(time: number, freq: number) {
    if (!this.ctx || !this.filter) return;

    const params = this.currentParams!;
    
    // Carrier
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const panner = this.ctx.createStereoPanner();

    // Timbre Modulation (FM for Melody)
    // Create a modulator that hits the carrier frequency
    // High Timbre = High FM Modulation Index = Complex Spectrum
    let modulator: OscillatorNode | null = null;
    let modGain: GainNode | null = null;
    
    if (params.melodyTimbre > 0) {
        modulator = this.ctx.createOscillator();
        modGain = this.ctx.createGain();
        
        // Modulator ratio 2:1 (One octave up) usually sounds musical
        modulator.frequency.value = freq * 2; 
        modulator.type = 'sine'; // Sine modulator is cleanest for FM
        
        // Timbre controls modulation depth
        modGain.gain.value = params.melodyTimbre; 
        
        modulator.connect(modGain);
        modGain.connect(osc.frequency);
        modulator.start(time);
    }

    osc.type = params.melodyWave || 'triangle';
    osc.frequency.value = freq;
    panner.pan.value = (Math.random() * 2 - 1) * 0.6; 

    osc.connect(env);
    env.connect(panner);
    panner.connect(this.filter);

    // ADSR Envelope Logic
    const noteLength = 60.0 / (params.bpm || 80); // Duration of a beat
    const attack = params.melodyAttack;
    const decay = params.melodyDecay;
    const sustain = params.melodySustain;
    const release = params.melodyRelease;
    const maxVol = params.melodyGain;

    // t0: Start (0)
    env.gain.setValueAtTime(0, time);
    
    // t1: Attack complete (Max Vol)
    env.gain.linearRampToValueAtTime(maxVol, time + attack);
    
    // t2: Decay complete (Sustain Vol)
    // If note is shorter than attack+decay, sustain phase might be skipped conceptually, but WebAudio ramps handle it.
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, maxVol * sustain), time + attack + decay);

    // t3: Note hold finish (Sustain Vol) -> Start Release
    // We hold until 'noteLength' or slightly less. 
    // Ideally noteLength > attack + decay. If not, we just cut to release.
    const holdTime = Math.max(time + attack + decay, time + noteLength);
    
    env.gain.setValueAtTime(Math.max(0.001, maxVol * sustain), holdTime);
    
    // t4: Release complete (0)
    env.gain.exponentialRampToValueAtTime(0.001, holdTime + release);

    osc.start(time);
    const stopTime = holdTime + release + 0.1;
    osc.stop(stopTime);
    if (modulator) modulator.stop(stopTime);
    
    // Cleanup
    setTimeout(() => {
        osc.disconnect();
        env.disconnect();
        panner.disconnect();
        if (modulator) {
            modulator.disconnect();
            modGain?.disconnect();
        }
    }, (stopTime - time + 1) * 1000);
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }
}

export const audioEngine = new AudioEngine();