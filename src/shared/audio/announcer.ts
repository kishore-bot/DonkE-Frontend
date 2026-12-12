import { feel } from '../feedback/preferences';
import { asset } from '../helpers/asset';
import { duckMusic, liveMixer, onAudioUnlocked } from './engine';

/**
 * The table announcer: short original lines rendered once with TTS
 * (scripts/generate_announcer.py in the backend) and shipped as Opus files,
 * so they start instantly and cost nothing per match.
 */
export type AnnouncerLine =
  | 'match-start' | 'your-turn' | 'strike' | 'pickup-you' | 'last-card'
  | 'escape-you' | 'escape-other' | 'ten-seconds' | 'win' | 'donkey-you'
  | 'donkey-other' | 'all-safe' | 'rematch';

const files: Record<AnnouncerLine, string[]> = {
  'match-start': ['match-start'],
  'your-turn': ['your-turn'],
  strike: ['strike-1-v2', 'strike-2-v2', 'strike-3-v2'],
  'pickup-you': ['pickup-you'],
  'last-card': ['last-card'],
  'escape-you': ['escape-you'],
  'escape-other': ['escape-other'],
  'ten-seconds': ['ten-seconds'],
  win: ['win'],
  'donkey-you': ['donkey-you'],
  'donkey-other': ['donkey-other'],
  'all-safe': ['all-safe'],
  rematch: ['rematch'],
};
/** Lines that may interrupt the queue: the end of a match matters more. */
const urgent = new Set<AnnouncerLine>(['win', 'donkey-you', 'donkey-other', 'all-safe', 'pickup-you', 'escape-you']);
const buffers = new Map<string, Promise<AudioBuffer | undefined>>();
let speaking: AudioBufferSourceNode | undefined;
let busyUntil = 0;

function load(name: string) {
  let pending = buffers.get(name);
  if (!pending) {
    pending = fetch(asset('/audio/announcer/' + name + '.ogg'))
      .then(response => response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status))))
      .then(data => liveMixer()?.context.decodeAudioData(data))
      // A browser without Opus support, or offline: the table stays silent.
      .catch(() => { buffers.delete(name); return undefined; });
    buffers.set(name, pending);
  }
  return pending;
}

/** Fetches the common lines after the first touch, while the player is still on the menus. */
export function preloadAnnouncer() {
  onAudioUnlocked(() => {
    const warm = () => { for (const name of ['your-turn', 'strike-1-v2', 'match-start', 'escape-you']) void load(name); };
    const idle = (window as Partial<Window>).requestIdleCallback;
    if (idle) idle.call(window, warm, { timeout: 3000 });
    else globalThis.setTimeout(warm, 1200);
  });
}

/** Says a line unless another is still playing. Urgent lines cut in. */
export function announce(line: AnnouncerLine, retried = false): boolean {
  const mix = liveMixer();
  if (!feel().voice) return false;
  if (!mix) {
    if (retried) return false;
    // Audio is not unlocked yet (no touch since the page loaded, or its code is still arriving): say it as soon as it is, if still fresh.
    const asked = performance.now();
    onAudioUnlocked(() => { if (performance.now() - asked < 4000) announce(line, true); });
    return false;
  }
  const now = mix.context.currentTime;
  if (now < busyUntil && !urgent.has(line)) return false;
  const choices = files[line];
  const name = choices[Math.floor(Math.random() * choices.length)]!;
  busyUntil = now + 0.3;
  void load(name).then(buffer => {
    const current = liveMixer();
    if (!buffer || !current) return;
    speaking?.stop();
    const source = current.context.createBufferSource();
    source.buffer = buffer;
    source.connect(current.voice);
    source.start();
    speaking = source;
    busyUntil = current.context.currentTime + buffer.duration;
    duckMusic(buffer.duration + 0.2);
    source.onended = () => { if (speaking === source) speaking = undefined; };
  });
  return true;
}
