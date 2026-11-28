import type { SceneEmote } from '../../domain/emotes';
import { isRecord } from '../api/http';

export function isSceneEmote(raw: unknown): raw is SceneEmote {
  return isRecord(raw) && (raw.sku === null || typeof raw.sku === 'string')
    && typeof raw.title === 'string'
    && (raw.motion === 'resolve' || raw.motion === 'salute' || raw.motion === 'flourish');
}
