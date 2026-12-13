import { useEffect, useState } from 'react';
import { rematch } from '../api/rooms';
import { RematchPanel } from './RematchPanel';
import type { View } from '../../../domain/match';
import type { OverlayName } from '../../../shared/helpers/fxMode';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { FxClip } from '../../../shared/ui/FxClip';
import { ArchivedMatch } from '../../replay/components/ArchivedMatch';
import type { ArenaPlayerPortrait } from '../../table/components/ArenaSeats';
import { MvpResult } from '../../result/components/MvpResult';
import { addEvents, emptyTally, type Tally } from '../../result/helpers/standings';
import { archivedEvents } from '../../replay/api/replay';
import { heroFace, heroMvp, isHero } from '../../season/heroes';
import { characterArt } from '../../table/components/MatchCharacterAvatar';
import { portraitAsset, seatPortrait } from '../../table/components/ArenaSeats';
import { resultTitle } from '../helpers/resultTitle';
import { useMatchResult } from '../hooks/useMatchResult';
import type { Room, Seat } from '../types';

export function OnlineResult({ id, token, playerId, theme, view, seats, playerSeat, playerPortrait, onExit, onRematchStart }: {
  id: string; token: string; playerId?: string; theme: ThemeId; view?: View; seats?: Seat[]; playerSeat?: number;
  playerPortrait?: ArenaPlayerPortrait; onExit?: () => void;
  /** Joins the game a rematch room starts. */
  onRematchStart?: (gameId: string) => void;
}) {
  const { result, error, waiting, retry } = useMatchResult(id, token);

  const season = [result?.admission?.season_title, result?.admission?.finals && 'Finals match'].filter(Boolean).join(' · ');
  const title = result?.status === 'settled' ? resultTitle(result) : 'Match finished';
  // A Donkey reveal, or the crown for a finals win. Each plays once for this result.
  const settled = result?.status === 'settled' ? result : undefined;
  const clip: OverlayName | undefined = settled?.placement === 'donkey' ? 'donkey-reveal'
    : settled?.admission?.finals && settled.placement === 'escaped' && settled.place === 1 ? 'finals-crown-v2' : undefined;
  const [played, setPlayed] = useState<OverlayName>();
  // Strikes and plays per seat, from the archived events once the match is settled. Best effort.
  const [tally, setTally] = useState<Tally>();
  const [rematchRoom, setRematchRoom] = useState<Room>();
  const [rematchError, setRematchError] = useState('');
  const [rematchBusy, setRematchBusy] = useState(false);
  async function askRematch() {
    if (rematchBusy) return;
    setRematchBusy(true);
    setRematchError('');
    try { setRematchRoom(await rematch(token, id)); }
    catch (failure) { setRematchError(failure instanceof Error ? failure.message : 'Could not open the rematch room.'); }
    finally { setRematchBusy(false); }
  }
  const seatCount = seats?.length ?? 0;
  useEffect(() => {
    if (!settled || !seatCount) return;
    let cancelled = false;
    archivedEvents(id, token).then(events => { if (!cancelled) setTally(addEvents(emptyTally(seatCount), events)); }, () => {});
    return () => { cancelled = true; };
  }, [id, token, settled, seatCount]);
  return <section className={view ? 'match-results-body' : 'panel'} aria-label="Match result">
    {clip && !view && played !== clip && <FxClip key={clip} name={clip} mode="overlay" onDone={() => setPlayed(clip)} />}
    {view ?<CloverHeading title={title} description={season || 'Live match results'} icon="crown" art="archive" character="yuno" />
      : <h2>{title}</h2>}
    {!view && season && <p>{season}</p>}
    {rematchRoom && playerId && <RematchPanel initial={rematchRoom} token={token} playerId={playerId}
      onStart={gameId => onRematchStart?.(gameId)} onClose={() => setRematchRoom(undefined)} />}
    {!rematchRoom && view && seats && playerSeat !== undefined && <MvpResult view={view} hand={view.hand} tally={tally} finals={Boolean(settled?.admission?.finals)}
      points={settled?.rewards ? (settled.rewards.season_points || settled.rewards.coins) : undefined}
      seats={seats.map((seat, index) => ({
        name: seat.display_name, own: index === playerSeat, forfeited: seat.forfeited,
        pose: isHero(seat.character_id) ? heroMvp(seat.character_id) : undefined,
        art: (isHero(seat.character_id) ? heroFace(seat.character_id) : seat.character_id && characterArt(seat.character_id))
          || (seat.bot ? portraitAsset(seatPortrait((index - playerSeat + seats.length) % seats.length, playerPortrait)) : undefined),
      }))}
      rematchLabel={rematchBusy ? 'Opening…' : 'Rematch'} onRematch={() => void askRematch()} shareText={view.escape_order[0] === playerSeat ? 'I escaped first and took the MVP in DonkE.' : 'Can you beat me in DonkE?'} />}
    {rematchError && <p className="error" role="alert">{rematchError}</p>}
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
