import { useEffect, useRef, useState } from 'react';
import { silent, VoiceCall } from '../helpers/voiceCall';

/** A voice channel for as long as the caller is on screen. The player joins with a tap. */
export function useVoiceCall(channel: string, token: string) {
  const [snapshot, setSnapshot] = useState(silent);
  const call = useRef<VoiceCall>(null);
  // A refreshed token is used for the next request without ending the call.
  const latest = useRef(token);
  useEffect(() => { latest.current = token; }, [token]);
  useEffect(() => {
    const next = new VoiceCall(channel, () => latest.current, setSnapshot);
    call.current = next;
    return () => { next.dispose(); call.current = null; };
  }, [channel]);
  return {
    ...snapshot,
    join: () => void call.current?.join(),
    leave: () => call.current?.leave(),
    setMic: (on: boolean) => call.current?.setMic(on),
    setMuted: (playerId: string, muted: boolean) => call.current?.setMuted(playerId, muted),
    resume: () => call.current?.resume(),
    microphone: () => call.current?.stream,
  };
}

export type Voice = ReturnType<typeof useVoiceCall>;
