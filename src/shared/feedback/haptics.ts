import { feel } from './preferences';

export type HapticKind =
  | 'tap' | 'select' | 'confirm' | 'card' | 'play-card' | 'your-turn'
  | 'strike' | 'pickup' | 'escape' | 'win' | 'lose' | 'error' | 'warning';

/** Vibration patterns in milliseconds: on, off, on… Short and distinct by moment. */
export const hapticPatterns: Record<HapticKind, number | number[]> = {
  tap: 8,
  select: 6,
  card: 6,
  confirm: [12, 35, 16],
  'play-card': [10, 24, 18],
  'your-turn': [18, 70, 18],
  strike: [28, 36, 70],
  pickup: [60, 40, 90],
  escape: [14, 40, 14, 40, 30],
  win: [20, 50, 20, 50, 70],
  lose: [90, 70, 140],
  error: [40, 50, 40],
  warning: [24, 100, 24],
};

/**
 * Vibrates for a moment. Android browsers support this; iOS Safari has no
 * Vibration API, so there the visual and sound feedback carry the moment.
 */
export function haptic(kind: HapticKind) {
  if (!feel().haptics || document.hidden) return;
  try { navigator.vibrate?.(hapticPatterns[kind]); }
  catch { /* Some browsers throw before the first user gesture. */ }
}
