import { cancelQueue } from '../api/matchmaking';
import type { Lobby } from '../hooks/useLobby';
import { useMatchClock } from '../hooks/useMatchClock';

export function QueuedPanel({ lobby, token }: { lobby: Lobby; token: string }) {
  const { busy, act, setQueue, queue } = lobby;
  const now = useMatchClock(0, Boolean(queue?.enqueued_at_ms));
  const waiting = queue?.enqueued_at_ms ? Math.max(0, Math.floor((now - queue.enqueued_at_ms) / 1000)) : null;
  return <>
    <div className="ready-board">
      <div role="status">{queue?.status === 'matching' ? 'Preparing a table…' : 'Finding a match…'}</div>
      {waiting !== null && <span aria-label="Search time">{waiting}s</span>}
    </div>
    <button disabled={busy} onClick={() => void act(async () => {
      await cancelQueue(token);
      setQueue({ status: 'idle' });
    })}>Cancel search</button>
  </>;
}
