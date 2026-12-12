import { duckMusic, liveMixer, type Mixer } from './engine';
import { holdHum, playSample, variant, type SampleName } from './samples';

/**
 * Sound effects. Most cues play the original sound pack (samples.ts) once it is loaded; each also has a
 * synthesized twin, a few oscillators and filtered noise, shaped to the
 * game's fantasy-arena mood (paper cards, anti-magic slashes, chimes).
 */
export type SoundCue =
  | 'tap' | 'select' | 'confirm' | 'card' | 'play-card' | 'deal' | 'discard'
  | 'your-turn' | 'strike' | 'pickup' | 'escape' | 'last-card'
  | 'win' | 'lose' | 'error' | 'tick' | 'impact' | 'clash'
  | 'lift' | 'invalid' | 'fanfare' | 'crown' | 'donkey' | 'pop' | 'coin' | 'open' | 'close';

type Voice = { type?: OscillatorType; from: number; to?: number; at?: number; length: number; level: number; attack?: number };

let noiseBuffer: AudioBuffer | undefined;
function noise(context: AudioContext) {
  if (noiseBuffer) return noiseBuffer;
  noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  // A fixed LCG keeps the texture identical on every device. O(sampleRate) once.
  let seed = 0x2f6b;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = seed / 0x3fffffff - 1;
  }
  return noiseBuffer;
}

/** One enveloped oscillator, optionally gliding between pitches. */
function tone(mix: Mixer, start: number, { type = 'sine', from, to, at = 0, length, level, attack = 0.005 }: Voice, out: AudioNode = mix.effects) {
  const { context } = mix;
  const time = start + at;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, time);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, time + length);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(level, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
  osc.connect(gain).connect(out);
  osc.start(time);
  osc.stop(time + length + 0.02);
}

