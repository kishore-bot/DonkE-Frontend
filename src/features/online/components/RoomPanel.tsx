import type { Session } from '../../auth/types';
import { invite, inviteFriend, kick, leaveRoom, ready } from '../api/rooms';
import { roomInviteUrl } from '../helpers/invite';
import type { Lobby } from '../hooks/useLobby';
import { secondsLeft, useMatchClock } from '../hooks/useMatchClock';
import type { Room } from '../types';
import { RoomChat } from './RoomChat';

export function RoomPanel({ lobby, room, session }: { lobby: Lobby; room: Room; session: Session }) {
  const { busy, act, setRoom, share, setShare, chatOpen, setChatOpen, friendId, setFriendId, inviteStatus, setInviteStatus } = lobby;
  const token = session.access_token;
  const mySeat = room.seats.find(seat => seat.player_id === session.player.id);
  const deadline = room.status === 'ready' ? room.start_at_ms : null;
  const acceptUntil = room.status === 'waiting' ? room.accept_until_ms : null;
  const now = useMatchClock(lobby.clockOffset, Boolean(deadline || acceptUntil));
  const locked = Boolean(deadline && now >= (room.ready_locks_at_ms ?? deadline));
  const acceptanceClosed = Boolean(acceptUntil && now >= acceptUntil);
  const playing = room.status === 'playing';
  const humanSeats = room.seats.filter(seat => !seat.bot);
  const readyCount = humanSeats.filter(seat => seat.ready).length;
  return <>
    <div className="ready-board">
      <div role="status">{playing ? 'Match in progress' : deadline ? locked ? 'Ready locked' : 'Everyone is ready' : room.mode ? 'Match found' : room.seats.length + ' of ' + room.capacity + ' seats filled'}</div>
      {deadline ? <strong aria-label="Seconds until hand setup">{secondsLeft(deadline, now)}s</strong>
        : acceptUntil ? <strong aria-label="Seconds left to accept">{secondsLeft(acceptUntil, now)}s</strong>
        : !playing && <span>{readyCount}/{humanSeats.length} players ready</span>}
      {acceptUntil && <small>{readyCount}/{humanSeats.length} players ready · {acceptanceClosed ? 'Ready check expired' : 'Accept before time runs out'}</small>}
      {deadline && !locked && room.ready_locks_at_ms && <small>Unready closes in {secondsLeft(room.ready_locks_at_ms, now)}s</small>}
    </div>
    <ul className="room-roster">{room.seats.map((seat, index) => <li key={seat.player_id ?? index}>{seat.player_id === session.player.id ? 'You' : seat.display_name} · {seat.bot ? 'Bot' : seat.ready ? 'Ready' : 'Waiting'}
      {!room.mode && room.status === 'waiting' && room.host_id === session.player.id && seat.player_id && seat.player_id !== session.player.id &&
        <button disabled={busy} onClick={() => void act(async () => {
          setRoom(await kick(token, room.id, seat.player_id!));
        })}>Remove {seat.display_name}</button>}
    </li>)}</ul>
    {mySeat && !playing && <button className="primary wide" disabled={busy || locked || acceptanceClosed} onClick={() => void act(async () => {
      setRoom(await ready(token, room.id, !mySeat.ready));
    })}>{locked ? 'Ready locked' : mySeat.ready ? 'Unready' : 'Ready'}</button>}
    {!room.mode && !playing && <>
    <button className="wide" disabled={busy} onClick={() => void act(async () => {
      const result = await invite(token, room.id);
      setShare(roomInviteUrl(result.url));
    })}>Get invite link</button>
    {share && <label className="timeline">Share link<input value={share} readOnly onFocus={event => event.target.select()} /></label>}
    <form onSubmit={event => {
      event.preventDefault();
      void act(async () => {
        setInviteStatus('');
        await inviteFriend(token, room.id, friendId.trim());
        setFriendId('');
        setInviteStatus('Room invitation sent.');
      });
    }}>
      <label className="timeline">Friend player ID<input value={friendId} onChange={event => setFriendId(event.target.value)} required /></label>
      <button disabled={busy || !friendId.trim()}>Invite friend</button>
      {inviteStatus && <p role="status">{inviteStatus}</p>}
    </form>
    </>}
    <button className="wide" aria-expanded={chatOpen} onClick={() => setChatOpen(open => !open)}>{chatOpen ? 'Hide room chat' : 'Open room chat'}</button>
    {chatOpen && <RoomChat key={room.id} roomId={room.id} token={token} />}
    {!playing && <button className="wide" disabled={busy || locked || acceptanceClosed} onClick={() => void act(async () => {
      await leaveRoom(token, room.id);
      setRoom(undefined);
      setShare('');
      setChatOpen(false);
    })}>Leave room</button>}
  </>;
}
