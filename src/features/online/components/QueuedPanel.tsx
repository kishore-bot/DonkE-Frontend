import { cancelQueue } from '../api/matchmaking';
import type { Lobby } from '../hooks/useLobby';

export function QueuedPanel({ lobby, token }: { lobby: Lobby; token: string }) {
  const { busy, act, setQueue } = lobby;
  return <>
    <p role="status">Finding a match…</p>
    <button disabled={busy} onClick={() => void act(async () => {
      await cancelQueue(token);
      setQueue({ status: 'idle' });
    })}>Cancel search</button>
  </>;
}
