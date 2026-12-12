import { useEffect, useState } from 'react';
import { ApiError } from '../../../shared/api/http';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import type { Session } from '../../auth/types';
import { createFinalsRoom } from '../../online/api/rooms';
import { canCreateFinalsTable, finalsSchedule, qualification, standingRows } from '../helpers/finals';
import { useFinals } from '../hooks/useFinals';
import { FxClip } from '../../../shared/ui/FxClip';
import { FinalsTableForm } from './FinalsTableForm';
import { PlayerTitle } from './PlayerTitles';
import './finals.css';

const SHOWN = 10;

/** The player's qualification for the season title, and the finals standings. */
export function FinalsRoad({ seasonId, session, onOpenLobby }: {
  seasonId: string; session?: Session; onOpenLobby: () => void;
}) {
  const token = session?.access_token;
  const { finals, failed, refresh } = useFinals(seasonId, token);
  const { run, busy, error } = useApiAction();
  const [all, setAll] = useState(false);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // The crown plays once per season and browser session, for a player who holds the title.
  const crownKey = 'donke:finals-crown:' + seasonId;
  const [crowned, setCrowned] = useState(false);
  const holds = Boolean(session && finals?.standings.some(entry => entry.player_id === session.player.id && entry.champion));
  const crown = holds && !crowned && !sessionStorage.getItem(crownKey);

  // Nothing shows until the season is known to have finals.
  if (session && !finals && !failed) return null;

  return <section className="season-panel finals-road" aria-labelledby="finals-road-title">
    {crown && <FxClip name="finals-crown-v2" mode="overlay" onDone={() => {
      sessionStorage.setItem(crownKey, '1');
      setCrowned(true);
    }} />}
    <header className="fx-host fx-hero">
      <FxClip name="grimoire-idle" mode="loop" />
      <h3 id="finals-road-title">Your road to Wizard King</h3>
    </header>
    {!session || !token ? <>
      <p>Sign in to track your qualification and play the finals.</p>
      <button className="clover-button" onClick={onOpenLobby}>Sign in</button>
    </> : !finals ? <>
      <p role="alert">Could not load the finals.</p>
      <button className="clover-button" onClick={refresh}>Retry finals</button>
    </> : <>
      <dl>
        <div><dt>Story chapters</dt><dd>{finals.chapters_cleared}/{finals.chapters_total}</dd></div>
        <div><dt>Online points</dt><dd>{finals.online_points}/{finals.online_target}</dd></div>
      </dl>
      <p className="finals-status" data-qualified={finals.qualified}>{qualification(finals)}</p>
      <p>{finalsSchedule(finals, now)}</p>
      {canCreateFinalsTable(finals) && <>
        <FinalsTableForm busy={busy} onCreate={seats => void run(async () => {
          try {
            await createFinalsRoom(token, seats);
          } catch (failure) {
            // The lobby asks for a username or character first, then offers the table again.
            if (!(failure instanceof ApiError && failure.code === 'online_setup_required')) {
              refresh();
              throw failure;
            }
          }
          onOpenLobby();
        })} />
        <p className="finals-note">To join a friend’s finals table, use their room invite or invite code.</p>
      </>}
      {error && <p className="error" role="alert">{error}</p>}

      <h4>Finals standings</h4>
      {finals.standings.length ? <ol className="finals-standings" aria-label="Finals standings">
        {standingRows(finals, session.player.id, all ? finals.standings.length : SHOWN).map(entry =>
          <li key={entry.player_id} data-own={entry.player_id === session.player.id}>
            <span className="finals-rank">{entry.rank ?? '–'}</span>
            <span><strong>{entry.display_name}{entry.player_id === session.player.id && ' (you)'}</strong>
              <PlayerTitle playerId={entry.player_id} title={entry.champion ? finals.title : undefined} />
              <small>{entry.ranked
                ? entry.played + ' played · ' + entry.firsts + (entry.firsts === 1 ? ' first' : ' firsts')
                : 'Unranked · ' + entry.played + ' of ' + finals.min_matches + ' matches'}</small>
            </span>
            <span className="finals-average" title="Average finals score">{entry.average.toFixed(2)}</span>
          </li>)}
      </ol> : <p>No finals matches yet.</p>}
      {finals.standings.length > SHOWN && <button className="clover-button clover-quiet" onClick={() => setAll(!all)}>
        {all ? 'Show fewer' : 'Show all ' + finals.standings.length}</button>}
      <details>
        <summary>How the finals work</summary>
        <p>To qualify, clear all {finals.chapters_total} chapters and earn {finals.online_target} online points in matches with at least two people.</p>
        <p>A finals match scores (players − place) / (players − 1): first place scores 1 and last place 0. The Donkey, a seat a bot took over and anyone still holding cards at the time limit score 0.</p>
        <p>You are ranked on your average after {finals.min_matches} finals matches. Ties go to most first places, then matches played, then online points. The best average takes the title “{finals.title}” when the season closes. A sole qualifier takes it unopposed.</p>
      </details>
    </>}
  </section>;
}
