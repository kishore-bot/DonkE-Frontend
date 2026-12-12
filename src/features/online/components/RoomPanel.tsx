import { CloverAvatar } from '../../../shared/ui/CloverAvatar';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import type { Session } from '../../auth/types';
import { PlayerTitle } from '../../finals/components/PlayerTitles';
import { MatchCharacterAvatar } from '../../table/components/MatchCharacterAvatar';
import { roomChatPath } from '../api/chat';
import { invite, inviteFriend, kick, leaveRoom, ready } from '../api/rooms';
import { roomInviteUrl } from '../helpers/invite';
import type { Lobby } from '../hooks/useLobby';
import { secondsLeft, useMatchClock, useReached } from '../hooks/useMatchClock';
import type { Room } from '../types';
import { ChatPanel } from './ChatPanel';

/** Bots take the cast's art, in the order the table gives it, so a room previews the table. */
const botCharacter = ['yuno', 'noelle', 'yami', 'luck'] as const;

export function RoomPanel({ lobby, room, session, characterId }: {
  lobby: Lobby; room: Room; session: Session;
  /** The character this player chose, for their own seat while the room's seat data has none. */
  characterId?: string | null;
}) {
  const { busy, act, setRoom, share, setShare, chatOpen, setChatOpen, friendId, setFriendId, inviteStatus, setInviteStatus } = lobby;
  const token = session.access_token;
  const mySeat = room.seats.find(seat => seat.player_id === session.player.id);
  const deadline = room.status === 'ready' ? room.start_at_ms : null;
  const acceptUntil = room.status === 'waiting' ? room.accept_until_ms : null;
  const now = useMatchClock(lobby.clockOffset, Boolean(deadline || acceptUntil), deadline ?? acceptUntil);
  const lockReached = useReached(deadline ? room.ready_locks_at_ms ?? deadline : null, lobby.clockOffset);
  const locked = Boolean(deadline && (lockReached || now >= (room.ready_locks_at_ms ?? deadline)));
  const acceptanceClosed = Boolean(acceptUntil && now >= acceptUntil);
  const playing = room.status === 'playing';
  const humanSeats = room.seats.filter(seat => !seat.bot);
  const readyCount = humanSeats.filter(seat => seat.ready).length;
  const bots = room.seats.length - humanSeats.length;
  // The whole table, so a room of one player and bots never reads as a duel.
  const lineup = [
    humanSeats.length === 1 ? 'You' : humanSeats.length + ' players',
    ...(bots ? [bots + (bots === 1 ? ' bot' : ' bots')] : []),
  ].join(' + ') + ' · ' + room.seats.length + (room.seats.length === 1 ? ' seat' : ' seats');
  const readyLine = humanSeats.length === 1
    ? (readyCount ? 'You are ready' : 'Mark yourself ready')
    : readyCount + ' of ' + humanSeats.length + ' players ready';
  const mode = room.mode === 'ranked' ? 'Ranked' : room.mode === 'classic' ? 'Classic' : 'Private room';
  const clock = deadline ?? acceptUntil;
  return <>
    <CloverHeading title={room.finals ? 'Finals table' : room.mode ? 'Ready check' : 'Match room'}
      description={room.finals ? 'Season finals · qualified players only' : mode} icon={room.finals ? 'crown' : 'clover'} character="luck" />
    <div className="split-layout">
    <div className="split-main">
    {room.finals && <p className="notice">This match counts toward the season title. It starts when everyone seated is ready, with at least 2 players.</p>}
    <div className="ready-board" data-locked={locked}>
      <strong role="status">{playing ? 'Match in progress' : deadline ? locked ? 'Ready locked' : 'Everyone is ready' : room.mode ? 'Match found' : room.seats.length + ' of ' + room.capacity + ' seats filled'}</strong>
      {clock && <span className="ready-clock" aria-label={deadline ? 'Seconds until hand setup' : 'Seconds left to accept'}>{secondsLeft(clock, now)}<small>s</small></span>}
      {room.status !== 'waiting' || room.mode ? <span className="ready-lineup">{lineup}</span> : null}
      {!playing && <span>{readyLine}</span>}
      {acceptUntil && <small>{acceptanceClosed ? 'Ready check expired' : 'Accept before time runs out'}</small>}
      {deadline && !locked && room.ready_locks_at_ms && <small>Unready closes in {secondsLeft(room.ready_locks_at_ms, now)}s</small>}
      {deadline && locked && <small>Hand preparation begins at zero.</small>}
    </div>
    <ul className="room-roster" aria-label="Seats">{room.seats.map((seat, index) => {
      const art = seat.character_id ?? (seat.player_id === session.player.id ? characterId : undefined)
        ?? (seat.bot ? botCharacter[room.seats.slice(0, index).filter(other => other.bot).length % botCharacter.length] : undefined);
      return <li key={seat.player_id ?? index} data-ready={seat.ready || seat.bot}>
      {art ? <MatchCharacterAvatar id={art} />
        : <CloverAvatar name={seat.display_name} player={seat.player_id === session.player.id} />}
      <strong>{seat.player_id === session.player.id ? 'You' : seat.display_name}<PlayerTitle playerId={seat.player_id} /></strong>
      <span>{seat.bot ? 'Bot' : seat.ready ? 'Ready' : 'Waiting'}</span>
      {!room.mode && room.status === 'waiting' && room.host_id === session.player.id && seat.player_id && seat.player_id !== session.player.id &&
        <button className="clover-danger" disabled={busy} onClick={() => void act(async () => {
          setRoom(await kick(token, room.id, seat.player_id!));
        })}>Remove {seat.display_name}</button>}
    </li>;
    })}</ul>
    </div>
    <div className="split-side">
    {mySeat && !playing && <button className={'clover-button ' + (mySeat.ready ? '' : 'clover-positive')} disabled={busy || locked || acceptanceClosed} onClick={() => void act(async () => {
      setRoom(await ready(token, room.id, !mySeat.ready));
    })}><CloverIcon name={locked ? 'lock' : 'clover'} />{locked ? 'Ready locked' : mySeat.ready ? 'Unready' : 'Ready'}</button>}
    {!room.mode && !playing && <>
    <button className="clover-button" disabled={busy} onClick={() => void act(async () => {
      const result = await invite(token, room.id);
      setShare(roomInviteUrl(result.url));
    })}>Get invite link</button>
    {share && <label className="timeline">Share link<input value={share} readOnly onFocus={event => event.target.select()} /></label>}
    <form className="clover-panel room-join" onSubmit={event => {
      event.preventDefault();
      void act(async () => {
        setInviteStatus('');
        await inviteFriend(token, room.id, friendId.trim());
        setFriendId('');
        setInviteStatus('Room invitation sent.');
      });
    }}>
      <label>Friend player ID<input value={friendId} onChange={event => setFriendId(event.target.value)} required /></label>
      <button className="clover-button" disabled={busy || !friendId.trim()}>Invite friend</button>
      {inviteStatus && <p role="status">{inviteStatus}</p>}
    </form>
    </>}
    <button className="clover-button" aria-expanded={chatOpen} onClick={() => setChatOpen(open => !open)}><CloverIcon name="chat" />{chatOpen ? 'Hide room chat' : 'Open room chat'}</button>
    {chatOpen && <ChatPanel key={room.id} path={roomChatPath(room.id)} title="Room chat" token={token} playerId={session.player.id} />}
    {!playing && <button className="clover-button clover-danger" disabled={busy || locked || acceptanceClosed} onClick={() => void act(async () => {
      await leaveRoom(token, room.id);
      setRoom(undefined);
      setShare('');
      setChatOpen(false);
    })}>Leave room</button>}
    </div>
    </div>
  </>;
}
