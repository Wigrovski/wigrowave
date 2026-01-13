export type ScaleType = 'pentatonic_minor' | 'minor' | 'major' | 'dorian' | 'lydian' | 'phrygian';

export interface SynthParams {
  // Drone Layer - Oscillator 1
  osc1Wave: 'sine' | 'triangle' | 'sawtooth' | 'square';
  osc1Gain: number; // 0-1
  osc1Detune: number; // -1200 to 1200 cents
  
  // Drone Layer - Oscillator 2
  osc2Wave: 'sine' | 'triangle' | 'sawtooth' | 'square';
  osc2Gain: number; // 0-1
  osc2Detune: number; // -1200 to 1200 cents

  // Drone Character
  droneDrift: number; // 0-50 cents
  stereoSpread: number; // 0-1

  // Texture Controls
  noiseGain: number; // 0-1
  fmAmount: number; // 0-1000

  // Filter & LFO
  filterCutoff: number; // 20 - 20000 Hz
  filterResonance: number; // 0 - 20
  filterLfoRate: number; // 0.01 - 10 Hz
  filterLfoDepth: number; // 0 - 5000

  // Melodic Sequencer
  bpm: number; // 30 - 200
  scale: ScaleType;
  melodyWave: 'sine' | 'triangle' | 'sawtooth' | 'square';
  melodyGain: number; // 0 - 1
  melodyDensity: number; // 0 - 100
  melodyOctave: number; // -2 to +2 (New)
  melodyTimbre: number; // 0 - 1000 (FM Amount for melody - Spectrum control)
  
  // ADSR Envelope (New)
  melodyAttack: number; // 0.01 - 2s
  melodyDecay: number; // 0.1 - 2s
  melodySustain: number; // 0 - 1 (Level)
  melodyRelease: number; // 0.1 - 5s

  // Effects
  reverbWet: number; // 0 - 1
  delayTime: number; // 0 - 1
  
  masterVolume: number; // 0 - 1
}

export const DEFAULT_PARAMS: SynthParams = {
  osc1Wave: 'sine',
  osc1Gain: 0.5,
  osc1Detune: 0,
  
  osc2Wave: 'triangle',
  osc2Gain: 0.3,
  osc2Detune: 12,
  
  droneDrift: 15,
  stereoSpread: 0.7,

  noiseGain: 0.05,
  fmAmount: 0,

  filterCutoff: 1200,
  filterResonance: 3,
  filterLfoRate: 0.1,
  filterLfoDepth: 400,

  bpm: 70,
  scale: 'pentatonic_minor',
  melodyWave: 'triangle',
  melodyGain: 0.4,
  melodyDensity: 50,
  melodyOctave: 0,
  melodyTimbre: 0,
  
  // Default ADSR: Pluck-ish but smooth
  melodyAttack: 0.05,
  melodyDecay: 0.2,
  melodySustain: 0.6,
  melodyRelease: 1.5,

  reverbWet: 0.6,
  delayTime: 0.4,
  masterVolume: 0.7,
};
