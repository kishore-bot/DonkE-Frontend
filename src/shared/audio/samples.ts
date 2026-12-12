import { asset } from '../helpers/asset';
import { lightNetwork } from '../helpers/network';
import { getMixer, liveMixer, onAudioUnlocked, type Mixer } from './engine';

/**
 * The original sound pack (public/audio/sfx, see donke-art/sfx/README.md),
 * fetched lazily and decoded on first use. Every cue still has its synthesized
 * twin in sfx.ts, which plays whenever a file is not decoded yet or the browser
 * cannot play it, so the table is never silent. One-shots ship as Opus with an
 * MP3 fallback; the loops are Opus only (an MP3 loop would click at the seam).
 */
export type SampleName =
  | 'card-deal-1' | 'card-deal-2' | 'card-deal-3' | 'card-pickup' | 'card-drag-loop'
  | 'card-slam-1' | 'card-slam-2' | 'card-slam-3' | 'card-invalid' | 'strike' | 'trick-sweep'
  | 'escape' | 'turn-yours' | 'turn-tick' | 'donkey-reveal' | 'mvp-fanfare' | 'crown'
  | 'ui-tap' | 'ui-open' | 'ui-close' | 'emote-pop' | 'coin' | 'error'
  | 'ambience-battle' | 'music-menu-loop';

/** What each sample set holds. Sets are fetched together, on a good connection only. */
export const sampleSets = {
  ui: ['ui-tap', 'ui-open', 'ui-close', 'emote-pop', 'coin', 'error'],
  table: [
    'card-deal-1', 'card-deal-2', 'card-deal-3', 'card-pickup', 'card-drag-loop', 'card-slam-1', 'card-slam-2',
    'card-slam-3', 'card-invalid', 'strike', 'trick-sweep', 'escape', 'turn-yours', 'turn-tick', 'ambience-battle',
  ],
  result: ['donkey-reveal', 'mvp-fanfare', 'crown'],
} as const satisfies Record<string, readonly SampleName[]>;

const LOOPS = new Set<SampleName>(['card-drag-loop', 'ambience-battle', 'music-menu-loop']);
/** Per-sample level: the pack is mastered flat at -16 LUFS, so the mix is set here. */
const LEVEL: Partial<Record<SampleName, number>> = {
  'ui-tap': 0.5, 'ui-open': 0.45, 'ui-close': 0.45, 'emote-pop': 0.6, coin: 0.55, error: 0.5, 'turn-tick': 0.45,
  'card-deal-1': 0.45, 'card-deal-2': 0.45, 'card-deal-3': 0.45, 'card-pickup': 0.5, 'card-invalid': 0.6,
  'card-slam-1': 0.7, 'card-slam-2': 0.7, 'card-slam-3': 0.7, strike: 0.8, 'trick-sweep': 0.6, escape: 0.6,
  'turn-yours': 0.55, 'donkey-reveal': 0.8, 'mvp-fanfare': 0.7, crown: 0.6,
};

const decoded = new Map<SampleName, AudioBuffer>();
const bytes = new Map<SampleName, Promise<ArrayBuffer | undefined>>();
const decoding = new Map<SampleName, Promise<AudioBuffer | undefined>>();

let opus: boolean | undefined;
const canOpus = () => opus ??= typeof Audio !== 'undefined' && new Audio().canPlayType('audio/ogg; codecs=opus') !== '';

function url(name: SampleName) {
  return asset('/audio/sfx/' + name + (LOOPS.has(name) || canOpus() ? '.ogg' : '.mp3'));
}

function fetchBytes(name: SampleName) {
  let pending = bytes.get(name);
  if (!pending) {
    pending = fetch(url(name))
      .then(response => response.ok ? response.arrayBuffer() : undefined)
      .catch(() => undefined)
      .then(data => { if (!data) bytes.delete(name); return data; });
    bytes.set(name, pending);
  }
  return pending;
}

