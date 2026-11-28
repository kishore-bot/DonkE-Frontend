import { useState } from 'react';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { LiveCommentary } from '../../commentary/components/LiveCommentary';
import { liveEventLabel } from '../helpers/liveEventLabel';
import { readCommentary, saveCommentary } from '../helpers/matchPreferences';
import { useLiveMatch } from '../hooks/useLiveMatch';
import { secondsLeft, useMatchClock } from '../hooks/useMatchClock';
import { HandControls } from './HandControls';
import { LiveTrick } from './LiveTrick';
import { OnlineResult } from './OnlineResult';
import { SeatList } from './SeatList';

export function LiveTable({ id, token, playerId, language, theme, onExit }: {
  id: string; token: string; playerId: string; language?: string; theme: ThemeId; onExit: () => void;
}) {
  const { state, selected, setSelected, current, caption, clockOffset, connected, pending, error, submit, leave, reconnect } = useLiveMatch(id, token, onExit);
  const [commentaryEnabled] = useState(() => readCommentary(playerId));
  const view = state?.view;
  const seat = state?.seats.findIndex(item => item.player_id === playerId) ?? -1;
  const preparing = Boolean(state?.prepare_until_ms);
  const finished = state?.status === 'finished';
  const deadline = state?.prepare_until_ms ?? state?.turn_deadline_ms;
  const now = useMatchClock(clockOffset, Boolean(deadline && !finished));
  const remaining = deadline ? secondsLeft(deadline, now) : undefined;
  const turn = view?.turn;
  const ownTurn = turn === seat && !state?.seats[seat]?.bot;
  const activeSeat = turn == null ? undefined : state?.seats[turn];
  const duplicateName = state?.seats.some((entry, index) => index !== turn && entry.display_name === activeSeat?.display_name);
  const turnName = duplicateName && activeSeat?.bot && turn != null
    ? activeSeat.display_name + ' · Seat ' + (turn + 1) : activeSeat?.display_name;
  const playable = connected && ownTurn && !preparing && !finished && (remaining === undefined || remaining > 0);
  const status = finished ? 'Match complete' : !connected ? 'Connecting to table…'
    : preparing ? 'Arrange your hand' : ownTurn ? 'Your turn' : turnName ? turnName + '’s turn' : 'Waiting for the table';
  const batchVoice = current && ['vettu', 'player_escaped', 'game_finished'].includes(current.event.event);
  return <main className="live-match">
    <header className="match-hud">
      <div>
        <span className="match-name">DonkE · Live match</span>
        <h1>{status}</h1>
        {state?.admission?.season_title && !finished && <small>{state.admission.season_title}</small>}
      </div>
      {remaining !== undefined && !finished && <div className="match-clock" data-urgent={remaining <= 10 && !preparing && ownTurn}>
        <span>{preparing ? 'Hand setup' : 'Time left'}</span>
        <strong aria-label="Seconds remaining">{remaining}<small>s</small></strong>
      </div>}
    </header>
    <div className="match-actions">
      <LiveCommentary game={id} token={token} language={language} initiallyEnabled={commentaryEnabled}
        onPreference={enabled => saveCommentary(playerId, enabled)}
        cue={current && state ? { sequence: current.sequence, kind: current.event.event, caption: liveEventLabel(current.event, state.seats, seat), serverVoice: Boolean(batchVoice) } : undefined} />
      <button onClick={leave}>{finished ? 'Back to lobby' : 'Leave match'}</button>
    </div>
    {error && state?.status !== 'finished' && <p className="error" role="alert">{error} {!connected && <button onClick={reconnect}>Reconnect</button>}</p>}
    {state && view && <>
      <SeatList seats={state.seats} view={view} you={seat} />
      <LiveTrick cards={current?.cards ?? view.table} event={current?.event} seats={state.seats} you={seat} preparing={preparing} />
      {caption && <p className="match-caption" role="status">{liveEventLabel(caption, state.seats, seat)}</p>}
      {finished ? !current && <OnlineResult id={id} token={token} theme={theme} />
        : <HandControls playerId={playerId} gameId={id} view={view} preparing={preparing} playable={playable} pending={pending} selected={selected}
          onSelect={setSelected} onPlay={submit} />}
    </>}
  </main>;
}
