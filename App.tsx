import React, { useState, useEffect } from 'react';
import { audioEngine } from './services/audioEngine';
import { SynthParams, DEFAULT_PARAMS, ScaleType } from './types';
import Knob from './components/Knob';
import Switch from './components/Switch';
import Visualizer from './components/Visualizer';
import Selector from './components/Selector';
import { Activity } from 'lucide-react';

const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [params, setParams] = useState<SynthParams>(DEFAULT_PARAMS);
  const [statusMessage, setStatusMessage] = useState<string>('SYSTEM READY');
  const [presetName, setPresetName] = useState<string>('INIT PATCH');

  useEffect(() => {
    audioEngine.updateParams(params);
  }, [params]);

  const togglePower = () => {
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
      setStatusMessage('SYSTEM OFF');
    } else {
      audioEngine.start(params);
      setIsPlaying(true);
      setStatusMessage('OSCILLATORS RUNNING...');
    }
  };

  const handleParamChange = (key: keyof SynthParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleStringParamChange = (key: keyof SynthParams, value: string) => {
      setParams(prev => ({ ...prev, [key]: value }));
  }

  const handleWaveChange = (target: 'osc1' | 'osc2' | 'melody') => {
    const waves: Array<'sine' | 'triangle' | 'sawtooth' | 'square'> = ['sine', 'triangle', 'sawtooth', 'square'];
    setParams(prev => {
      const key = target === 'melody' ? 'melodyWave' : target === 'osc1' ? 'osc1Wave' : 'osc2Wave';
      const current = prev[key];
      const idx = waves.indexOf(current as any);
      const next = waves[(idx + 1) % waves.length];
      return { ...prev, [key]: next };
    });
  };

  return (
    <div className="min-h-screen bg-[#111] text-zinc-300 flex flex-col items-center py-8 px-4 selection:bg-amber-500/30">
      
      {/* Header */}
      <header className="mb-6 text-center space-y-2">
        <div className="flex items-center justify-center gap-3">
          <Activity className="w-8 h-8 text-amber-500 animate-pulse" />
          <h1 className="text-4xl md:text-5xl font-bold font-tech tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-amber-700">
            WIGRORWAVE
          </h1>
        </div>
        <p className="text-zinc-500 font-mono text-sm tracking-widest uppercase">Generative Ambient System // v2.7</p>
      </header>

      {/* Main Rack */}
      <main className="w-full max-w-7xl bg-zinc-900 rounded-xl border-4 border-zinc-800 shadow-2xl overflow-hidden relative">
        {/* Decorative Screws */}
        <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-zinc-600"></div>
        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-zinc-600"></div>
        <div className="absolute bottom-2 left-2 w-2 h-2 rounded-full bg-zinc-600"></div>
        <div className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-zinc-600"></div>

        {/* Top Section: Visualizer & Info */}
        <div className="bg-[#1a1a1c] p-4 md:p-6 border-b-4 border-zinc-800 flex flex-col md:flex-row gap-6">
          <div className="flex-1">
             <Visualizer isActive={isPlaying} />
          </div>
          <div className="md:w-64 flex flex-col justify-between gap-4">
             <div className="bg-black/50 p-4 rounded border border-zinc-700 h-full font-tech text-green-500 text-sm leading-relaxed overflow-hidden relative">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                <div className="relative z-10">
                   <p className="opacity-70 text-xs text-zinc-500 mb-1">SYSTEM LOG</p>
                   <p className="animate-pulse">{statusMessage}</p>
                   <div className="mt-4 border-t border-zinc-800 pt-2">
                     <p className="text-amber-500">PATCH: {presetName}</p>
                   </div>
                </div>
             </div>
             <div className="flex justify-end">
                <Switch label="POWER" isOn={isPlaying} onToggle={togglePower} variant="power" />
             </div>
          </div>
        </div>

        {/* Controls Grid */}
        <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 md:gap-6 bg-[#151516]">
          
          {/* 1. Drone Sources */}
          <div className="bg-zinc-800/20 rounded-lg p-3 border border-zinc-700/50 relative flex flex-col gap-4">
             <div className="absolute -top-3 left-3 bg-[#151516] px-2 text-xs font-tech text-zinc-500">DRONE A</div>
             
             {/* Osc 1 */}
             <div className="bg-black/20 p-2 rounded">
                <button onClick={() => handleWaveChange('osc1')} className="w-full text-xs font-mono text-amber-500 border border-zinc-700 rounded py-1 mb-2 hover:bg-zinc-800">
                   {params.osc1Wave}
                </button>
                <div className="flex justify-between">
                    <Knob label="GAIN" value={params.osc1Gain} min={0} max={1} onChange={(v) => handleParamChange('osc1Gain', v)} color="amber" />
                    <Knob label="DETUNE" value={params.osc1Detune} min={-600} max={600} onChange={(v) => handleParamChange('osc1Detune', v)} color="amber" />
                </div>
             </div>
             
             <div className="flex justify-around border-t border-zinc-700 pt-3">
                 <Knob label="DRIFT" value={params.droneDrift} min={0} max={40} onChange={(v) => handleParamChange('droneDrift', v)} color="rose" />
             </div>
          </div>

          <div className="bg-zinc-800/20 rounded-lg p-3 border border-zinc-700/50 relative flex flex-col gap-4">
            <div className="absolute -top-3 left-3 bg-[#151516] px-2 text-xs font-tech text-zinc-500">DRONE B</div>
             {/* Osc 2 */}
             <div className="bg-black/20 p-2 rounded">
                <button onClick={() => handleWaveChange('osc2')} className="w-full text-xs font-mono text-amber-500 border border-zinc-700 rounded py-1 mb-2 hover:bg-zinc-800">
                   {params.osc2Wave}
                </button>
                <div className="flex justify-between">
                    <Knob label="GAIN" value={params.osc2Gain} min={0} max={1} onChange={(v) => handleParamChange('osc2Gain', v)} color="amber" />
                    <Knob label="DETUNE" value={params.osc2Detune} min={-600} max={600} onChange={(v) => handleParamChange('osc2Detune', v)} color="amber" />
                </div>
             </div>
             <div className="flex justify-around border-t border-zinc-700 pt-3">
                 <Knob label="SPREAD" value={params.stereoSpread} min={0} max={1} onChange={(v) => handleParamChange('stereoSpread', v)} color="rose" />
             </div>
          </div>

          {/* 2. Texture & Modulation */}
          <div className="bg-zinc-800/20 rounded-lg p-3 border border-zinc-700/50 relative flex flex-col justify-between">
             <div className="absolute -top-3 left-3 bg-[#151516] px-2 text-xs font-tech text-zinc-500">TEXTURE & MOD</div>
             
             <div className="grid grid-cols-2 gap-4 mt-2">
                <Knob label="FM AMT" value={params.fmAmount} min={0} max={800} onChange={(v) => handleParamChange('fmAmount', v)} color="rose" />
                <Knob label="NOISE" value={params.noiseGain} min={0} max={0.5} onChange={(v) => handleParamChange('noiseGain', v)} color="rose" />
                
                <div className="col-span-2 border-t border-zinc-700/50 my-2"></div>

                <Knob label="CUTOFF" value={params.filterCutoff} min={50} max={8000} onChange={(v) => handleParamChange('filterCutoff', v)} color="emerald" />
                <Knob label="RES" value={params.filterResonance} min={0} max={15} onChange={(v) => handleParamChange('filterResonance', v)} color="emerald" />
             </div>
             
             <div className="flex justify-around mt-4 bg-black/20 p-2 rounded">
                 <Knob label="LFO RATE" value={params.filterLfoRate} min={0.01} max={4} onChange={(v) => handleParamChange('filterLfoRate', v)} color="blue" />
                 <Knob label="LFO DPTH" value={params.filterLfoDepth} min={0} max={1000} onChange={(v) => handleParamChange('filterLfoDepth', v)} color="blue" />
             </div>
          </div>

          {/* 3. Sequencer (Expanded) */}
          <div className="bg-zinc-800/20 rounded-lg p-3 border border-zinc-700/50 relative flex flex-col gap-4 lg:col-span-2">
             <div className="absolute -top-3 left-3 bg-[#151516] px-2 text-xs font-tech text-purple-400">ADVANCED SEQUENCER</div>
             
             <div className="grid grid-cols-3 gap-2 mt-2">
                 <div className="col-span-2">
                    <Selector 
                        label="SCALE" 
                        value={params.scale} 
                        options={['pentatonic_minor', 'minor', 'major', 'dorian', 'lydian', 'phrygian']} 
                        onChange={(v) => handleStringParamChange('scale', v as ScaleType)}
                    />
                 </div>
                 <Knob label="BPM" value={params.bpm} min={30} max={160} onChange={(v) => handleParamChange('bpm', v)} color="emerald" steps />
             </div>
             
             {/* Main Seq Controls */}
             <div className="bg-purple-900/10 p-2 rounded border border-purple-900/30 grid grid-cols-4 gap-2">
                <div className="col-span-4 flex justify-between items-center mb-1">
                    <button onClick={() => handleWaveChange('melody')} className="text-[10px] font-mono text-purple-400 border border-purple-900/50 rounded px-2 py-0.5 hover:bg-zinc-800 uppercase">
                        {params.melodyWave}
                    </button>
                    <span className="text-[10px] font-tech text-purple-400/70">GENERATOR</span>
                </div>

                <Knob label="OCTAVE" value={params.melodyOctave} min={-2} max={2} onChange={(v) => handleParamChange('melodyOctave', v)} color="purple" steps />
                <Knob label="TIMBRE" value={params.melodyTimbre} min={0} max={800} onChange={(v) => handleParamChange('melodyTimbre', v)} color="purple" />
                <Knob label="DENSITY" value={params.melodyDensity} min={0} max={100} onChange={(v) => handleParamChange('melodyDensity', v)} color="emerald" steps />
                <Knob label="LEVEL" value={params.melodyGain} min={0} max={1} onChange={(v) => handleParamChange('melodyGain', v)} color="rose" />
             </div>

             {/* ADSR Envelope */}
             <div className="bg-black/20 p-2 rounded grid grid-cols-4 gap-1">
                 <div className="col-span-4 text-[10px] font-tech text-center text-zinc-500 mb-1">AMPLITUDE ENVELOPE (ADSR)</div>
                 <Knob label="ATK" value={params.melodyAttack} min={0.01} max={2.0} onChange={(v) => handleParamChange('melodyAttack', v)} color="rose" />
                 <Knob label="DEC" value={params.melodyDecay} min={0.1} max={2.0} onChange={(v) => handleParamChange('melodyDecay', v)} color="rose" />
                 <Knob label="SUS" value={params.melodySustain} min={0} max={1.0} onChange={(v) => handleParamChange('melodySustain', v)} color="rose" />
                 <Knob label="REL" value={params.melodyRelease} min={0.1} max={4} onChange={(v) => handleParamChange('melodyRelease', v)} color="rose" />
             </div>
          </div>

          {/* 4. Effects & Master */}
          <div className="bg-zinc-800/20 rounded-lg p-3 border border-zinc-700/50 relative flex flex-col justify-between">
             <div className="absolute -top-3 left-3 bg-[#151516] px-2 text-xs font-tech text-zinc-500">MASTER FX</div>
             <div className="flex flex-col gap-6 mt-4">
                <div className="flex justify-around">
                    <Knob label="REVERB" value={params.reverbWet} min={0} max={1} onChange={(v) => handleParamChange('reverbWet', v)} color="blue" />
                    <Knob label="DELAY" value={params.delayTime} min={0} max={1} onChange={(v) => handleParamChange('delayTime', v)} color="blue" />
                </div>
                <div className="border-t border-zinc-700/50 pt-4 flex justify-center">
                    <Knob label="VOLUME" value={params.masterVolume} min={0} max={1} onChange={(v) => handleParamChange('masterVolume', v)} color="amber" />
                </div>
             </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-[#111] p-3 text-center text-xs text-zinc-600 font-mono border-t border-zinc-800">
           WIGROWAVE SYSTEMS by WIGROVSKI
        </div>
      </main>
    </div>
  );
};

export default App;
