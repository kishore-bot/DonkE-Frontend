import { useEffect, useRef, useState } from 'react';
import { GoogleSignIn } from './GoogleSignIn';
import { LiveTable } from './LiveTable';
import { RoomChat } from './RoomChat';
import * as api from './api';
import { browserInvite } from './invite';
import type { ThemeId } from '../../shared/themes';
import type { StoredSession } from '../../shared/session';

export type Session = StoredSession<api.Player>;

export function Online({ theme, active, session, setSession }: {
  theme: ThemeId; active: boolean; session?: Session; setSession: (session?: Session) => void;
}) {
  const [queue, setQueue] = useState<api.Queue>();
  const [room, setRoom] = useState<api.Room>();
  const [game, setGame] = useState('');
  const [exitedGame, setExitedGame] = useState('');
  const [inviteCode, setInviteCode] = useState(() => browserInvite(location));
  const [share, setShare] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [friendId, setFriendId] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const operating = useRef(false);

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
          const next = await api.room(auth.access_token, roomId);
          if (stopped || operating.current) return;
          setRoom(next.status === 'finished' ? undefined : next);
          if (next.status === 'playing' && next.game_id && next.game_id !== exitedGame) setGame(next.game_id);
        } else {
          const next = await api.getQueue(auth.access_token);
          if (stopped || operating.current) return;
          setQueue(next);
          if (next.room_id) {
            const assigned = await api.room(auth.access_token, next.room_id);
            if (!stopped && !operating.current && assigned.status !== 'finished') setRoom(assigned);
          }
        }
      } catch (failure) {
        if (!stopped && !operating.current) setError(failure instanceof Error ? failure.message : 'Could not refresh the lobby.');
      } finally {
        if (!stopped) timer = window.setTimeout(() => void poll(), 1800);
      }
    }
    void poll();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, [active, exitedGame, game, room?.id, session]);

  if (!active) return null;

  if (!session) return <>
    <GoogleSignIn onCredential={credential => void act(async () => {
      const tokens = await api.signIn(credential);
      setSession({ ...tokens, player: await api.me(tokens.access_token) });
    })} />
    {error && <p className="error" role="alert">{error}</p>}
  </>;

  const token = session.access_token;
  if (game) return <LiveTable key={game} id={game} token={token} playerId={session.player.id} theme={theme}
    onExit={() => { setExitedGame(game); setGame(''); }} />;
  const mySeat = room?.seats.find(seat => seat.player_id === session.player.id);
  const queued = queue?.status === 'queued' || queue?.status === 'matching';
  return <>
    <div className="panel">
      <h1>{room ? 'Match room' : 'Online lobby'}</h1>
      <p>{session.player.display_name} · {session.player.mmr} MMR</p>
      {room ? <>
        <p>{room.status === 'ready' ? 'Starting match…' : room.seats.length + ' of ' + room.capacity + ' seats filled'}</p>
        <ul>{room.seats.map((seat, index) => <li key={seat.player_id ?? index}>{seat.display_name} · {seat.bot ? 'Bot' : seat.ready ? 'Ready' : 'Waiting'}
          {room.status === 'waiting' && room.host_id === session.player.id && seat.player_id && seat.player_id !== session.player.id &&
            <button disabled={busy} onClick={() => void act(async () => {
              setRoom(await api.kick(token, room.id, seat.player_id!));
            })}>Remove {seat.display_name}</button>}
        </li>)}</ul>
        {mySeat && <button className="primary wide" disabled={busy} onClick={() => void act(async () => {
          setRoom(await api.ready(token, room.id, !mySeat.ready));
        })}>{mySeat.ready ? 'Not ready' : 'Ready'}</button>}
        <button className="wide" disabled={busy} onClick={() => void act(async () => {
          const result = await api.invite(token, room.id);
          setShare(result.url);
        })}>Get invite link</button>
        {share && <label className="timeline">Share link<input value={share} readOnly onFocus={event => event.target.select()} /></label>}
        <form onSubmit={event => {
          event.preventDefault();
          void act(async () => {
            setInviteStatus('');
            await api.inviteFriend(token, room.id, friendId.trim());
            setFriendId('');
            setInviteStatus('Room invitation sent.');
          });
        }}>
          <label className="timeline">Friend player ID<input value={friendId} onChange={event => setFriendId(event.target.value)} required /></label>
          <button disabled={busy || !friendId.trim()}>Invite friend</button>
          {inviteStatus && <p role="status">{inviteStatus}</p>}
        </form>
        <button className="wide" aria-expanded={chatOpen} onClick={() => setChatOpen(open => !open)}>{chatOpen ? 'Hide room chat' : 'Open room chat'}</button>
        {chatOpen && <RoomChat key={room.id} roomId={room.id} token={token} />}
        <button className="wide" disabled={busy} onClick={() => void act(async () => {
          await api.leaveRoom(token, room.id);
          setRoom(undefined);
          setShare('');
          setChatOpen(false);
        })}>Leave room</button>
      </> : queued ? <>
        <p role="status">Finding a match…</p>
        <button disabled={busy} onClick={() => void act(async () => {
          await api.cancelQueue(token);
          setQueue({ status: 'idle' });
        })}>Cancel search</button>
      </> : <>
        <div className="actions">{(['classic', 'ranked'] as const).map(mode => <button key={mode} disabled={busy} onClick={() => void act(async () => {
          setQueue(await api.joinQueue(token, mode));
        })}>{mode === 'classic' ? 'Find classic match' : 'Find ranked match'}</button>)}</div>
        <button className="wide" disabled={busy} onClick={() => void act(async () => {
          setRoom(await api.createRoom(token));
        })}>Create private room</button>
        <form onSubmit={event => {
          event.preventDefault();
          void act(async () => setRoom(await api.joinInvite(token, inviteCode.trim())));
        }}>
          <label className="timeline">Invite code<input value={inviteCode} onChange={event => setInviteCode(event.target.value)} required /></label>
          <button disabled={busy || !inviteCode.trim()}>Join room</button>
        </form>
        <button className="wide" disabled={busy} onClick={() => void act(async () => {
          await api.logout(token);
          setSession(undefined);
          setQueue(undefined);
        })}>Sign out</button>
      </>}
    </div>
    {error && <p className="error" role="alert">{error}</p>}
  </>;
}
