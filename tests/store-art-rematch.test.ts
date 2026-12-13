import { afterEach, describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { cosmeticEmoteLabel } from '../src/domain/eventEmotes';
import { donkeyEmoteArt, donkeyEmoteLabel, donkeyEmoteNames } from '../src/domain/emotes';
import { rematch } from '../src/features/online/api/rooms';
import { explainRematchError } from '../src/features/online/helpers/roomErrors';
import { ApiError } from '../src/shared/api/http';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

describe('store card backs and emotes', () => {
  test('each crest SKU maps to existing art in the card-back styles', () => {
    const css = readFileSync('src/features/progress/components/equipment.css', 'utf8');
    for (const suit of ['spade', 'heart', 'diamond', 'club']) {
      expect(css).toContain('[data-sku=cardback-crest-' + suit + '] { background-image: url(/art/cardbacks/' + suit + '-sm.webp)');
      expect(existsSync('public/art/cardbacks/' + suit + '-sm.webp')).toBe(true);
      expect(existsSync('public/art/cardbacks/' + suit + '.webp')).toBe(true);
    }
    // Old skins and the default keep their own rules.
    expect(css).toContain('.player-card-back:not([data-sku=monsoon_back]');
  });

  test('the eight Donkey emote SKUs map to images and labels; other emotes do not', () => {
    expect(donkeyEmoteNames).toHaveLength(8);
    for (const name of donkeyEmoteNames) {
      const sku = 'donkey-' + name + ':emote';
      expect(donkeyEmoteArt(sku)).toBe('/art/emotes/donkey-' + name + '.webp');
      expect(existsSync('public' + donkeyEmoteArt(sku))).toBe(true);
      expect(cosmeticEmoteLabel(sku)).toBe(donkeyEmoteLabel(sku)!);
    }
    for (const other of ['donkey-laugh', 'donkey-nope:emote', 'grimoire_fan:emote', 'gg', 'signature:asta:emote'])
      expect(donkeyEmoteArt(other)).toBeUndefined();
    expect(cosmeticEmoteLabel('grimoire_fan:emote')).toBe('Grimoire Fan');
  });
});

describe('rematch route', () => {
  const room = { id: 'r1', finals: false, host_id: 'p1', capacity: 4, seats: [], status: 'waiting' };
  const answer = (status: number, body: unknown) => {
    globalThis.fetch = (async () => Response.json(body, { status })) as unknown as typeof fetch;
  };
  const failing = (status: number, code: string) => answer(status, { error: { code, message: 'server words' } });

  test('posts without a body and returns the room', async () => {
    let seen: { url: string; init?: RequestInit } | undefined;
    globalThis.fetch = (async (url: string, init?: RequestInit) => { seen = { url, init }; return Response.json(room); }) as unknown as typeof fetch;
    expect(await rematch('tok', 'g 1')).toEqual(room as never);
    expect(seen?.url).toBe('/api/v1/games/g%201/rematch');
    expect(seen?.init?.method).toBe('POST');
    expect(seen?.init?.body).toBeUndefined();
  });

  test('explains 404, finals rules and a started rematch in plain English', async () => {
    failing(404, 'game_not_found');
    await expect(rematch('t', 'g')).rejects.toThrow('You were not at that match');
    failing(403, 'finalists_only');
    await expect(rematch('t', 'g')).rejects.toThrow('finals rules');
    failing(409, 'finals_closed');
    await expect(rematch('t', 'g')).rejects.toThrow('finals rules');
    failing(409, 'rematch_started');
    await expect(rematch('t', 'g')).rejects.toThrow('already started');
  });

  test('keeps the server message for other refusals and passes non-API errors through', () => {
    const busy = new ApiError('Leave your current room or queue first', 409, 'player_busy');
    expect(explainRematchError(busy)).toBe(busy);
    const down = new ApiError('Request failed (503)', 503, 'id_collision');
    expect(explainRematchError(down)).toBe(down);
    const odd = new Error('x');
    expect(explainRematchError(odd)).toBe(odd);
  });
});
