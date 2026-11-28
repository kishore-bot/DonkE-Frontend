import { useRef, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { ApiError } from '../../../shared/api/http';
import { logout, me } from '../../auth/api/auth';
import type { Session } from '../../auth/types';

export function Account({ session, setSession, signIn }: {
  session?: Session; setSession: (session?: Session) => void; signIn: () => void;
}) {
  const { run, busy, error } = useApiAction();
  const [copied, setCopied] = useState(false);
  const [copyHint, setCopyHint] = useState('');
  const playerId = useRef<HTMLInputElement>(null);

  return <section className="panel">
    <h2>{session?.player.display_name ?? 'Guest'}</h2>
    {session ? <>
      <p>{session.player.mmr} MMR</p>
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
    </> : <button onClick={signIn}>Sign in</button>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
