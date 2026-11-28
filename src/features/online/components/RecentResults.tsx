import { useState } from 'react';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { recentResults } from '../api/results';
import type { Placement, RecentMatch } from '../types';
import { OnlineResult } from './OnlineResult';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' });
const placements: Record<Placement, string> = { escaped: 'Escaped', donkey: 'Donkey', forfeited: 'Forfeited', holding: 'Still holding cards' };

export function RecentResults({ token, theme }: { token: string; theme: ThemeId }) {
  const [matches, setMatches] = useState<RecentMatch[]>();
  const [selected, setSelected] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try { setMatches(await recentResults(token)); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not load recent matches.'); }
    finally { setLoading(false); }
  }

  return <section className="panel">
    <h2>Recent matches</h2>
    {!matches && <button disabled={loading} onClick={() => void load()}>
      {loading ? 'Loading…' : error ? 'Retry match history' : 'Show recent matches'}
    </button>}
    {error && <p role="alert">{error}</p>}
    {matches && (matches.length ? <ul className="player-list">{matches.map((match, index) => <li key={match.game_id}>
      <span>
        <strong>Match {index + 1}{match.mode ? (match.mode === 'ranked' ? ' · Ranked' : ' · Classic') : ''}{match.placement ? ' · ' + placements[match.placement] : ''}</strong>
        <small><time dateTime={match.finished_at}>{dateFormat.format(new Date(match.finished_at))}</time></small>
      </span>
      <button aria-pressed={selected === match.game_id} onClick={() => setSelected(
        current => current === match.game_id ? undefined : match.game_id
      )}>{selected === match.game_id ? 'Close result' : 'Open result'}</button>
    </li>)}</ul> : <p>No finished online matches yet.</p>)}
    {selected && <OnlineResult key={selected} id={selected} theme={theme} token={token} />}
  </section>;
}
