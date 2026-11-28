import { request } from '../../../shared/api/http';
import { decodeCharacterSelection, decodeEmotes, decodeManifest } from '../schemas/season';

export async function loadManifest() {
  return decodeManifest(await request<unknown>('/seasons/active/manifest'));
}

export async function characterSelection(seasonId: string, token: string, characterId?: string) {
  const path = '/seasons/' + encodeURIComponent(seasonId) + '/me/character';
  return decodeCharacterSelection(await (characterId === undefined
    ? request<unknown>(path, token)
    : request<unknown>(path, token, { character_id: characterId }, 'PUT')));
}

const emotePath = (season: string) => '/seasons/' + encodeURIComponent(season) + '/me/emote';
export const loadEmotes = async (season: string, token: string) =>
  decodeEmotes(await request<unknown>(emotePath(season), token));
export const saveEmote = async (season: string, token: string, sku: string | null) =>
  decodeEmotes(await request<unknown>(emotePath(season), token, { sku }, 'PUT'));
