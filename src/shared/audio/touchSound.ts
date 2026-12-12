import { playSound } from './sfx';

/** The control sounds. A control picks one with `data-touch-sound`, or `off` for none. */
export type TouchCue = 'tap' | 'select' | 'confirm' | 'card' | 'play-card' | 'coin';

export function touchCueFor(target: EventTarget | null, event: 'click' | 'change'): TouchCue | undefined {
  if (!(target instanceof Element) || target.closest('[data-touch-sound="off"], [inert], [aria-disabled="true"]')) return;
  const control = event === 'click'
    ? target.closest('button, a[href], summary')
    : target.closest('select, input[type="radio"], input[type="checkbox"]');
  if (!control || control.matches(':disabled')) return;
  const cue = control.getAttribute('data-touch-sound');
  if (cue === 'card' || cue === 'play-card' || cue === 'coin' || cue === 'confirm' || cue === 'select') return cue;
  if (control instanceof HTMLButtonElement && control.type === 'submit' && control.form) return 'confirm';
  if (event === 'change' || control.hasAttribute('aria-pressed') || control.hasAttribute('aria-current')) return 'select';
  return 'tap';
}

/** One listener on the app frame gives every control its sound. */
export function playControlSound(event: Event, kind: 'click' | 'change') {
  if (!event.isTrusted) return;
  const cue = touchCueFor(event.target, kind);
  if (cue) playSound(cue);
}
