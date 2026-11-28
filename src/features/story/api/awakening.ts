import { request } from '../../../shared/api/http';
import type { AwakeningPath, AwakeningProgress, PendingReward } from '../types';
import { seasonPath } from './paths';

export const loadAwakeningPath = (seasonId: string, token: string) =>
  request<AwakeningPath>(seasonPath(seasonId) + '/awakening/path', token);
export const loadPendingAwakening = (token: string) =>
  request<PendingReward | null>('/story/awakening/pending', token);
export const awaken = (seasonId: string, token: string) =>
  request<AwakeningProgress>(seasonPath(seasonId) + '/awakening', token, {});
