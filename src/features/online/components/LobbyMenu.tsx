import { logout } from '../../auth/api/auth';
import type { Session } from '../../auth/types';
import { joinQueue } from '../api/matchmaking';
import { createRoom, joinInvite } from '../api/rooms';
import type { Lobby } from '../hooks/useLobby';

export function LobbyMenu({ lobby, token, setSession }: {
  lobby: Lobby; token: string; setSession: (session?: Session) => void;
}) {
  const { busy, act, setQueue, setRoom, inviteCode, setInviteCode } = lobby;
  return <>
    <div className="actions">{(['classic', 'ranked'] as const).map(mode => <button key={mode} disabled={busy} onClick={() => void act(async () => {
      setQueue(await joinQueue(token, mode));
    })}>{mode === 'classic' ? 'Find classic match' : 'Find ranked match'}</button>)}</div>
    <button className="wide" disabled={busy} onClick={() => void act(async () => {
      setRoom(await createRoom(token));
    })}>Create private room</button>
    <form onSubmit={event => {
      event.preventDefault();
      void act(async () => setRoom(await joinInvite(token, inviteCode.trim())));
    }}>
      <label className="timeline">Invite code<input value={inviteCode} onChange={event => setInviteCode(event.target.value)} required /></label>
      <button disabled={busy || !inviteCode.trim()}>Join room</button>
    </form>
    <button className="wide" disabled={busy} onClick={() => void act(async () => {
      await logout(token);
      setSession(undefined);
      setQueue(undefined);
    })}>Sign out</button>
  </>;
}
