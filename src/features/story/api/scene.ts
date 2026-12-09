import { ApiError, isRecord, request } from '../../../shared/api/http';
import { isPackAsset } from '../../season/helpers/packAsset';
import type { Cue, CueMoment, SceneIdentity } from '../types';

/** An approved upload, or a season file from the media bucket. */
const isMediaUrl = (value: unknown): value is string =>
  typeof value === 'string' && (/^\/api\/v1\/story\/media\/[a-f0-9-]{36}$/i.test(value) || isPackAsset(value));

export async function loadCue(attempt: SceneIdentity, moment: CueMoment): Promise<Cue | null> {
  const path = '/story/cues/' + encodeURIComponent(attempt.pack_key) + '/' + encodeURIComponent(attempt.character.id) + '/' + moment;
  try {
    const cue = await request<{ caption?: unknown; audio_locale?: unknown; audio_url?: unknown }>(path);
    if (typeof cue?.caption !== 'string') throw new Error('The scene caption could not be read.');
    const audioLocale = cue.audio_locale === 'en' || cue.audio_locale === 'ja' ? cue.audio_locale : null;
    return { caption: cue.caption, audioLocale, audioUrl: audioLocale ? (isMediaUrl(cue.audio_url) ? cue.audio_url : '/api/v1' + path + '/audio/' + audioLocale) : null };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function loadPublishedModel(scene: SceneIdentity) {
  const path = '/story/scenes/' + encodeURIComponent(scene.pack_key) + '/' + encodeURIComponent(scene.character.id) + '/model';
  const result = await request<unknown>(path);
  return isRecord(result) && isMediaUrl(result.model_url) ? result.model_url : null;
}
