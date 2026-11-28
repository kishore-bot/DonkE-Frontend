import { useEffect, useRef, useState } from 'react';
import type { Session } from '../../auth/types';
import { ApiError } from '../../../shared/api/http';
import { getQueue } from '../api/matchmaking';
import { room as loadRoom } from '../api/rooms';
import { browserInvite } from '../helpers/invite';
import type { Queue, Room } from '../types';

/** Lobby state. While active it polls the queue or the room, and one action runs at a time. */
export function useLobby(session: Session | undefined, active: boolean) {
  const [queue, setQueue] = useState<Queue>();
  const [room, setRoom] = useState<Room>();
  const [game, setGame] = useState('');
  const [exitedGame, setExitedGame] = useState('');
  const [inviteCode, setInviteCode] = useState(() => browserInvite(location));
  const [share, setShare] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [friendId, setFriendId] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [clockOffset, setClockOffset] = useState(0);
  const operating = useRef(false);

  function rememberRoom(next?: Room) {
    if (typeof next?.server_now_ms === 'number') setClockOffset(next.server_now_ms - Date.now());
    setRoom(current => current && next?.id === current.id && (next.revision ?? 0) < (current.revision ?? 0) ? current : next);
  }

  async function act(operation: () => Promise<void>) {
    if (operating.current) return;
    operating.current = true;
    setBusy(true);
    setError('');
    try { await operation(); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Please try again.'); }
    finally { operating.current = false; setBusy(false); }
  }

  useEffect(() => {
    if (!session || game || !active) return;
    const auth = session;
    const roomId = room?.id;
    let stopped = false;
    let timer: number;
    async function poll() {
      try {
        if (roomId) {
          const next = await loadRoom(auth.access_token, roomId);
          if (stopped || operating.current) return;
          rememberRoom(next.status === 'finished' ? undefined : next);
          if (next.status === 'playing' && next.game_id && next.game_id !== exitedGame) setGame(next.game_id);
        } else {
          const next = await getQueue(auth.access_token);
          if (stopped || operating.current) return;
          setQueue(next);
          if (next.room_id) {
            const assigned = await loadRoom(auth.access_token, next.room_id);
            if (!stopped && !operating.current && assigned.status !== 'finished') rememberRoom(assigned);
          }
        }
      } catch (failure) {
        if (!stopped && !operating.current) {
          if (roomId && failure instanceof ApiError && failure.code === 'room_not_found') {
            setRoom(undefined);
            setQueue(undefined);
            setError('That room closed. You can search again.');
          } else {
            setError(failure instanceof Error ? failure.message : 'Could not refresh the lobby.');
          }
        }
      } finally {
        if (!stopped) timer = window.setTimeout(() => void poll(), 1800);
      }
    }
    void poll();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, [active, exitedGame, game, room?.id, session]);

  function exitGame() {
    setExitedGame(game);
    setGame('');
  }

  return {
    queue, setQueue, room, setRoom: rememberRoom, game, exitGame, inviteCode, setInviteCode, share, setShare,
    chatOpen, setChatOpen, friendId, setFriendId, inviteStatus, setInviteStatus, error, busy, act, clockOffset,
  };
}

export type Lobby = ReturnType<typeof useLobby>;
