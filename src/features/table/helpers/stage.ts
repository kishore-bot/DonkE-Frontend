import type { VoiceMoment } from '../../../shared/audio/announcer';
import type { Card } from '../../../domain/match';

/** A point on the battlefield, in percent of its width and height. */
export type Spot = { x: number; y: number };
export type SeatSlot = {
  /** Where the seat's avatar chip sits, on the arc along the top of the table. */
  chip: Spot;
  /** Where the seat's played card lies on the table. */
  card: Spot;
  /** The card's tilt, in degrees. */
  rot: number;
};

/** Where the player's own chip sits. */
export const OWN_CHIP: Spot = { x: 14, y: 93 };

/**
 * The stadium layout. The player sits at the bottom; the other seats spread
 * left to right along the top arc, each with a chip on the rim and a card
 * slot between the rim and the middle. `relative` is the seat's distance from
 * the player, going round the table (0 is the player).
 */
export function seatSlot(relative: number, total: number): SeatSlot {
  if (relative <= 0 || total < 2) return { chip: OWN_CHIP, card: { x: 50, y: 75 }, rot: -2 };
  const others = total - 1;
  const index = relative - 1;
  const t = others === 1 ? 0.5 : others === 2 ? [0.22, 0.78][index]! : 0.04 + (0.92 * index) / (others - 1);
  const cos = Math.cos(Math.PI * t);
  const sin = Math.sin(Math.PI * t);
  const card = { x: round(50 - 30 * cos), y: round(52 - 24 * sin) };
  return {
    chip: { x: round(50 - 37 * cos), y: round(3 + 14 * (1 - sin)) },
    card,
    rot: round((card.x - 50) * 0.3 + (relative % 2 ? 2 : -2)),
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

const suitTint: Record<Card['suit'], string> = { Spades: '#8fa6ff', Hearts: '#ff5f7e', Diamonds: '#ffab4d', Clubs: '#41dba4' };
const characterTints: Record<string, string> = {
  'spade-shadow': '#9a8cff', 'heart-flame': '#ff5a64', 'diamond-crystal': '#7fd8ff', 'club-thorn': '#4fe39a',
  asta: '#ff6a45', yuno: '#5be3c3', noelle: '#5fb8ff', yami: '#b886ff', luck: '#ffe14d',
};

/** The colour of a striker's power: their character's, else the suit of the card they played, else a blade red. */
export function strikeTint(characterId?: string | null, suit?: Card['suit']) {
  return (characterId && characterTints[characterId]) || (suit && suitTint[suit]) || '#ff4a4a';
}

/**
 * The character line that fits an emote. Never the "mvp" or "donkey" lines:
 * they cut across the announcer, which a chatty table would do all night.
 */
export function emoteMoment(sku: string): VoiceMoment {
  const name = /^donkey-([a-z]+):emote$/.exec(sku)?.[1] ?? sku;
  if (['fire', 'angry'].includes(name)) return 'strike-you';
  if (['cry', 'shock', 'sleep'].includes(name)) return 'struck';
  if (['think'].includes(name)) return 'your-turn';
  return 'escape';
}

/** Voice lines for emotes come at most this often (ms), so emote spam is not speech spam. */
export const EMOTE_VOICE_GAP = 3000;
export function emoteVoiceDue(now: number, last: number) {
  return now - last >= EMOTE_VOICE_GAP;
}
