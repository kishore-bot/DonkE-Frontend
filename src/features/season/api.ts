import { isStoryRoute, type StoryRoute } from '../../domain/match';
import type { SceneEmote } from '../../domain/emotes';
import { isSceneEmote } from '../../shared/emoteContract';
import { isRecord, request } from '../../shared/http';

export type Character = {
  id: string;
  name: string;
  title: string;
  stage_theme: 'crimson' | 'tempest';
  model_url: string;
};

type Manifest = {
  season_id: string;
  pack_key: string;
  starts_at: string;
  ends_at: string;
  pack: { anime_id: string; title: string; description: string; cast: Character[]; routes?: StoryRoute[] };
};

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isCharacter(value: unknown): value is Character {
  return record(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && typeof value.title === 'string'
    && (value.stage_theme === 'crimson' || value.stage_theme === 'tempest')
    && typeof value.model_url === 'string'
    && /^\/models\/[a-z0-9_-]+\.glb$/i.test(value.model_url);
}

export function decodeManifest(value: unknown): Manifest | null {
  if (value === null) return null;
  if (record(value)
    && typeof value.season_id === 'string'
    && typeof value.pack_key === 'string'
    && typeof value.starts_at === 'string'
    && typeof value.ends_at === 'string'
    && Date.parse(value.starts_at) < Date.parse(value.ends_at)
    && record(value.pack)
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

export async function loadManifest() {
  return decodeManifest(await request<unknown>('/seasons/active/manifest'));
}

export async function characterSelection(seasonId: string, token: string, characterId?: string) {
  const path = '/seasons/' + encodeURIComponent(seasonId) + '/me/character';
  const result = await (characterId === undefined
    ? request<unknown>(path, token)
    : request<unknown>(path, token, { character_id: characterId }, 'PUT'));
  if (record(result) && (typeof result.character_id === 'string' || result.character_id === null)) {
    return result.character_id;
  }
  throw new Error('The character selection could not be read.');
}

type EmoteLoadout = { selected: SceneEmote; options: SceneEmote[] };

function decodeEmotes(raw: unknown): EmoteLoadout {
  if (!isRecord(raw) || !isSceneEmote(raw.selected) || !Array.isArray(raw.options)
    || !raw.options.every(isSceneEmote)) throw new Error('Could not read the season emotes.');
  return { selected: raw.selected, options: raw.options };
}
const emotePath = (season: string) => '/seasons/' + encodeURIComponent(season) + '/me/emote';
export const loadEmotes = async (season: string, token: string) =>
  decodeEmotes(await request<unknown>(emotePath(season), token));
export const saveEmote = async (season: string, token: string, sku: string | null) =>
  decodeEmotes(await request<unknown>(emotePath(season), token, { sku }, 'PUT'));