/** A burst of filtered noise: paper, air and impacts. */
function hiss(mix: Mixer, start: number, { at = 0, length, level, filter = 'bandpass', from, to, q = 1 }: {
  at?: number; length: number; level: number; filter?: BiquadFilterType; from: number; to?: number; q?: number;
}, out: AudioNode = mix.effects) {
  const { context } = mix;
  const time = start + at;
  const source = context.createBufferSource();
  source.buffer = noise(context);
  const shape = context.createBiquadFilter();
  shape.type = filter;
  shape.Q.value = q;
  shape.frequency.setValueAtTime(from, time);
  if (to) shape.frequency.exponentialRampToValueAtTime(to, time + length);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(level, time + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
  source.connect(shape).connect(gain).connect(out);
  source.start(time, Math.random() * 0.5);
  source.stop(time + length + 0.02);
}

/** A short echo for the bigger moments. */
function echo(mix: Mixer, delay = 0.16, feedback = 0.28) {
  const { context } = mix;
  const input = context.createGain();
  const line = context.createDelay(1);
  const loop = context.createGain();
  const tail = context.createGain();
  line.delayTime.value = delay;
  loop.gain.value = feedback;
  tail.gain.value = 0.5;
  input.connect(mix.effects);
  input.connect(line).connect(loop).connect(line);
  line.connect(tail).connect(mix.effects);
  // Released once the tail has faded.
  window.setTimeout(() => input.disconnect(), 2500);
  return input;
}

const PENTATONIC = [0, 2, 5, 7, 9, 12, 14, 17];
const hz = (semitones: number, root = 587.33) => root * 2 ** (semitones / 12);

const cues: Record<SoundCue, (mix: Mixer, now: number) => void> = {
  tap: (mix, now) => tone(mix, now, { type: 'triangle', from: 880, to: 620, length: 0.05, level: 0.12 }),
  select: (mix, now) => {
    tone(mix, now, { type: 'triangle', from: 740, length: 0.05, level: 0.1 });
    tone(mix, now, { type: 'triangle', from: 988, at: 0.04, length: 0.06, level: 0.09 });
  },
  confirm: (mix, now) => {
    tone(mix, now, { type: 'triangle', from: 660, length: 0.09, level: 0.12 });
    tone(mix, now, { type: 'sine', from: 990, at: 0.05, length: 0.16, level: 0.11 });
  },
  card: (mix, now) => hiss(mix, now, { length: 0.05, level: 0.22, from: 3200, q: 0.9 }),
  'play-card': (mix, now) => {
    hiss(mix, now, { length: 0.14, level: 0.3, from: 900, to: 4200, q: 0.8 });
    tone(mix, now, { from: 180, to: 90, at: 0.1, length: 0.09, level: 0.22 });
  },
  deal: (mix, now) => {
    for (let i = 0; i < 4; i++) hiss(mix, now, { at: i * 0.07, length: 0.05, level: 0.18, from: 2600 + i * 300, q: 1.1 });
  },
  discard: (mix, now) => hiss(mix, now, { length: 0.3, level: 0.16, filter: 'lowpass', from: 2400, to: 500 }),
  'your-turn': (mix, now) => {
    const out = echo(mix, 0.12, 0.22);
    tone(mix, now, { type: 'sine', from: hz(7), length: 0.5, level: 0.14 }, out);
    tone(mix, now, { type: 'sine', from: hz(12), at: 0.09, length: 0.7, level: 0.12 }, out);
    tone(mix, now, { type: 'triangle', from: hz(19), at: 0.09, length: 0.4, level: 0.04 }, out);
  },
  strike: (mix, now) => {
    // The anti-magic slash: a falling, gritty sweep over a bright crack.
    const out = echo(mix, 0.09, 0.3);
    hiss(mix, now, { length: 0.35, level: 0.5, filter: 'highpass', from: 6000, to: 700, q: 0.7 }, out);
    tone(mix, now, { type: 'sawtooth', from: 330, to: 55, length: 0.45, level: 0.2 }, out);
    tone(mix, now, { type: 'square', from: 1400, to: 300, length: 0.08, level: 0.08 }, out);
    tone(mix, now, { from: 110, to: 40, at: 0.04, length: 0.35, level: 0.35 });
  },
  pickup: (mix, now) => {
    tone(mix, now, { from: 120, to: 42, length: 0.4, level: 0.45 });
    hiss(mix, now, { length: 0.3, level: 0.25, filter: 'lowpass', from: 900, to: 200 });
    for (let i = 0; i < 3; i++) hiss(mix, now, { at: 0.05 + i * 0.05, length: 0.05, level: 0.12, from: 2200, q: 1 });
  },
  escape: (mix, now) => {
    const out = echo(mix, 0.11, 0.3);
    PENTATONIC.slice(2, 8).forEach((step, i) =>
      tone(mix, now, { type: 'sine', from: hz(step), at: i * 0.055, length: 0.35, level: 0.1 }, out));
  },
  'last-card': (mix, now) => {
    tone(mix, now, { type: 'triangle', from: hz(12), length: 0.12, level: 0.12 });
    tone(mix, now, { type: 'triangle', from: hz(12), at: 0.16, length: 0.16, level: 0.12 });
  },
  win: (mix, now) => {
    const out = echo(mix, 0.14, 0.3);
    const chord = [0, 4, 7, 12];
    ([[0, 0], [0.18, 5], [0.36, 7], [0.6, 12]] as [number, number][]).forEach(([at, root]) =>
      chord.forEach(step => tone(mix, now, { type: 'sawtooth', from: hz(root + step, 293.66), at, length: at === 0.6 ? 0.9 : 0.2, level: 0.045, attack: 0.02 }, out)));
    hiss(mix, now, { at: 0.6, length: 0.8, level: 0.1, filter: 'highpass', from: 5000 });
  },
  lose: (mix, now) => {
    // A cheeky "hee-haw" for the Donkey, then a falling sigh.
    const out = echo(mix, 0.18, 0.2);
    ([[0, 620, 420], [0.26, 400, 300], [0.52, 600, 420], [0.78, 390, 260]] as [number, number, number][]).forEach(([at, from, to]) =>
      tone(mix, now, { type: 'sawtooth', from, to, at, length: 0.24, level: 0.08, attack: 0.03 }, out));
    tone(mix, now, { type: 'triangle', from: 220, to: 110, at: 1.05, length: 0.6, level: 0.12 }, out);
  },
  error: (mix, now) => {
    tone(mix, now, { type: 'square', from: 150, length: 0.09, level: 0.07 });
    tone(mix, now, { type: 'square', from: 130, at: 0.12, length: 0.12, level: 0.07 });
  },
  tick: (mix, now) => tone(mix, now, { type: 'square', from: 2100, length: 0.025, level: 0.05, attack: 0.001 }),
  lift: (mix, now) => tone(mix, now, { from: 330, to: 620, length: 0.12, level: 0.1 }),
  invalid: (mix, now) => tone(mix, now, { type: 'square', from: 120, to: 90, length: 0.12, level: 0.07 }),
  fanfare: (mix, now) => cues.win(mix, now),
  crown: (mix, now) => cues.win(mix, now),
  donkey: (mix, now) => cues.lose(mix, now),
  pop: (mix, now) => tone(mix, now, { from: 500, to: 900, length: 0.08, level: 0.1 }),
  coin: (mix, now) => {
    tone(mix, now, { type: 'triangle', from: 1320, length: 0.1, level: 0.1 });
    tone(mix, now, { type: 'triangle', from: 1760, at: 0.07, length: 0.25, level: 0.1 });
  },
  open: (mix, now) => tone(mix, now, { from: 520, to: 780, length: 0.1, level: 0.07 }),
  close: (mix, now) => tone(mix, now, { from: 780, to: 520, length: 0.08, level: 0.07 }),
  // A card slammed on the felt: a short thump with a paper crack.
  impact: (mix, now) => {
    tone(mix, now, { from: 160, to: 60, length: 0.16, level: 0.34 });
    hiss(mix, now, { length: 0.07, level: 0.3, from: 2800, q: 0.8 });
  },
  // The trick is won and swept away: a metallic clash over a whoosh.
  clash: (mix, now) => {
    const out = echo(mix, 0.07, 0.25);
    tone(mix, now, { type: 'square', from: 1560, to: 1500, length: 0.18, level: 0.07 }, out);
    tone(mix, now, { type: 'square', from: 2340, to: 2250, at: 0.01, length: 0.14, level: 0.05 }, out);
    hiss(mix, now, { length: 0.28, level: 0.28, filter: 'highpass', from: 3500, to: 1200, q: 0.6 }, out);
    hiss(mix, now, { at: 0.08, length: 0.3, level: 0.22, from: 600, to: 3000, q: 0.7 });
  },
};

/** The original pack's file for a cue, where it has one. Cues without a file stay synthesized. */
const files: Partial<Record<SoundCue, () => SampleName>> = {
  deal: () => variant('card-deal', 3),
  'play-card': () => variant('card-slam', 3),
  impact: () => variant('card-slam', 3),
  clash: () => 'trick-sweep',
  strike: () => 'strike',
  escape: () => 'escape',
  'your-turn': () => 'turn-yours',
  tick: () => 'turn-tick',
  lift: () => 'card-pickup',
  invalid: () => 'card-invalid',
  fanfare: () => 'mvp-fanfare',
  crown: () => 'crown',
  donkey: () => 'donkey-reveal',
  pop: () => 'emote-pop',
  coin: () => 'coin',
  open: () => 'ui-open',
  close: () => 'ui-close',
  error: () => 'error',
  tap: () => 'ui-tap',
  select: () => 'ui-tap',
};

/** Plays a cue now. Silent before the first touch, while hidden, or with effects off. */
export function playSound(cue: SoundCue) {
  const mix = liveMixer();
  if (!mix) return;
  const file = files[cue];
  // The result stingers are the moment: the menu theme stays under them.
  if (cue === 'fanfare' || cue === 'crown' || cue === 'donkey') duckMusic(3.5, 0.25);
  // The synthesized cue covers a file that is still loading or that this browser cannot play.
  if (file && playSample(mix, file())) return;
  cues[cue](mix, mix.context.currentTime + 0.005);
}

/** The hum under a dragged card. */
export const dragHum = holdHum;
