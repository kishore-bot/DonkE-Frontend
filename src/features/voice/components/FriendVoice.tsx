import { friendVoiceChannel } from '../api/voice';
import { useVoiceCall } from '../hooks/useVoiceCall';
import { VoiceChat } from './VoiceChat';

/** A private call with one friend. It ends when their chat closes. */
export function FriendVoice({ friendId, token }: { friendId: string; token: string }) {
  const voice = useVoiceCall(friendVoiceChannel(friendId), token);
  return <VoiceChat voice={voice} hint="To talk, you both open this chat and tap Join voice." />;
}
