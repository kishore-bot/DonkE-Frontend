import { useRef, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { CloverAvatar } from '../../../shared/ui/CloverAvatar';
import { ApiError } from '../../../shared/api/http';
import { logout, me } from '../../auth/api/auth';
import type { Session } from '../../auth/types';
import { PlayerTitle } from '../../finals/components/PlayerTitles';

import { PlayerLoadout, usePlayerFrame } from '../../progress/components/PlayerEquipment';

export function Account({ session, setSession, signIn }: {
  session?: Session; setSession: (session?: Session) => void; signIn: () => void;
}) {
  const { run, busy, error } = useApiAction();
  const [copied, setCopied] = useState(false);
  const [copyHint, setCopyHint] = useState('');
  const playerId = useRef<HTMLInputElement>(null);
  const frame = usePlayerFrame();
  const name = session?.player.display_name ?? 'Guest';

  return <section className="panel">
    <div className="account-identity" data-player-frame={frame}><CloverAvatar name={name} player />
      <div><h2>{name}</h2><PlayerTitle playerId={session?.player.id} /><p>{session ? session.player.mmr + ' MMR' : 'Guest profile'}</p>{session && <PlayerLoadout />}</div>
    </div>
    {session ? <>
      <label>Player ID<input ref={playerId} readOnly value={session.player.id} onFocus={event => event.target.select()} /></label>
      <div className="player-actions">
        <button disabled={busy} onClick={() => void run(async () => {
          setCopied(false);
          setCopyHint('');
          try {
            await navigator.clipboard.writeText(session.player.id);
            setCopied(true);
          } catch {
            playerId.current?.focus();
            playerId.current?.select();
            setCopyHint('Player ID selected. Use your device’s Copy command.');
          }
        })}>{copied ? 'Copied' : 'Copy ID'}</button>
        <button disabled={busy} onClick={() => void run(async () => {
          setSession({ ...session, player: await me(session.access_token) });
        })}>Refresh profile</button>
        <button disabled={busy} onClick={() => void run(async () => {
          // An already-ended session has nothing left to revoke on the server.
          await logout(session.access_token).catch(error => { if (!(error instanceof ApiError && error.status === 401)) throw error; });
          setSession(undefined);
        })}>Sign out</button>
      </div>
      {copyHint && <p role="status">{copyHint}</p>}
    </> : <button className="primary" onClick={signIn}>Sign in</button>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
