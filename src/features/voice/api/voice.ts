import { request } from '../../../shared/api/http';
import type { SignalKind, VoiceJoined, VoicePeer, VoiceUpdate } from '../types';

export const matchVoiceChannel = (gameId: string) => 'match:' + encodeURIComponent(gameId);
export const friendVoiceChannel = (friendId: string) => 'friend:' + encodeURIComponent(friendId);

const path = (channel: string) => '/voice-chat/' + channel;

export const viewVoice = (channel: string, token: string) =>
  request<{ peers: VoicePeer[] }>(path(channel), token);
export const joinVoice = (channel: string, token: string) =>
  request<VoiceJoined>(path(channel), token, undefined, 'POST');
export const pollVoice = (channel: string, token: string, session: string, after: string | null) =>
  request<VoiceUpdate>(path(channel) + '/poll', token, { session, after });
export const sendVoiceSignal = (channel: string, token: string, signal: {
  session: string; to_id: string; to_session: string; link: string; kind: SignalKind; data: string;
}) => request<void>(path(channel) + '/signals', token, signal);
export const leaveVoice = (channel: string, token: string, session: string) =>
  request<void>(path(channel) + '?session=' + encodeURIComponent(session), token, undefined, 'DELETE');
