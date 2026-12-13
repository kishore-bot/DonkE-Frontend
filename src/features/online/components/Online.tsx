import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { ApiError } from '../../../shared/api/http';
import { CloverAvatar } from '../../../shared/ui/CloverAvatar';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { logout, me, signIn } from '../../auth/api/auth';
import { GoogleSignIn } from '../../auth/components/GoogleSignIn';
import { PlayerTitle } from '../../finals/components/PlayerTitles';
import type { Session } from '../../auth/types';
import { loadPlaySetup, savePlaySetup, type PlaySetup } from '../api/playSetup';
import { useLobby } from '../hooks/useLobby';
import { LiveTable } from './LiveTable';
import { LobbyMenu } from './LobbyMenu';
import { MatchCharacterAvatar, matchCharacter } from '../../table/components/MatchCharacterAvatar';
import { PlaySetupForm } from './PlaySetupForm';
import { QueuedPanel } from './QueuedPanel';
import { RoomPanel } from './RoomPanel';
import './online.css';

export function Online({ theme, active, session, setSession, onMatchActive, onShowRules, onPractice }: {
  theme: ThemeId; active: boolean; session?: Session; setSession: Dispatch<SetStateAction<Session | undefined>>; onMatchActive: (active: boolean) => void;
  onShowRules: () => void; onPractice: () => void;
}) {
  const lobby = useLobby(session, active);
  const { queue, room, game, error, notice, act, exitGame, setupCheck } = lobby;
  const [setup, setSetup] = useState<PlaySetup>();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [setupError, setSetupError] = useState('');
  const [retry, setRetry] = useState(0);
  const token = session?.access_token;

  useEffect(() => {
    onMatchActive(active && Boolean(session && game));
    return () => onMatchActive(false);
  }, [active, game, onMatchActive, session]);

  useEffect(() => {
    if (!active || !token || game || saving) return;
    const access = token;
    let cancelled = false;
    let timer: number;
    async function refresh() {
      try {
        const next = await loadPlaySetup(access);
        if (!cancelled) { setSetup(next); setLoadError(''); }
      } catch (failure) {
        if (!cancelled) {
          setSetup(undefined);
          setLoadError(failure instanceof Error ? failure.message : 'Could not load your setup.');
        }
      } finally {
        if (!cancelled) timer = window.setTimeout(() => void refresh(), 30_000);
      }
    }
    void refresh();
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [active, token, game, saving, retry, setupCheck]);

  async function save(characterId: string, name?: string) {
    if (!session || !setup) return;
    const playerId = session.player.id;
    setSaving(true);
    setSetupError('');
    try {
      const next = await savePlaySetup(session.access_token, setup.season_id, characterId, name);
      setSetup(next);
      setEditing(false);
      setSession(current => current?.player.id === playerId
        ? { ...current, player: { ...current.player, display_name: next.display_name } } : current);
    } catch (failure) {
      setSetupError(failure instanceof Error ? failure.message : 'Could not save your setup.');
      if (failure instanceof ApiError && failure.code === 'season_changed') setSetup(undefined);
    } finally {
      setSaving(false);
    }
  }

  if (!active) return null;

  if (!session) return <main className="clover-page online-entry">
    <GoogleSignIn onPractice={onPractice} onCredential={credential => void act(async () => {
      const tokens = await signIn(credential);
      setSession({ ...tokens, player: await me(tokens.access_token) });
    })} />
    {error && <p className="error" role="alert">{error}</p>}
  </main>;

  const access = session.access_token;
  if (game) return <LiveTable key={game} id={game} token={access} playerId={session.player.id} theme={theme} characterId={setup?.character_id}
    onExit={exitGame} onRematchStart={lobby.startGame} onShowRules={onShowRules} />;
  if (!setup) return <main className="clover-page online-entry">
    <CloverHeading title="Play online" icon="blades" character="yami" />
    {loadError ? <><p role="alert">{loadError}</p><button className="clover-button" onClick={() => {
      setLoadError(''); setRetry(value => value + 1);
    }}>Retry</button></> : <p role="status">Loading your player setup…</p>}
  </main>;
  const required = setup.display_name_required || Boolean(setup.season_id && !setup.character_id);
  if (required || editing) return <main className="clover-page online-entry">
    <PlaySetupForm key={setup.season_id ?? 'off-season'} setup={setup} saving={saving} onSave={(id, name) => void save(id, name)}
      onCancel={required ? undefined : () => { setEditing(false); setSetupError(''); }} />
    {setupError && <p className="error" role="alert">{setupError}</p>}
    {required && <button className="clover-button clover-quiet" disabled={saving || lobby.busy} onClick={() => void act(async () => {
      await logout(access);
      setSession(undefined);
    })}>Sign out</button>}
    {error && <p className="error" role="alert">{error}</p>}
  </main>;

  const queued = queue?.status === 'queued' || queue?.status === 'matching' || queue?.status === 'matched';
  const character = matchCharacter(setup.character_id) ?? setup.season_cast.find(item => item.id === setup.character_id);
  return <main className="clover-page online-entry">
    {room ? <RoomPanel lobby={lobby} room={room} session={session} characterId={setup.character_id} />
      : queued ? <QueuedPanel lobby={lobby} token={access} />
      : <>
        <CloverHeading title="Online lobby" icon="blades" character="yami" />
        <LobbyMenu lobby={lobby} token={access} seasonId={setup.season_id ?? undefined} setSession={setSession} identity={
          <div className="lobby-player">
            <p className="lobby-identity">{character ? <MatchCharacterAvatar id={character.id} /> : <CloverAvatar name={setup.display_name} />}
              <span><strong>{setup.display_name}</strong><PlayerTitle playerId={session.player.id} /><small>{session.player.mmr} MMR{character ? ' · ' + character.name : ''}</small></span></p>
            <ExpressivePressable className="clover-button" feedback="tap" disabled={lobby.busy} onPress={() => setEditing(true)}>
              {character ? 'Change character' : 'Choose character'}
            </ExpressivePressable>
          </div>} />
      </>}
    {notice && <p className="notice" role="status">{notice}</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </main>;
}
