import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/http';
import { cue } from '../../../shared/feedback/cues';
import { CloverAvatar } from '../../../shared/ui/CloverAvatar';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { MatchCharacterAvatar } from '../../table/components/MatchCharacterAvatar';
import { leaveRoom, ready, room as loadRoom } from '../api/rooms';
import type { Room } from '../types';

export const REMATCH_POLL_MS = 2000;

/**
 * The rematch room: seats fill as the others ask for the rematch (the room is read every 2 s while this
 * is shown, since the server sends no event). When the room starts, `onStart` joins the new game.
 */
export function RematchPanel({ initial, token, playerId, onStart, onClose }: {
  initial: Room; token: string; playerId: string; onStart: (gameId: string) => void; onClose: () => void;
}) {
  const [room, setRoom] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const id = initial.id;

  function apply(next: Room) {
    setRoom(current => (next.revision ?? 0) < (current.revision ?? 0) ? current : next);
    if (next.status === 'playing' && next.game_id && !started.current) {
      started.current = true;
      cue('rematch');
      onStart(next.game_id);
    }
  }
  useEffect(() => {
    apply(initial);
    let stopped = false;
    let timer: number;
    async function poll() {
      try {
        const next = await loadRoom(token, id);
        if (stopped) return;
        setError('');
        apply(next);
      } catch (failure) {
        if (stopped) return;
        if (failure instanceof ApiError && failure.code === 'room_not_found') {
          setError('The rematch room closed.');
          onClose();
          return;
        }
        setError(failure instanceof Error ? failure.message : 'Could not refresh the rematch room.');
      }
      if (!stopped) timer = window.setTimeout(() => void poll(), REMATCH_POLL_MS);
    }
    timer = window.setTimeout(() => void poll(), REMATCH_POLL_MS);
    return () => { stopped = true; window.clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, token]);

  async function act(operation: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try { await operation(); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  const mine = room.seats.find(seat => seat.player_id === playerId);
  const humans = room.seats.filter(seat => !seat.bot);
  return <section className="clover-panel rematch-room" aria-label="Rematch room">
    <h3>Rematch room</h3>
    <p role="status">{room.status === 'playing' ? 'Starting the rematch…'
      : room.seats.length + ' of ' + room.capacity + ' seats filled · ' + humans.filter(seat => seat.ready).length + ' of ' + humans.length + ' ready'}</p>
    <ul className="room-roster" aria-label="Rematch seats">{room.seats.map((seat, index) =>
      <li key={seat.player_id ?? index} data-ready={seat.ready || seat.bot}>
        {seat.character_id ? <MatchCharacterAvatar id={seat.character_id} /> : <CloverAvatar name={seat.display_name} player={seat.player_id === playerId} />}
        <strong>{seat.player_id === playerId ? 'You' : seat.display_name}</strong>
        <span>{seat.bot ? 'Bot' : seat.ready ? 'Ready' : 'Waiting'}</span>
      </li>)}</ul>
    <div className="mvp-actions">
      {mine && room.status !== 'playing' && <button className={'clover-button ' + (mine.ready ? '' : 'clover-positive')} disabled={busy}
        onClick={() => void act(async () => { apply(await ready(token, id, !mine.ready)); })}>
        <CloverIcon name="clover" />{mine.ready ? 'Unready' : 'Ready'}</button>}
      {room.status !== 'playing' && <button className="clover-button clover-danger" disabled={busy}
        onClick={() => void act(async () => { await leaveRoom(token, id); onClose(); })}>Leave</button>}
    </div>
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