/** Fetches and decodes one sample. Resolves to undefined where it cannot play. */
export function loadSample(name: SampleName): Promise<AudioBuffer | undefined> {
  const ready = decoded.get(name);
  if (ready) return Promise.resolve(ready);
  let pending = decoding.get(name);
  if (!pending) {
    // Safari has no Opus loops without Ogg support: those stay on the synthesized music.
    if (LOOPS.has(name) && !canOpus()) return Promise.resolve(undefined);
    pending = fetchBytes(name).then(async data => {
      const mix = getMixer();
      if (!data || !mix) return undefined;
      // decodeAudioData detaches its input, so a copy keeps a retry possible.
      const buffer = await mix.context.decodeAudioData(data.slice(0));
      decoded.set(name, buffer);
      return buffer;
    }).catch(() => undefined).finally(() => decoding.delete(name));
    decoding.set(name, pending);
  }
  return pending;
}

/**
 * Warms a set once audio is unlocked: the files are fetched at once and decoded
 * when idle. Skipped on a slow or save-data connection; those cues load on first
 * use instead and the synthesized twin covers the gap.
 */
export function preloadSamples(set: keyof typeof sampleSets) {
  if (lightNetwork()) return;
  const names: readonly SampleName[] = sampleSets[set];
  for (const name of names) void fetchBytes(name);
  onAudioUnlocked(() => {
    const warm = () => { for (const name of names) void loadSample(name); };
    const idle = (window as Partial<Window>).requestIdleCallback;
    if (idle) idle.call(window, warm, { timeout: 2500 });
    else globalThis.setTimeout(warm, 600);
  });
}

const lastVariant = new Map<string, number>();
/** One of a numbered family, never the same twice in a row. */
export function variant(base: string, count: number): SampleName {
  const last = lastVariant.get(base) ?? 0;
  let next = 1 + Math.floor(Math.random() * count);
  if (next === last) next = (next % count) + 1;
  lastVariant.set(base, next);
  return (base + '-' + next) as SampleName;
}

/**
 * Plays a decoded one-shot on the effects bus. False means it is not ready (the
 * load is started for next time) and the caller should play the synthesized cue.
 */
export function playSample(mix: Mixer, name: SampleName, rate = 1): boolean {
  const buffer = decoded.get(name);
  if (!buffer) { void loadSample(name); return false; }
  const source = mix.context.createBufferSource();
  const gain = mix.context.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.value = LEVEL[name] ?? 0.6;
  source.connect(gain).connect(mix.effects);
  source.onended = () => { source.disconnect(); gain.disconnect(); };
  source.start();
  return true;
}

export type Loop = { stop: (seconds?: number) => void };

/**
 * Starts a seamless loop on a bus with a fade in. `stop` fades it out and frees
 * the nodes. Returns undefined if the file is not decoded.
 */
export function startLoop(mix: Mixer, name: SampleName, bus: AudioNode, level: number, fade = 1): Loop | undefined {
  const buffer = decoded.get(name);
  if (!buffer) return undefined;
  const { context } = mix;
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.linearRampToValueAtTime(level, context.currentTime + fade);
  source.connect(gain).connect(bus);
  source.start();
  let stopped = false;
  return {
    stop(seconds = 0.5) {
      if (stopped) return;
      stopped = true;
      const now = context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + seconds);
      source.stop(now + seconds + 0.05);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
    },
  };
}

let hum: Loop | undefined;
let humWanted = false;
/** The magical hum while a card is dragged. Safe to call repeatedly. */
export function holdHum(on: boolean) {
  humWanted = on;
  if (!on) { hum?.stop(0.12); hum = undefined; return; }
  if (hum) return;
  const mix = liveMixer();
  if (!mix) return;
  const begin = (current: Mixer) => {
    if (!humWanted || hum) return;
    hum = startLoop(current, 'card-drag-loop', current.effects, 0.22, 0.12);
  };
  if (decoded.has('card-drag-loop')) begin(mix);
  else void loadSample('card-drag-loop').then(() => { const current = liveMixer(); if (current) begin(current); });
}
