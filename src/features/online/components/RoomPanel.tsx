import type { Session } from '../../auth/types';
import { invite, inviteFriend, kick, leaveRoom, ready } from '../api/rooms';
import { roomInviteUrl } from '../helpers/invite';
import type { Lobby } from '../hooks/useLobby';
import type { Room } from '../types';
import { RoomChat } from './RoomChat';

export function RoomPanel({ lobby, room, session }: { lobby: Lobby; room: Room; session: Session }) {
  const { busy, act, setRoom, share, setShare, chatOpen, setChatOpen, friendId, setFriendId, inviteStatus, setInviteStatus } = lobby;
  const token = session.access_token;
  const mySeat = room.seats.find(seat => seat.player_id === session.player.id);
  return <>
    <p>{room.status === 'ready' ? 'Starting match…' : room.seats.length + ' of ' + room.capacity + ' seats filled'}</p>
    <ul>{room.seats.map((seat, index) => <li key={seat.player_id ?? index}>{seat.display_name} · {seat.bot ? 'Bot' : seat.ready ? 'Ready' : 'Waiting'}
      {room.status === 'waiting' && room.host_id === session.player.id && seat.player_id && seat.player_id !== session.player.id &&
        <button disabled={busy} onClick={() => void act(async () => {
          setRoom(await kick(token, room.id, seat.player_id!));
        })}>Remove {seat.display_name}</button>}
    </li>)}</ul>
    {mySeat && <button className="primary wide" disabled={busy} onClick={() => void act(async () => {
      setRoom(await ready(token, room.id, !mySeat.ready));
    })}>{mySeat.ready ? 'Not ready' : 'Ready'}</button>}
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
    <button className="wide" aria-expanded={chatOpen} onClick={() => setChatOpen(open => !open)}>{chatOpen ? 'Hide room chat' : 'Open room chat'}</button>
    {chatOpen && <RoomChat key={room.id} roomId={room.id} token={token} />}
    <button className="wide" disabled={busy} onClick={() => void act(async () => {
      await leaveRoom(token, room.id);
      setRoom(undefined);
      setShare('');
      setChatOpen(false);
    })}>Leave room</button>
  </>;
}
