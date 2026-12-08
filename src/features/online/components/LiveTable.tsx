import { useEffect, useMemo, useRef } from 'react';
import { cue } from '../../../shared/feedback/cues';
import { useTableCues } from '../../table/hooks/useTableCues';
import { useSuitVoids } from '../../table/hooks/useSuitVoids';
import { cosmeticEmoteLabel, eventReward } from '../../../domain/eventEmotes';
import { EventShowcase } from '../../season/components/EventShowcase';
import { MatchCharacterAvatar, matchCharacter } from '../../table/components/MatchCharacterAvatar';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { ManaAtmosphere } from '../../../shared/ui/ManaAtmosphere';
import { ScrollRegion } from '../../../shared/ui/ScrollRegion';
import { ArenaSeats, seatPortrait } from '../../table/components/ArenaSeats';
import { TrickBoard } from '../../table/components/TrickBoard';
import { matchEventLabel } from '../../table/helpers/matchEventLabel';
import { TableVoice } from '../../voice/components/TableVoice';
import { useLiveMatch } from '../hooks/useLiveMatch';
import { secondsLeft, useMatchClock } from '../hooks/useMatchClock';
import { HandControls } from './HandControls';
import { OnlineResult } from './OnlineResult';
import { TableSocial, tableEmotes } from './TableSocial';

