import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { logout } from '../../auth/api/auth';
import type { Session } from '../../auth/types';
import { joinQueue } from '../api/matchmaking';
import { createRoom, joinInvite } from '../api/rooms';
import type { Lobby } from '../hooks/useLobby';

export function LobbyMenu({ lobby, token, setSession }: {
  lobby: Lobby; token: string; setSession: (session: Session | undefined) => void;
}) {
  const { busy, act, setQueue, setRoom, inviteCode, setInviteCode } = lobby;
  return <>
    <div className="lobby-modes">{(['classic', 'ranked'] as const).map(mode => <ExpressivePressable
      key={mode} className={'clover-button clover-choice lobby-mode-' + mode} label={'Find ' + mode + ' match'} disabled={busy} feedback="confirm" onPress={() => void act(async () => {
        setQueue(await joinQueue(token, mode));
      })}><CloverIcon name={mode === 'classic' ? 'clover' : 'crown'} />
        <span><strong>{mode === 'classic' ? 'Find classic match' : 'Find ranked match'}</strong>
          <small>{mode === 'classic' ? 'Casual play' : 'Compete for rating'}</small></span><span aria-hidden="true">›</span>
      </ExpressivePressable>)}
      <ExpressivePressable className="clover-button clover-choice lobby-mode-private" label="Create private room" disabled={busy} feedback="confirm" onPress={() => void act(async () => {
        setRoom(await createRoom(token));
      })}><CloverIcon name="lock" /><span><strong>Create private room</strong><small>Play with friends</small></span><span aria-hidden="true">›</span></ExpressivePressable>
    </div>
    <form className="clover-panel room-join" onSubmit={event => {
      event.preventDefault();
      void act(async () => setRoom(await joinInvite(token, inviteCode.trim())));
    }}>
      <label>Invite code<input value={inviteCode} onChange={event => setInviteCode(event.target.value)} placeholder="Enter room code" required /></label>
      <button className="clover-button clover-primary" disabled={busy || !inviteCode.trim()}>Join room</button>
    </form>
    <button className="clover-button clover-quiet" disabled={busy} onClick={() => void act(async () => {
      await logout(token);
      setSession(undefined);
      setQueue(undefined);
    })}>Sign out</button>
  </>;
}
