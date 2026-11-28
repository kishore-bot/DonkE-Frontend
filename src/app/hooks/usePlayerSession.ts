import { useEffect, useState } from 'react';
import { me } from '../../features/auth/api/auth';
import type { Player, Session } from '../../features/auth/types';
import { bindSession, followOtherTabs, savedSession } from '../../shared/session/session';

/** The signed-in player, restored from storage so a reload stays signed in. */
export function usePlayerSession() {
  const [session, setSession] = useState<Session | undefined>(() => savedSession<Player>());
  useEffect(() => bindSession(session, setSession), [session]);
  useEffect(() => followOtherTabs<Player>(setSession), []);
  const restoredPlayer = session?.player.id;
  useEffect(() => {
    if (!restoredPlayer) return;
    // Refreshes the saved profile; an expired session renews or signs out through the request layer.
    void me(savedSession()?.access_token ?? '')
      .then(player => setSession(current => current?.player.id === player.id ? { ...current, player } : current))
      .catch(() => {});
  }, [restoredPlayer]);
  return [session, setSession] as const;
}
