import { useEffect } from 'react';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { me, signIn } from '../../auth/api/auth';
import { GoogleSignIn } from '../../auth/components/GoogleSignIn';
import type { Session } from '../../auth/types';
import { useLobby } from '../hooks/useLobby';
import { LiveTable } from './LiveTable';
import { LobbyMenu } from './LobbyMenu';
import { QueuedPanel } from './QueuedPanel';
import { RoomPanel } from './RoomPanel';
import './online.css';

export function Online({ theme, active, session, setSession, onMatchActive }: {
  theme: ThemeId; active: boolean; session?: Session; setSession: (session?: Session) => void; onMatchActive: (active: boolean) => void;
}) {
  const lobby = useLobby(session, active);
  const { queue, room, game, error, notice, act, exitGame } = lobby;
  useEffect(() => {
    onMatchActive(active && Boolean(session && game));
    return () => onMatchActive(false);
  }, [active, game, onMatchActive, session]);

  if (!active) return null;

  if (!session) return <>
    <GoogleSignIn onCredential={credential => void act(async () => {
      const tokens = await signIn(credential);
      setSession({ ...tokens, player: await me(tokens.access_token) });
    })} />
    {error && <p className="error" role="alert">{error}</p>}
  </>;

  const token = session.access_token;
  if (game) return <LiveTable key={game} id={game} token={token} playerId={session.player.id} language={session.player.language} theme={theme}
    onExit={exitGame} />;
  const queued = queue?.status === 'queued' || queue?.status === 'matching';
  return <>
    <div className="panel">
      <h1>{room ? 'Match room' : 'Online lobby'}</h1>
      <p>{session.player.display_name} · {session.player.mmr} MMR</p>
      {room ? <RoomPanel lobby={lobby} room={room} session={session} />
        : queued ? <QueuedPanel lobby={lobby} token={token} />
        : <LobbyMenu lobby={lobby} token={token} setSession={setSession} />}
    </div>
    {notice && <p className="notice" role="status">{notice}</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </>;
}
