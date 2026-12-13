// Every sound is synthesised live with Web Audio: struck bells, thuds and shimmers, no audio files.

const Sound = { ctx: null, master: null, muted: false, noiseBuffer: null };

// Bell partials: a struck bell's overtones sit at these ratios of its strike note.
const BELL_PARTIALS = [
  [0.5, 0.55], [1, 1], [1.19, 0.5], [1.5, 0.42], [2, 0.36], [2.52, 0.22], [3.01, 0.14], [4.1, 0.08],
];

// The three tones of the cards, an A major triad: Low A3, Mid C#4, High E4.
const TONE_FREQ = { L: 220, M: 277.18, H: 329.63 };

function soundInit() {
  if (Sound.ctx) {
    if (Sound.ctx.state === 'suspended') Sound.ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  Sound.ctx = new AC();
  Sound.master = Sound.ctx.createGain();
  Sound.master.gain.value = Sound.muted ? 0 : 0.42;
  const comp = Sound.ctx.createDynamicsCompressor();
  Sound.master.connect(comp);
  comp.connect(Sound.ctx.destination);
  const len = Sound.ctx.sampleRate;
  Sound.noiseBuffer = Sound.ctx.createBuffer(1, len, Sound.ctx.sampleRate);
  const data = Sound.noiseBuffer.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < len; i++) {
    seed = (seed * 16807) % 2147483647;
    data[i] = (seed / 2147483647) * 2 - 1;
  }
}

function soundToggleMute() {
  Sound.muted = !Sound.muted;
  if (Sound.master) Sound.master.gain.value = Sound.muted ? 0 : 0.42;
  return Sound.muted;
}

function soundBell(freq, { dur = 2.4, vol = 0.22, delay = 0, bright = 1 } = {}) {
  const ctx = Sound.ctx;
  if (!ctx || Sound.muted) return;
  const t0 = ctx.currentTime + delay;
  BELL_PARTIALS.forEach(([ratio, amp], i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * ratio;
    const peak = vol * amp * (i > 3 ? bright : 1);
    const decay = dur / (1 + i * 0.45);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    osc.connect(gain);
    gain.connect(Sound.master);
    osc.start(t0);
    osc.stop(t0 + decay + 0.05);
  });
}

function soundNoise({ dur = 0.12, freq = 800, q = 1, vol = 0.3, type = 'bandpass', delay = 0 } = {}) {
  const ctx = Sound.ctx;
  if (!ctx || Sound.muted) return;
  const t0 = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = Sound.noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(Sound.master);
  src.start(t0, Math.random() * 0.5);
  src.stop(t0 + dur + 0.02);
}

function soundThump(freq = 110, { dur = 0.25, vol = 0.5, delay = 0 } = {}) {
  const ctx = Sound.ctx;
  if (!ctx || Sound.muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.4, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(Sound.master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function sfx(name, arg) {
  if (!Sound.ctx || Sound.muted) return;
  switch (name) {
    case 'tone': soundBell(TONE_FREQ[arg] || 260, { dur: 1.6, vol: 0.16 }); break;
    case 'card': soundNoise({ dur: 0.07, freq: 3200, q: 0.8, vol: 0.12 }); break;
    case 'draw': soundNoise({ dur: 0.05, freq: 4200, q: 1.2, vol: 0.06 }); break;
    case 'hit':
      soundThump(140, { dur: 0.22, vol: 0.45 });
      soundNoise({ dur: 0.16, freq: 900, q: 0.7, vol: 0.35 });
      break;
    case 'bigHit':
      soundThump(80, { dur: 0.5, vol: 0.7 });
      soundNoise({ dur: 0.35, freq: 500, q: 0.6, vol: 0.45 });
      break;
    case 'block': soundBell(880, { dur: 0.5, vol: 0.08, bright: 0.4 }); soundNoise({ dur: 0.1, freq: 2400, q: 3, vol: 0.12 }); break;
    case 'ward': soundBell(660, { dur: 0.7, vol: 0.08, bright: 0.5 }); break;
    case 'buff': soundBell(392, { dur: 0.9, vol: 0.08 }); soundBell(523, { dur: 0.9, vol: 0.07, delay: 0.08 }); break;
    case 'debuff': soundBell(185, { dur: 0.9, vol: 0.1, bright: 0.3 }); soundBell(174, { dur: 0.9, vol: 0.08, delay: 0.06 }); break;
    case 'toll': soundBell(98, { dur: 1.8, vol: 0.18, bright: 0.4 }); break;
    case 'chord':
      soundBell(TONE_FREQ.L / 2, { dur: 3.4, vol: 0.26 });
      soundBell(TONE_FREQ.L, { dur: 3, vol: 0.16, delay: 0.02 });
      soundBell(TONE_FREQ.M, { dur: 3, vol: 0.14, delay: 0.06 });
      soundBell(TONE_FREQ.H, { dur: 3, vol: 0.14, delay: 0.1 });
      break;
    case 'turn': soundBell(330, { dur: 1.1, vol: 0.06, bright: 0.5 }); break;
    case 'enemyTurn': soundBell(147, { dur: 1.2, vol: 0.08, bright: 0.4 }); break;
    case 'coin': soundBell(1320, { dur: 0.4, vol: 0.06 }); soundBell(1760, { dur: 0.4, vol: 0.05, delay: 0.07 }); break;
    case 'click': soundNoise({ dur: 0.04, freq: 2000, q: 2, vol: 0.08 }); break;
    case 'deny': soundThump(90, { dur: 0.12, vol: 0.25 }); break;
    case 'heal': [392, 494, 587].forEach((f, i) => soundBell(f, { dur: 1.2, vol: 0.07, delay: i * 0.09 })); break;
    case 'death': soundThump(70, { dur: 0.7, vol: 0.5 }); soundNoise({ dur: 0.6, freq: 300, q: 0.5, vol: 0.3 }); break;
    case 'victory': [220, 277.18, 329.63, 440].forEach((f, i) => soundBell(f, { dur: 3, vol: 0.13, delay: i * 0.18 })); break;
    case 'defeat': [196, 185, 147].forEach((f, i) => soundBell(f, { dur: 2.6, vol: 0.14, delay: i * 0.35, bright: 0.3 })); break;
    case 'step': soundThump(200, { dur: 0.1, vol: 0.15 }); break;
    default: break;
  }
}
