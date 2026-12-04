import { asset } from '../helpers/asset';
import { touchClips } from './touchPack';

export type TouchCue = 'tap' | 'select' | 'confirm' | 'card' | 'play-card';
const preferenceKey = 'donke.touch-sounds';
let player: HTMLAudioElement | undefined;

export const touchSoundAvailable = Object.values(touchClips).some(Boolean);

export function touchSoundEnabled() {
  try { return localStorage.getItem(preferenceKey) === 'on'; }
  catch { return false; }
}

export function setTouchSoundEnabled(enabled: boolean) {
  try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); }
  catch { return false; }
  if (!enabled) player?.pause();
  return true;
}

export function playTouchSound(cue: TouchCue) {
  const clip = touchClips[cue];
  if (!clip || document.hidden || !touchSoundEnabled()) return;
  const source = asset(clip);
  player ??= new Audio();
  player.pause();
  player.volume = 0.3;
  if (player.getAttribute('src') === source) player.currentTime = 0;
  else player.src = source;
  void player.play().catch(() => {});
}

export function touchCueFor(target: EventTarget | null, event: 'click' | 'change'): TouchCue | undefined {
  if (!(target instanceof Element) || target.closest('[data-touch-sound="off"], [inert], [aria-disabled="true"]')) return;
  const control = event === 'click'
    ? target.closest('button, a[href], summary')
    : target.closest('select, input[type="radio"], input[type="checkbox"]');
  if (!control || control.matches(':disabled')) return;
  const cue = control.getAttribute('data-touch-sound');
  if (cue === 'card' || cue === 'play-card' || cue === 'confirm' || cue === 'select') return cue;
  if (control instanceof HTMLButtonElement && control.type === 'submit' && control.form) return 'confirm';
  if (event === 'change' || control.hasAttribute('aria-pressed') || control.hasAttribute('aria-current')) return 'select';
  return 'tap';
}

export function playControlSound(event: Event, kind: 'click' | 'change') {
  if (!touchSoundAvailable || !event.isTrusted) return;
  const cue = touchCueFor(event.target, kind);
  if (cue) playTouchSound(cue);
}
