import { feel, subscribeFeel } from '../feedback/preferences';

/** One audio graph for the whole app: effects, music and voice each have a bus. */
export type Mixer = {
  context: AudioContext;
  effects: GainNode;
  music: GainNode;
  voice: GainNode;
};

let mixer: Mixer | undefined;
let unlocked = false;
const MUSIC_LEVEL = 0.32;
const VOICE_LEVEL = 1;
const EFFECTS_LEVEL = 0.75;

/** The audio graph, created on first use. Undefined where Web Audio is missing. */
export function getMixer(): Mixer | undefined {
  if (mixer) return mixer;
  const Context = typeof window === 'undefined' ? undefined : window.AudioContext;
  if (!Context) return undefined;
  const context = new Context({ latencyHint: 'interactive' });
  // A gentle limiter keeps stacked cues from clipping on phone speakers.
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 6;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;
  const master = context.createGain();
  master.connect(limiter).connect(context.destination);
  const bus = () => { const gain = context.createGain(); gain.connect(master); return gain; };
  mixer = { context, effects: bus(), music: bus(), voice: bus() };
  const apply = () => {
    const settings = feel();
    const now = context.currentTime;
    master.gain.setTargetAtTime(settings.volume, now, 0.05);
    mixer!.effects.gain.setTargetAtTime(settings.effects ? EFFECTS_LEVEL : 0, now, 0.05);
    mixer!.voice.gain.setTargetAtTime(settings.voice ? VOICE_LEVEL : 0, now, 0.05);
    mixer!.music.gain.cancelScheduledValues(now);
    mixer!.music.gain.setTargetAtTime(settings.music ? MUSIC_LEVEL : 0, now, 0.3);
  };
  apply();
  subscribeFeel(apply);
  return mixer;
}

/** A running context, only after the player has touched the page (browser autoplay rules). */
export function liveMixer(): Mixer | undefined {
  if (!unlocked || document.hidden) return undefined;
  const current = getMixer();
  return current?.context.state === 'running' ? current : undefined;
}

/** Lowers the music for a moment so a voice line or stinger stands out. */
export function duckMusic(seconds: number, level = 0.35) {
  const current = liveMixer();
  if (!current || !feel().music) return;
  const gain = current.music.gain;
  const now = current.context.currentTime;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(MUSIC_LEVEL * level, now, 0.04);
  gain.setTargetAtTime(MUSIC_LEVEL, now + seconds, 0.4);
}

const listeners = new Set<() => void>();
/** Runs once audio is allowed to play: after the first touch or key press. */
export function onAudioUnlocked(listener: () => void) {
  if (unlocked) listener();
  else listeners.add(listener);
}

/** Starts the audio context. Browsers allow it only after the player has touched the page. */
export function unlockAudio() {
  const current = getMixer();
  if (!current) return;
  void current.context.resume().then(() => {
    if (unlocked) return;
    unlocked = true;
    for (const listener of listeners) listener();
    listeners.clear();
  }).catch(() => {});
}

/**
 * Resumes audio on the first gesture and pauses it while the page is hidden
 * (a locked phone or another tab), so nothing plays in the background.
 */
export function installAudio() {
  if (typeof window === 'undefined' || !window.AudioContext) return () => {};
  const unlock = unlockAudio;
  const visibility = () => {
    if (!mixer) return;
    if (document.hidden) void mixer.context.suspend().catch(() => {});
    else if (unlocked) void mixer.context.resume().catch(() => {});
  };
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('visibilitychange', visibility);
  return () => {
    window.removeEventListener('pointerdown', unlock, { capture: true });
    window.removeEventListener('keydown', unlock, { capture: true });
    document.removeEventListener('visibilitychange', visibility);
  };
}
