import { useEffect, useRef, useState } from 'react';
import type { Session } from '../../auth/types';
import { ApiError } from '../../../shared/api/http';
import { getQueue } from '../api/matchmaking';
import { room as loadRoom } from '../api/rooms';
import { browserInvite } from '../helpers/invite';
import { clearLiveMatch, rememberLiveMatch } from '../helpers/matchPreferences';
import type { Queue, Room } from '../types';

/**
 * The server deletes a finals table that fails its check at the start. A table
 * still waiting for players may instead have lost this player to the host.
 */
const closedFinalsNotice = ({ status }: Room) => status === 'ready'
  ? 'Your finals table closed before the match started: the finals have closed, or someone at the table no longer qualifies.'
  : 'You are no longer at that finals table. The host may have removed you, the finals may have closed, or someone at the table no longer qualifies.';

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
  const [notice, setNotice] = useState('');
  const [setupCheck, setSetupCheck] = useState(0);
  const [busy, setBusy] = useState(false);
  const [clockOffset, setClockOffset] = useState(0);
  const operating = useRef(false);
  // What the last read said, to explain a room that then disappears.
  const lastRoom = useRef<Room>(undefined);
  useEffect(() => { if (room) lastRoom.current = room; }, [room]);

  function syncClock(response?: { server_now_ms?: number | null }) {
    if (typeof response?.server_now_ms === 'number') setClockOffset(response.server_now_ms - Date.now());
  }

  function rememberRoom(next?: Room) {
    syncClock(next);
    setRoom(current => current && next?.id === current.id && (next.revision ?? 0) < (current.revision ?? 0) ? current : next);
  }

  function rememberQueue(next?: Queue) {
    syncClock(next);
    setQueue(next);
  }

  async function act(operation: () => Promise<void>) {
    if (operating.current) return;
    operating.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    try { await operation(); }
    catch (failure) {
      if (failure instanceof ApiError && failure.code === 'online_setup_required') setSetupCheck(value => value + 1);
      else setError(failure instanceof Error ? failure.message : 'Please try again.');
    }
    finally { operating.current = false; setBusy(false); }
  }

  useEffect(() => {
    if (!session || game || !active) return;
    const auth = session;
    const roomId = room?.id;
    let stopped = false;
    let timer: number;
    const readRoom = (id: string) => loadRoom(auth.access_token, id).catch((failure: unknown) => {
      if (failure instanceof ApiError && failure.code === 'room_not_found') return undefined;
      throw failure;
    });
    function applyRoom(next: Room) {
      if (next.status === 'finished' || (next.game_id && next.game_id === exitedGame)) {
        rememberRoom(undefined);
        setQueue({ status: 'idle' });
        clearLiveMatch(auth.player.id);
        return false;
      }
      rememberRoom(next);
      if (next.status === 'playing' && next.game_id) {
        rememberLiveMatch(auth.player.id);
        setGame(next.game_id);
      }
      return true;
    }
    let polling = false;
    async function poll() {
      if (polling) return;
      polling = true;
      window.clearTimeout(timer);
      try {
        if (roomId) {
          const next = await readRoom(roomId);
          // A room read is applied even while an action runs: the revision
          // check in rememberRoom drops it if the action's reply is newer, and
          // skipping it left other players' ready flags stale.
          if (stopped) return;
          if (next) {
            applyRoom(next);
            return;
          }
        }
        const next = await getQueue(auth.access_token);
        if (stopped || operating.current) return;
        if (roomId) {
          setRoom(undefined);
          setError('');
          setSetupCheck(value => value + 1);
          const searching = next.status === 'queued' || next.status === 'matching' || next.status === 'matched';
          const last = lastRoom.current?.id === roomId ? lastRoom.current : undefined;
          setNotice(last?.finals ? closedFinalsNotice(last)
            : searching ? 'Previous room closed. You’re back in matchmaking.' : 'That room closed. You can search again.');
        }
        if (next.room_id) {
          const assigned = await readRoom(next.room_id);
          if (stopped || operating.current) return;
          if (!assigned || applyRoom(assigned)) rememberQueue(next);
        } else {
          rememberQueue(next);
          clearLiveMatch(auth.player.id);
        }
      } catch (failure) {
        if (!stopped && !operating.current) {
          setError(failure instanceof Error ? failure.message : 'Could not refresh the lobby.');
        }
      } finally {
        polling = false;
        if (!stopped) timer = window.setTimeout(() => void poll(), 1800);
      }
    }
    // Background tabs throttle the timer: refresh as soon as the player looks again.
    function wake() {
      if (!document.hidden) void poll();
    }
    void poll();
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('focus', wake);
    window.addEventListener('online', wake);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('focus', wake);
      window.removeEventListener('online', wake);
    };
  }, [active, exitedGame, game, room?.id, session]);

  function exitGame() {
    if (session) clearLiveMatch(session.player.id);
    setExitedGame(game);
    setGame('');
    setRoom(undefined);
    setQueue(undefined);
  }

  /** Moves straight into another game, such as the one a rematch room starts. */
  function startGame(next: string) {
    if (!session) return;
    rememberLiveMatch(session.player.id);
    setExitedGame(game);
    setRoom(undefined);
    setQueue(undefined);
    setGame(next);
  }

  return {
    queue, setQueue: rememberQueue, room, setRoom: rememberRoom, game, exitGame, startGame, inviteCode, setInviteCode, share, setShare,
    chatOpen, setChatOpen, friendId, setFriendId, inviteStatus, setInviteStatus, error, notice, busy, act, clockOffset, setupCheck,
  };
}

export type Lobby = ReturnType<typeof useLobby>;
