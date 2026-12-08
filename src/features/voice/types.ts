/** Another player in a voice channel. `session` changes each time they join. */
export type VoicePeer = { player_id: string; name: string; session: string };
export type VoiceServer = { urls: string[]; username?: string | null; credential?: string | null };
export type VoiceJoined = { session: string; peers: VoicePeer[]; ice_servers: VoiceServer[]; relay_only: boolean };
export type SignalKind = 'offer' | 'answer' | 'candidate';
export type VoiceSignal = {
  id: string; from_id: string; from_session: string; link: string; kind: SignalKind; data: string;
};
export type VoiceUpdate = { peers: VoicePeer[]; signals: VoiceSignal[]; next_after: string | null };

export type MemberState = 'connecting' | 'connected' | 'failed';
export type VoiceMember = { id: string; name: string; state: MemberState; muted: boolean };
export type VoiceStatus = 'off' | 'joining' | 'on';
export type VoiceSnapshot = {
  status: VoiceStatus;
  micOn: boolean;
  /** While on: the people being connected. */
  members: VoiceMember[];
  /** While off: who is already talking. */
  talking: string[];
  /** The browser refused to start sound until the player taps. */
  needsTap: boolean;
  /** The device paused the microphone (another app or a call took it). */
  micPaused: boolean;
  message: string;
};
