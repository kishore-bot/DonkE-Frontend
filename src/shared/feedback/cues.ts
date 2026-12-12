import { announce, type AnnouncerLine } from '../audio/announcer';
import { playSound, type SoundCue } from '../audio/sfx';
import { haptic, type HapticKind } from './haptics';

/** A moment in a match. Each one is heard, felt and sometimes announced together. */
export type GameCue =
  | 'match-start' | 'your-turn' | 'play-card' | 'card' | 'discard' | 'strike'
  | 'pickup-you' | 'last-card' | 'escape-you' | 'escape-other'
  | 'win' | 'donkey-you' | 'donkey-other' | 'all-safe' | 'error' | 'warning' | 'impact' | 'clash' | 'lift' | 'invalid';

const moments: Record<GameCue, { sound?: SoundCue; feel?: HapticKind; say?: AnnouncerLine }> = {
  'match-start': { sound: 'deal', say: 'match-start' },
  'your-turn': { sound: 'your-turn', feel: 'your-turn', say: 'your-turn' },
  'play-card': { sound: 'play-card', feel: 'play-card' },
  card: { sound: 'card' },
  impact: { sound: 'impact', feel: 'card' },
  clash: { sound: 'clash', feel: 'confirm' },
  lift: { sound: 'lift' },
  invalid: { sound: 'invalid', feel: 'error' },
  discard: { sound: 'discard' },
  strike: { sound: 'strike', feel: 'strike', say: 'strike' },
  'pickup-you': { sound: 'pickup', feel: 'pickup', say: 'pickup-you' },
  'last-card': { sound: 'last-card', say: 'last-card' },
  'escape-you': { sound: 'escape', feel: 'escape', say: 'escape-you' },
  'escape-other': { sound: 'escape', say: 'escape-other' },
  win: { sound: 'win', feel: 'win', say: 'win' },
  'donkey-you': { sound: 'lose', feel: 'lose', say: 'donkey-you' },
  'donkey-other': { sound: 'win', feel: 'win', say: 'donkey-other' },
  'all-safe': { sound: 'win', feel: 'win', say: 'all-safe' },
  error: { sound: 'error', feel: 'error' },
  warning: { sound: 'tick', feel: 'warning', say: 'ten-seconds' },
};

/** Lines said at most this often, so the announcer stays a treat, not a chore. */
const sayEvery: Partial<Record<GameCue, number>> = { 'your-turn': 25_000, strike: 6_000, 'escape-other': 8_000, 'last-card': 15_000 };
const lastSaid = new Map<GameCue, number>();

export function cue(name: GameCue, { silent = false }: { silent?: boolean } = {}) {
  const moment = moments[name];
  if (moment.sound) playSound(moment.sound);
  if (moment.feel) haptic(moment.feel);
  if (!moment.say || silent) return;
  const now = performance.now();
  const gap = sayEvery[name];
  if (gap && now - (lastSaid.get(name) ?? -Infinity) < gap) return;
  if (announce(moment.say) || !gap) lastSaid.set(name, now);
}
