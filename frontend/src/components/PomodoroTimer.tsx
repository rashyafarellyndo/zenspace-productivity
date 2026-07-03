import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

const MODE_TIMES: Record<TimerMode, number> = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

// Web Audio API ambient noise generator for real-time focus sounds
class AmbientSynth {
  private ctx: AudioContext | null = null;
  private noiseNode: ScriptProcessorNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private gainNode: GainNode | null = null;
  private modulator: OscillatorNode | null = null;
  private modulatorGain: GainNode | null = null;

  start(type: 'rain' | 'waves' | 'space') {
    this.stop();
    
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0.15; // master vol
    
    const bufferSize = 4096;
    let lastOut = 0.0;
    
    this.noiseNode = this.ctx.createScriptProcessor(bufferSize, 1, 1);
    this.noiseNode.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'rain' || type === 'waves') {
          // Brownian low-frequency filter
          output[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5;
        } else {
          // Space drone white source
          output[i] = white;
        }
      }
    };
    
    this.filterNode = this.ctx.createBiquadFilter();
    
    if (type === 'rain') {
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(450, this.ctx.currentTime);
      this.noiseNode.connect(this.filterNode);
      this.filterNode.connect(this.gainNode);
    } else if (type === 'waves') {
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(300, this.ctx.currentTime);
      
      const waveGain = this.ctx.createGain();
      waveGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      
      this.modulator = this.ctx.createOscillator();
      this.modulator.frequency.value = 0.08; // wave swell speed
      this.modulatorGain = this.ctx.createGain();
      this.modulatorGain.gain.value = 0.15;
      
      this.modulator.connect(this.modulatorGain);
      this.modulatorGain.connect(waveGain.gain);
      
      this.noiseNode.connect(this.filterNode);
      this.filterNode.connect(waveGain);
      waveGain.connect(this.gainNode);
      
      this.modulator.start();
    } else if (type === 'space') {
      this.filterNode.type = 'peaking';
      this.filterNode.frequency.setValueAtTime(110, this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(4.0, this.ctx.currentTime);
      
      this.modulator = this.ctx.createOscillator();
      this.modulator.frequency.value = 0.04;
      this.modulatorGain = this.ctx.createGain();
      this.modulatorGain.gain.value = 35;
      
      this.modulator.connect(this.modulatorGain);
      this.modulatorGain.connect(this.filterNode.frequency);
      
      this.noiseNode.connect(this.filterNode);
      this.filterNode.connect(this.gainNode);
      
      this.modulator.start();
    }
    
    this.gainNode.connect(this.ctx.destination);
  }

  stop() {
    if (this.modulator) {
      try { this.modulator.stop(); } catch(e){}
      this.modulator.disconnect();
      this.modulator = null;
    }
    if (this.modulatorGain) {
      this.modulatorGain.disconnect();
      this.modulatorGain = null;
    }
    if (this.noiseNode) {
      this.noiseNode.disconnect();
      this.noiseNode = null;
    }
    if (this.filterNode) {
      this.filterNode.disconnect();
      this.filterNode = null;
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}

export const PomodoroTimer: React.FC = () => {
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState<number>(MODE_TIMES.work);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundMode, setSoundMode] = useState<'off' | 'rain' | 'waves' | 'space'>('off');

  const synthRef = useRef<AmbientSynth | null>(null);

  // Initialize synthesizer
  useEffect(() => {
    synthRef.current = new AmbientSynth();
    return () => {
      synthRef.current?.stop();
    };
  }, []);

  // Timer interval handling
  useEffect(() => {
    let interval: any = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      playBeep();
      alert(mode === 'work' ? 'Waktunya istirahat!' : 'Kembali fokus!');
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, mode]);

  // Audio trigger
  useEffect(() => {
    if (soundMode === 'off') {
      synthRef.current?.stop();
    } else {
      synthRef.current?.start(soundMode);
    }
  }, [soundMode]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(MODE_TIMES[mode]);
  };

  const handleModeChange = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(MODE_TIMES[newMode]);
  };

  const playBeep = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.error(e);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDuration = MODE_TIMES[mode];
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;

  return (
    <div className="glass-panel p-6 animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
      <h3 style={{ fontSize: '1.5rem', fontWeight: 700, alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span>⏱️</span> Pengatur Waktu (Focus Timer)
      </h3>

      {/* Mode selectors */}
      <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.25rem', borderRadius: 'var(--radius-sm)' }}>
        <button
          onClick={() => handleModeChange('work')}
          style={{
            padding: '0.4rem 0.8rem',
            border: 'none',
            borderRadius: '4px',
            background: mode === 'work' ? 'var(--color-primary)' : 'transparent',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 600,
            transition: 'background-color 0.2s',
          }}
        >
          Fokus (25m)
        </button>
        <button
          onClick={() => handleModeChange('shortBreak')}
          style={{
            padding: '0.4rem 0.8rem',
            border: 'none',
            borderRadius: '4px',
            background: mode === 'shortBreak' ? 'var(--color-primary)' : 'transparent',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 600,
            transition: 'background-color 0.2s',
          }}
        >
          Istirahat (5m)
        </button>
        <button
          onClick={() => handleModeChange('longBreak')}
          style={{
            padding: '0.4rem 0.8rem',
            border: 'none',
            borderRadius: '4px',
            background: mode === 'longBreak' ? 'var(--color-primary)' : 'transparent',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 600,
            transition: 'background-color 0.2s',
          }}
        >
          Istirahat Lama (15m)
        </button>
      </div>

      {/* Circular Timer Visual */}
      <div style={{ position: 'relative', width: '180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg style={{ position: 'absolute', transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
          <circle
            cx="90"
            cy="90"
            r="70"
            fill="transparent"
            stroke="rgba(255,255,255,0.03)"
            strokeWidth="8"
          />
          <circle
            cx="90"
            cy="90"
            r="70"
            fill="transparent"
            stroke="var(--color-primary)"
            strokeWidth="8"
            strokeDasharray="439.8"
            strokeDashoffset={439.8 - (439.8 * progressPercent) / 100}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div style={{ textAlign: 'center', zIndex: 1 }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.05em', fontFamily: 'monospace' }}>
            {formatTime(timeLeft)}
          </span>
          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.1rem' }}>
            {mode === 'work' ? 'Fokus' : 'Istirahat'}
          </span>
        </div>
      </div>

      {/* Timer Actions */}
      <div style={{ display: 'flex', gap: '1rem', width: '100%', justifyContent: 'center' }}>
        <button className="glass-button" onClick={toggleTimer} style={{ width: '110px', justifyContent: 'center' }}>
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
          {isRunning ? 'Pause' : 'Mulai'}
        </button>
        <button className="glass-button-secondary" onClick={resetTimer}>
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      {/* Ambient Sound Simulator */}
      <div style={{ width: '100%', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
        <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textAlign: 'center' }}>
          Suara Latar (Ambient Sound Generator)
        </span>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
          <button
            onClick={() => setSoundMode(soundMode === 'rain' ? 'off' : 'rain')}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '4px',
              border: soundMode === 'rain' ? '1px solid var(--color-secondary)' : '1px solid rgba(255,255,255,0.05)',
              background: soundMode === 'rain' ? 'rgba(6, 182, 212, 0.1)' : 'transparent',
              color: soundMode === 'rain' ? 'var(--color-secondary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.75rem',
            }}
          >
            🌧️ Hujan (Rain)
          </button>
          <button
            onClick={() => setSoundMode(soundMode === 'waves' ? 'off' : 'waves')}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '4px',
              border: soundMode === 'waves' ? '1px solid var(--color-secondary)' : '1px solid rgba(255,255,255,0.05)',
              background: soundMode === 'waves' ? 'rgba(6, 182, 212, 0.1)' : 'transparent',
              color: soundMode === 'waves' ? 'var(--color-secondary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.75rem',
            }}
          >
            🌊 Ombak (Waves)
          </button>
          <button
            onClick={() => setSoundMode(soundMode === 'space' ? 'off' : 'space')}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '4px',
              border: soundMode === 'space' ? '1px solid var(--color-secondary)' : '1px solid rgba(255,255,255,0.05)',
              background: soundMode === 'space' ? 'rgba(6, 182, 212, 0.1)' : 'transparent',
              color: soundMode === 'space' ? 'var(--color-secondary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.75rem',
            }}
          >
            🌌 Kosmik (Space)
          </button>
        </div>
      </div>
    </div>
  );
};
