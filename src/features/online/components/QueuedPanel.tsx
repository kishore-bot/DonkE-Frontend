import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { cancelQueue } from '../api/matchmaking';
import type { Lobby } from '../hooks/useLobby';
import { useMatchClock } from '../hooks/useMatchClock';

export function QueuedPanel({ lobby, token }: { lobby: Lobby; token: string }) {
  const { busy, act, setQueue, queue } = lobby;
  const now = useMatchClock(lobby.clockOffset, Boolean(queue?.enqueued_at_ms));
  const waiting = queue?.enqueued_at_ms ? Math.max(0, Math.floor((now - queue.enqueued_at_ms) / 1000)) : null;
  const searching = queue?.status === 'queued';
  return <section className="online-queue">
    <CloverHeading title="Matchmaking" character="luck" description={queue?.mode === 'ranked' ? 'Ranked match' : queue?.mode === 'classic' ? 'Classic match' : undefined} />
    <div className="queue-sigil" aria-hidden="true"><CloverIcon name="clover" /></div>
    <p role="status">{searching ? 'Finding a match…' : 'Preparing a table…'}</p>
    {waiting !== null && <p className="queue-time" aria-label="Search time">Searching for {waiting}s</p>}
    <button className="clover-button" disabled={busy || queue?.status === 'matched'} onClick={() => void act(async () => {
      await cancelQueue(token);
      setQueue({ status: 'idle' });
    })}>Cancel search</button>
  </section>;
}
