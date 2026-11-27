import { useState } from 'react';
import { useApiAction } from '../../shared/useApiAction';
import { logout, me } from '../online/api';
import type { Session } from '../online/Online';

export function Account({ session, setSession, signIn }: {
  session?: Session; setSession: (session?: Session) => void; signIn: () => void;
}) {
  const { run, busy, error } = useApiAction();
  const [copied, setCopied] = useState(false);

  return <section className="panel">
    <h2>{session?.player.display_name ?? 'Guest'}</h2>
    {session ? <>
      <p>{session.player.mmr} MMR</p>
      <label>Player ID<input readOnly value={session.player.id} onFocus={event => event.target.select()} /></label>
      <div className="player-actions">
        <button disabled={busy} onClick={() => void run(async () => {
          await navigator.clipboard.writeText(session.player.id);
          setCopied(true);
        })}>{copied ? 'Copied' : 'Copy ID'}</button>
        <button disabled={busy} onClick={() => void run(async () => {
          setSession({ ...session, player: await me(session.access_token) });
        })}>Refresh profile</button>
        <button disabled={busy} onClick={() => void run(async () => {
          await logout(session.access_token);
          setSession(undefined);
        })}>Sign out</button>
      </div>
    </> : <button onClick={signIn}>Sign in</button>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
