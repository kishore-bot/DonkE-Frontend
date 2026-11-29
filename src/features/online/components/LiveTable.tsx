import { useState } from 'react';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../../shared/ui/ScrollRegion';
import { LiveCommentary } from '../../commentary/components/LiveCommentary';
import { ArenaSeats, seatPortrait } from '../../table/components/ArenaSeats';
import { liveEventLabel } from '../helpers/liveEventLabel';
import { readCommentary, saveCommentary } from '../helpers/matchPreferences';
import { useLiveMatch } from '../hooks/useLiveMatch';
import { secondsLeft, useMatchClock } from '../hooks/useMatchClock';
import { HandControls } from './HandControls';
import { LiveTrick } from './LiveTrick';
import { OnlineResult } from './OnlineResult';
import { TableSocial, tableEmotes } from './TableSocial';

export function LiveTable({ id, token, playerId, language, theme, onExit, onShowRules }: {
  id: string; token: string; playerId: string; language?: string; theme: ThemeId; onExit: () => void; onShowRules: () => void;
}) {
  const { state, selected, setSelected, current, caption, clockOffset, connected, pending, error, submit, leave, reconnect,
    feed, socialError, sendSocial } = useLiveMatch(id, token, onExit);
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
  const portrait = theme === 'tempest' ? 'storm' : 'ember';
  const lastReaction = feed.at(-1);
  const emoteAge = lastReaction ? now - Number(lastReaction.id.split('-')[0]) : Infinity;
  const resultVisible = finished && !current;
  return <main className="arena-match" data-preparing={preparing} data-finished={resultVisible}>
    <header className="arena-hud">
      <div>
        <span className="arena-hall-title"><CloverIcon name="spade" />DonKE Match</span>
        <span className="arena-kicker">Clover Kingdom · Live match{state?.admission?.season_title ? ' · ' + state.admission.season_title : ''}</span>
        <h1 aria-live="polite" data-own-turn={playable}>{status}</h1>
      </div>
      {remaining !== undefined && !finished && <div className="match-clock" data-urgent={remaining <= 10 && !preparing && ownTurn}>
        <span><CloverIcon name="clock" />{preparing ? 'Hand setup' : 'Time left'}</span>
        <strong aria-label="Seconds remaining">{remaining}<small>s</small></strong>
      </div>}
    </header>
    <div className="arena-tools arena-live-tools">
      <LiveCommentary game={id} token={token} language={language} initiallyEnabled={commentaryEnabled}
        onPreference={enabled => saveCommentary(playerId, enabled)}
        cue={current && state ? { sequence: current.sequence, kind: current.event.event, caption: liveEventLabel(current.event, state.seats, seat), serverVoice: Boolean(batchVoice) } : undefined} />
      <ExpressivePressable className="arena-control arena-icon-action" feedback="tap" onPress={onShowRules}><CloverIcon name="book" />Rules</ExpressivePressable>
      <ExpressivePressable className="arena-control" feedback="tap" onPress={leave}>{finished ? 'Back to lobby' : 'Leave match'}</ExpressivePressable>
    </div>
    {!connected && !finished && <section className="arena-recovery">
      <div className="queue-sigil" data-error={Boolean(error)}><CloverIcon name="clover" /></div>
      <div><strong>{error ? 'Connection interrupted' : 'Connecting to the table'}</strong>
        {error && <p role="alert">{error}</p>}</div>
      {error && <button className="clover-button" onClick={reconnect}>Reconnect</button>}
    </section>}
    {connected && error && !finished && <p className="error" role="alert">{error}</p>}
    {state && view && <>
      {preparing ? <CloverHeading title="Hand preparation" description="Choose how to arrange your cards" icon="cards" />
        : <ScrollRegion>
        {resultVisible ? <div className="clover-page match-results">
          <OnlineResult id={id} token={token} theme={theme} view={view} seats={state.seats} playerSeat={seat} playerPortrait={portrait} onExit={leave} />
        </div> : <div className="arena-battlefield">
          <ArenaSeats seats={state.seats.flatMap((item, index) => index === seat ? [] : [{
            index, name: item.display_name, portrait: seatPortrait((index - seat + state.seats.length) % state.seats.length, portrait),
            characterId: item.character_id, characterName: item.character_name,
            count: view.card_counts[index] ?? 0, bot: item.bot,
            status: view.escape_order.includes(index) ? 'escaped' : item.forfeited ? 'forfeited' : view.turn === index ? 'turn' : 'waiting',
          }])} />
          <div className="arena-trick-zone">
            <LiveTrick cards={current?.cards ?? view.table} event={current?.event} seats={state.seats} you={seat} />
            {caption && <p className="match-caption" role="status">{liveEventLabel(caption, state.seats, seat)}</p>}
            {lastReaction?.kind === 'emote' && emoteAge >= 0 && emoteAge < 4500 && <p className="arena-reaction" role="status">
              {lastReaction.seat === seat ? 'You' : state.seats[lastReaction.seat]?.display_name ?? 'A player'} · {tableEmotes[lastReaction.value] ?? 'Emote'}
            </p>}
          </div>
        </div>}
      </ScrollRegion>}
      {!finished && <HandControls playerId={playerId} gameId={id} view={view} preparing={preparing} playable={playable} pending={pending} selected={selected}
        playerName={state.seats[seat]?.bot ? 'Your seat · Bot' : 'You'} portrait={portrait}
        characterId={state.seats[seat]?.character_id} characterName={state.seats[seat]?.character_name}
        tools={<TableSocial feed={feed} seats={state.seats} connected={connected} turnSeconds={playable ? remaining : undefined}
          error={socialError} onSend={sendSocial} />}
        onSelect={setSelected} onPlay={submit} />}
    </>}
  </main>;
}
