import { isStoryRoute } from '../../../domain/story';
import { isRecord } from '../../../shared/api/http';
import { isSceneEmote } from '../../../shared/schemas/emote';
import type { Character, EmoteOptions, Manifest } from '../types';

export function isCharacter(value: unknown): value is Character {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && typeof value.title === 'string'
    && (value.stage_theme === 'crimson' || value.stage_theme === 'tempest')
    && (value.free === undefined || typeof value.free === 'boolean')
    && typeof value.model_url === 'string'
    && /^\/models\/[a-z0-9_-]+\.glb$/i.test(value.model_url);
}

export function decodeManifest(value: unknown): Manifest | null {
  if (value === null) return null;
  if (isRecord(value)
    && typeof value.season_id === 'string'
    && typeof value.pack_key === 'string'
    && typeof value.starts_at === 'string'
    && typeof value.ends_at === 'string'
    && Date.parse(value.starts_at) < Date.parse(value.ends_at)
    && isRecord(value.pack)
    && typeof value.pack.anime_id === 'string'
    && typeof value.pack.title === 'string'
    && typeof value.pack.description === 'string'
    && Array.isArray(value.pack.cast)
    && value.pack.cast.length > 0
    && value.pack.cast.every(isCharacter)
    && (value.pack.routes === undefined || (Array.isArray(value.pack.routes) && value.pack.routes.every(isStoryRoute)))
    && new Set(value.pack.cast.map(item => item.id)).size === value.pack.cast.length) {
    return value as Manifest;
  }
  throw new Error('The season data could not be read.');
}

export function decodeCharacterSelection(result: unknown): string | null {
  if (isRecord(result) && (typeof result.character_id === 'string' || result.character_id === null)) {
    return result.character_id;
  }
  throw new Error('The character selection could not be read.');
}

export function decodeEmotes(raw: unknown): EmoteOptions {
  if (!isRecord(raw) || !isSceneEmote(raw.selected) || !Array.isArray(raw.options)
    || !raw.options.every(isSceneEmote)) throw new Error('Could not read the season emotes.');
  return { selected: raw.selected, options: raw.options };
}
