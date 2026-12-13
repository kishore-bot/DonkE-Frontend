import { describe, expect, test } from 'bun:test';
import { EMOTE_VOICE_GAP, emoteMoment, emoteVoiceDue, seatSlot, strikeTint } from '../src/features/table/helpers/stage';

describe('stadium layout', () => {
  test('the player sits at the bottom and opponents spread across the top arc', () => {
    expect(seatSlot(0, 4).card.y).toBeGreaterThan(65);
    const [left, top, right] = [1, 2, 3].map(relative => seatSlot(relative, 4));
    expect(left!.chip.x).toBeLessThan(top!.chip.x);
    expect(top!.chip.x).toBeLessThan(right!.chip.x);
    expect(top!.chip.x).toBe(50);
    // Chips stay on the screen, and each card lies between its chip and the middle.
    for (const slot of [left!, top!, right!]) {
      expect(slot.chip.x).toBeGreaterThan(8);
      expect(slot.chip.x).toBeLessThan(92);
      expect(Math.abs(slot.card.x - 50)).toBeLessThanOrEqual(Math.abs(slot.chip.x - 50));
    }
  });
  test('one opponent sits straight across and two spread either side', () => {
    expect(seatSlot(1, 2).chip.x).toBe(50);
    const [a, b] = [1, 2].map(relative => seatSlot(relative, 3));
    expect(a!.chip.x + b!.chip.x).toBe(100);
  });
});

describe('table actions', () => {
  test('emotes map to character lines that never cut across the announcer', () => {
    for (const sku of ['gg', 'fire', 'cry', 'think', 'donkey-laugh:emote', 'tier:season:25:emote']) {
      expect(['mvp', 'donkey']).not.toContain(emoteMoment(sku));
    }
    expect(emoteMoment('fire')).toBe('strike-you');
    expect(emoteMoment('donkey-cry:emote')).toBe('struck');
    expect(emoteMoment('clap')).toBe('escape');
  });
  test('voice lines for emotes are throttled', () => {
    expect(emoteVoiceDue(10_000, 9_000)).toBe(false);
    expect(emoteVoiceDue(9_000 + EMOTE_VOICE_GAP, 9_000)).toBe(true);
  });
  test('a strike is cut in its striker’s colour', () => {
    expect(strikeTint('yuno')).toBe('#5be3c3');
    expect(strikeTint('heart-flame', 'Spades')).toBe('#ff5a64');
    expect(strikeTint(undefined, 'Clubs')).toBe('#41dba4');
    expect(strikeTint(null)).toBe('#ff4a4a');
  });
});
