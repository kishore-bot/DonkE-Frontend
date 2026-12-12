import type { View } from '../../../domain/match';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ArchivedMatch } from '../../replay/components/ArchivedMatch';
import type { ArenaPlayerPortrait } from '../../table/components/ArenaSeats';
import { MatchPlacements } from '../../table/components/MatchPlacements';
import { resultTitle } from '../helpers/resultTitle';
import { useMatchResult } from '../hooks/useMatchResult';
import type { Seat } from '../types';

export function OnlineResult({ id, token, theme, view, seats, playerSeat, playerPortrait, onExit }: {
  id: string; token: string; theme: ThemeId; view?: View; seats?: Seat[]; playerSeat?: number;
  playerPortrait?: ArenaPlayerPortrait; onExit?: () => void;
}) {
  const { result, error, waiting, retry } = useMatchResult(id, token);

  const season = [result?.admission?.season_title, result?.admission?.finals && 'Finals match'].filter(Boolean).join(' · ');
  const title = result?.status === 'settled' ? resultTitle(result) : 'Match finished';
  return <section className={view ? 'match-results-body' : 'panel'} aria-label="Match result">
    {view ? <CloverHeading title={title} description={season || 'Live match results'} icon="crown" art="archive" character="yuno" />
      : <h2>{title}</h2>}
    {!view && season && <p>{season}</p>}
    {view && seats && playerSeat !== undefined && <MatchPlacements view={view} playerSeat={playerSeat} playerPortrait={playerPortrait}
      seats={seats.map(seat => ({ playerId: seat.player_id, name: seat.display_name, bot: seat.bot, forfeited: seat.forfeited, characterId: seat.character_id }))} />}
    {result?.status === 'settled' ? <>
      {result.place !== null && <p>Escape place {result.place}</p>}
      {result.rewards && <ul className="player-list" aria-label="Settled rewards">
        <li><span><CloverIcon name="coin" /> Match coins</span><strong>{result.rewards.coins}</strong></li>
        {result.rewards.season_points > 0 && <li><span>Season points</span><strong>{result.rewards.season_points}</strong></li>}
        {result.rewards.bank_coins > 0 && <li><span>Season bank coins</span><strong>{result.rewards.bank_coins}</strong></li>}
        {result.rewards.mmr_delta !== 0 && <li><span>Rating change</span><strong>{result.rewards.mmr_delta > 0 ? '+' : ''}{result.rewards.mmr_delta} MMR</strong></li>}
      </ul>}
    </> : <>
      {error ? <p role="alert">{error}</p>
        : <p role="status">{waiting ? 'Confirming rewards…' : 'Rewards are still settling.'}</p>}
      {!waiting && <button onClick={retry}>Retry result</button>}
    </>}
    {(result?.status === 'settled' || error) && <ArchivedMatch gameId={id} token={token} theme={theme} />}
    {onExit && <button className="clover-button clover-primary" onClick={onExit}>Return to lobby</button>}
  </section>;
}