export function LiveTable({ id, token, playerId, theme, onExit, onShowRules }: {
  id: string; token: string; playerId: string; theme: ThemeId; onExit: () => void; onShowRules: () => void;
}) {
  const { state, selected, setSelected, current, caption, clockOffset, connected, pending, error, submit, leave, reconnect,
    feed, socialError, sendSocial } = useLiveMatch(id, token, onExit);
  const view = state?.view;
  const seat = state?.seats.findIndex(item => item.player_id === playerId) ?? -1;
  const preparing = Boolean(state?.prepare_until_ms);
  const finished = state?.status === 'finished';
  const deadline = state?.prepare_until_ms ?? state?.turn_deadline_ms;
  const now = useMatchClock(clockOffset, Boolean(deadline && !finished), deadline);
  const remaining = deadline ? secondsLeft(deadline, now) : undefined;
  const turn = view?.turn;
  const ownTurn = turn === seat && !state?.seats[seat]?.bot;
  const activeSeat = turn == null ? undefined : state?.seats[turn];
  const duplicateName = state?.seats.some((entry, index) => index !== turn && entry.display_name === activeSeat?.display_name);
  const turnName = duplicateName && activeSeat?.bot && turn != null
    ? activeSeat.display_name + ' · Seat ' + (turn + 1) : activeSeat?.display_name;
  // The turn opens once the earlier moves have been shown.
  const showing = Boolean(current);
  const playable = connected && ownTurn && !showing && !preparing && !finished && (remaining === undefined || remaining > 0);
  const names = state?.seats.map(item => item.display_name) ?? [];
  const actor = current?.event.seat;
  const status = finished ? 'Match complete' : !connected ? 'Connecting to table…'
    : preparing ? 'Arrange your hand'
    : showing ? (actor === undefined ? 'Watch the table' : actor === seat ? 'Your move' : (names[actor] ?? 'A player') + '’s move')
    : ownTurn ? 'Your turn' : turnName ? turnName + '’s turn' : 'Waiting for the table';
  const portrait = theme === 'tempest' ? 'storm' : 'ember';
  const lastReaction = useMemo(() => [...feed].reverse().find(item => item.kind === 'emote'), [feed]);
  const sender = lastReaction && state?.seats[lastReaction.seat];
  const performer = sender?.character_name ?? matchCharacter(sender?.character_id)?.name ?? sender?.character_id;
  const player = lastReaction?.seat === seat ? 'You' : sender?.display_name ?? 'A player';
  const emoteAge = lastReaction ? now - Number(lastReaction.id.split('-')[0]) : Infinity;
  const resultVisible = finished && !current;
  // Voice chat needs another person at the table; bots cannot talk.
  const company = state?.seats.some(item => !item.bot && item.player_id && item.player_id !== playerId);
  useTableCues({ view, current, playing: showing, you: seat, error });
  const voids = useSuitVoids(current, id);
  // A warning tick and call-out with ten seconds left on your own turn.
  const warned = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    if (!ownTurn || preparing || finished || remaining === undefined || remaining > 10 || remaining <= 0) return;
    if (warned.current === deadline) return;
    warned.current = deadline;
    cue('warning');
  }, [ownTurn, preparing, finished, remaining, deadline]);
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
      <ExpressivePressable className="arena-control arena-icon-action" feedback="tap" onPress={onShowRules}><CloverIcon name="book" />Rules</ExpressivePressable>
      <ExpressivePressable className="arena-control" feedback="tap" onPress={leave}>{finished ? 'Back to lobby' : 'Leave match'}</ExpressivePressable>
      {company && <TableVoice gameId={id} token={token} />}
    </div>
    {!connected && !finished && <section className="arena-recovery">
      <div className="queue-sigil" data-error={Boolean(error)}><CloverIcon name="clover" /></div>
      <div><strong>{error ? 'Connection interrupted' : 'Connecting to the table'}</strong>
        {error && <p role="alert">{error}</p>}</div>
      {error && <button className="clover-button" onClick={reconnect}>Reconnect</button>}
    </section>}
    {connected && error && !finished && <p className="error" role="alert">{error}</p>}
    {state && view && <>
      {preparing ? <CloverHeading title="Hand preparation" character={portrait === 'storm' ? 'yuno' : 'asta'} description="Choose how to arrange your cards" icon="cards" />
        : <ScrollRegion>
        {resultVisible ? <div className="clover-page match-results">
          <OnlineResult id={id} token={token} theme={theme} view={view} seats={state.seats} playerSeat={seat} playerPortrait={portrait} onExit={leave} />
        </div> : <div className="arena-battlefield">
          <ManaAtmosphere character={portrait === 'storm' ? 'yuno' : 'asta'} />
          <ArenaSeats seats={state.seats.flatMap((item, index) => index === seat ? [] : [{
            index, name: item.display_name, portrait: seatPortrait((index - seat + state.seats.length) % state.seats.length, portrait),
            characterId: item.character_id, characterName: item.character_name,
            count: view.card_counts[index] ?? 0, bot: item.bot,
            status: view.escape_order.includes(index) ? 'escaped' : item.forfeited ? 'forfeited' : view.turn === index ? 'turn' : 'waiting',
            voids: voids.get(index),
          }])} />
          <div className="arena-trick-zone">
            <TrickBoard cards={current?.cards ?? view.table} event={current?.event} names={names} you={seat} />
            {caption && <p className="match-caption" role="status">{matchEventLabel(caption, names, seat)}</p>}
            {lastReaction && emoteAge >= 0 && emoteAge < 4500 && (
              eventReward(lastReaction.value) && performer
                ? <div className="event-reaction" key={lastReaction.id}><EventShowcase id={sender?.character_id}
                  name={performer} sku={lastReaction.value} player={player} /></div>
                : <p className="arena-reaction" role="status" key={lastReaction.id}>
                  {sender?.character_id && <MatchCharacterAvatar id={sender.character_id} />}
                  {player}{performer && ' · ' + performer} · {tableEmotes[lastReaction.value] ?? cosmeticEmoteLabel(lastReaction.value) ?? 'Emote'}
                </p>
            )}
          </div>
        </div>}
      </ScrollRegion>}
      {!finished && <HandControls playerId={playerId} gameId={id} view={view} preparing={preparing} playable={playable} pending={pending} selected={selected}
        playerName={state.seats[seat]?.bot ? 'Your seat · Bot' : 'You'} portrait={portrait}
        characterId={state.seats[seat]?.character_id} characterName={state.seats[seat]?.character_name}
        tools={<TableSocial character={state.seats[seat]?.character_id} feed={feed} seats={state.seats} connected={connected} turnSeconds={playable ? remaining : undefined}
          error={socialError} onSend={sendSocial} />}
        onSelect={setSelected} onPlay={submit} />}
    </>}
  </main>;
}
