import { useEffect, useRef, useState } from 'react';
import { playSound } from '../../../shared/audio/sfx';
import { cue } from '../../../shared/feedback/cues';
import { useTableCues } from '../../table/hooks/useTableCues';
import { useSuitVoids } from '../../table/hooks/useSuitVoids';
import { heroMvp, heroPortrait, isHero } from '../../season/heroes';
import { matchCharacter } from '../../table/components/MatchCharacterAvatar';
import { TableReaction } from '../../table/components/TableReaction';
import { donkeyEmoteArt } from '../../../domain/emotes';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { ManaAtmosphere } from '../../../shared/ui/ManaAtmosphere';
import { ScrollRegion } from '../../../shared/ui/ScrollRegion';
import { ArenaSeats, seatPortrait } from '../../table/components/ArenaSeats';
import { TableBackdrop } from '../../table/components/TableBackdrop';
import { TrickBoard } from '../../table/components/TrickBoard';
import { matchEventLabel } from '../../table/helpers/matchEventLabel';
import { FxClip, useFxOverlay } from '../../../shared/ui/FxClip';
import { TableVoice } from '../../voice/components/TableVoice';
import { TurnBanner } from '../../table/components/TurnBanner';
import { useCommentaryVoice } from '../../table/hooks/useCommentaryVoice';
import { useTurnClock } from '../../table/hooks/useTurnClock';
import { useLiveMatch } from '../hooks/useLiveMatch';
import { secondsLeft, useMatchClock } from '../hooks/useMatchClock';
import { HandControls } from './HandControls';
import { OnlineResult } from './OnlineResult';
import { TableSocial, emoteLabel } from './TableSocial';
import type { TableFeedEntry } from '../types';

export function LiveTable({ id, token, playerId, theme, characterId: chosenCharacter, onExit, onShowRules, onRematchStart }: {
  id: string; token: string; playerId: string; theme: ThemeId; onExit: () => void; onShowRules: () => void;
  /** Joins the game a rematch room starts. */
  onRematchStart?: (gameId: string) => void;
  /** The character this player chose, used for their own seat while the table's seat data has none. */
  characterId?: string | null;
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
  // An emote shows for a few seconds from when it arrives here. It is timed locally: the id
  // carries the server's clock, which can sit minutes away from this device's.
  const latestEmote = feed.findLast(item => item.kind === 'emote');
  const [reaction, setReaction] = useState<TableFeedEntry>();
  const joinedAt = useRef(0);
  const seenEmote = useRef<string>(undefined);
  const sentAt = useRef(0);
  useEffect(() => { if (connected && !joinedAt.current) joinedAt.current = Date.now(); }, [connected]);
  // Warm the heroes' victory poses so the MVP screen paints them the moment the match ends.
  const seatHeroes = (state?.seats ?? []).map(item => item.character_id).filter(isHero).join(",");
  useEffect(() => { for (const hero of seatHeroes ? seatHeroes.split(",") : []) if (isHero(hero)) { const image = new Image(); image.src = heroMvp(hero); } }, [seatHeroes]);
  useEffect(() => {
    if (!latestEmote || seenEmote.current === latestEmote.id) return;
    seenEmote.current = latestEmote.id;
    // The recent feed the socket replays on joining is not news.
    const justSent = Date.now() - sentAt.current < 5000 && latestEmote.seat === seat;
    // Just after joining, an emote older than two seconds is part of that replay. (Only the first moments are judged by the server's
    // clock, which may differ a little from this device's; later arrivals are always shown.)
    const old = Date.now() + clockOffset - Number(latestEmote.id.split('-')[0]) > 2000;
    if (!justSent && (!joinedAt.current || (Date.now() - joinedAt.current < 1500 && old))) return;
    setReaction(latestEmote);
    const timer = window.setTimeout(() => setReaction(undefined), 4500);
    return () => window.clearTimeout(timer);
  }, [latestEmote]);
  const sender = reaction && state?.seats[reaction.seat];
  const performer = sender?.character_name ?? matchCharacter(sender?.character_id)?.name ?? sender?.character_id;
  const player = reaction?.seat === seat ? 'You' : sender?.display_name ?? 'A player';
  const resultVisible = finished && !current;
  // Another player's Donkey picture pops over their seat art, never over the name badge or the trick.
  const seatEmote = reaction && reaction.seat !== seat && donkeyEmoteArt(reaction.value) ? reaction : undefined;
  const reactionNode = reaction && <TableReaction key={reaction.id} own={reaction.seat === seat} place={seatEmote ? 'seat' : undefined}
    sku={reaction.value} character={sender?.character_id ?? (reaction.seat === seat ? chosenCharacter : undefined)} performer={performer} player={player}
    label={emoteLabel(reaction.value)} />;
  // Voice chat needs another person at the table; bots cannot talk.
  const company = state?.seats.some(item => !item.bot && item.player_id && item.player_id !== playerId);
  const fx = useFxOverlay();
  useTableCues({ view, current, playing: showing, you: seat, error, onFx: fx.play });
  const voids = useSuitVoids(current, id);
  const turnClock = useTurnClock(state?.turn_deadline_ms, Boolean(connected && !preparing && !finished && !showing), clockOffset);
  useCommentaryVoice(id, token, current);
  // A warning tick and call-out with ten seconds left on your own turn.
  const warned = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    if (!ownTurn || preparing || finished || remaining === undefined || remaining > 10 || remaining <= 0) return;
    if (warned.current === deadline) return;
    warned.current = deadline;
    cue('warning');
  }, [ownTurn, preparing, finished, remaining, deadline]);
  // A soft tick each second of the last five on your own turn.
  useEffect(() => {
    if (ownTurn && !preparing && !finished && remaining !== undefined && remaining > 0 && remaining <= 5) playSound('tick');
  }, [ownTurn, preparing, finished, remaining]);
  // The table art has a Black Clover character baked in; a free hero is drawn over it.
  const ownCharacter = state?.seats[seat]?.character_id ?? chosenCharacter;
  const heroArt = isHero(ownCharacter) ? heroPortrait(ownCharacter) : undefined;
  return <main className="arena-match" data-preparing={preparing} data-finished={resultVisible} data-hero={heroArt && !preparing && !resultVisible || undefined}>
    {heroArt && !preparing && !resultVisible && <img className="arena-hero-art" src={heroArt} alt="" aria-hidden="true" decoding="async" />}
    {view && !preparing && <TurnBanner turn={finished ? null : turn} settled={connected && !showing} own={ownTurn}
      label={ownTurn ? 'Your turn' : (turnName ?? 'Next player') + '’s turn'} />}
    <header className="arena-hud">
      <div>
        <span className="arena-hall-title"><CloverIcon name="spade" />DonKE Match</span>
        <span className="arena-kicker">Clover Kingdom · Live match{state?.admission?.season_title ? ' · ' + state.admission.season_title : ''}{state?.admission?.finals ? ' · Finals' : ''}</span>
        <h1 aria-live="polite" data-own-turn={playable}>{status}</h1>
      </div>
      {remaining !== undefined && !finished && <div className="match-clock" data-urgent={remaining <= 10 && !preparing && ownTurn}>
        <span><CloverIcon name="clock" />{preparing ? 'Hand setup' : 'Time left'}</span>
        <strong aria-label="Seconds remaining">{remaining}<small>s</small></strong>
      </div>}
    </header>
    <div className="arena-tools arena-live-tools">
      <ExpressivePressable className="arena-control arena-icon-action" feedback="tap" onPress={onShowRules}><CloverIcon name="book" />Rules</ExpressivePressable>
      <ExpressivePressable className={finished ? 'arena-control' : 'arena-control clover-danger'} feedback="tap" onPress={leave}>{finished ? 'Back to lobby' : 'Leave match'}</ExpressivePressable>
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
      {preparing ? <CloverHeading title="Hand preparation" character={portrait === 'storm' ? 'yuno' : 'asta'} description="Choose how to arrange your cards" icon="cards"
        characterArt={heroArt} />
        : <ScrollRegion>
        {resultVisible ? <div className="clover-page match-results">
          <OnlineResult id={id} token={token} playerId={playerId} onRematchStart={onRematchStart} theme={theme} view={view} seats={state.seats} playerSeat={seat} playerPortrait={portrait} onExit={leave} />
        </div> : <div className="arena-battlefield">
          <ManaAtmosphere character={portrait === 'storm' ? 'yuno' : 'asta'} />
          <ArenaSeats reaction={seatEmote && { seat: seatEmote.seat, node: reactionNode }} seats={state.seats.flatMap((item, index) => index === seat ? [] : [{
            index, playerId: item.player_id, name: item.display_name, portrait: seatPortrait((index - seat + state.seats.length) % state.seats.length, portrait),
            characterId: item.character_id, characterName: item.character_name,
            count: view.card_counts[index] ?? 0, bot: item.bot,
            status: view.escape_order.includes(index) ? 'escaped' : item.forfeited ? 'forfeited' : view.turn === index ? 'turn' : 'waiting',
            voids: voids.get(index),
            turnClock: view.turn === index ? turnClock : undefined,
          }])} />
          <div className="arena-field">
          <div className="arena-trick-zone screen-bg-parent">
            <TableBackdrop />
            <TrickBoard cards={current?.cards ?? view.table} event={current?.event} names={names} you={seat} />
            {caption && <p className="match-caption" role="status">{matchEventLabel(caption, names, seat)}</p>}
            {!seatEmote && reactionNode}
          </div>
          <aside className="arena-rail" aria-label="Emotes and chat">
            <TableSocial character={state.seats[seat]?.character_id ?? chosenCharacter} feed={feed} seats={state.seats} connected={connected}
              turnSeconds={playable ? remaining : undefined} error={socialError} onSend={command => { if (command.action === 'emote') sentAt.current = Date.now(); return sendSocial(command); }} />
          </aside>
          </div>
        </div>}
      </ScrollRegion>}
      {fx.active && <FxClip key={fx.active.id} name={fx.active.name} mode="overlay" onDone={fx.done} />}
      {!finished && <HandControls playerId={playerId} gameId={id} view={view} preparing={preparing} playable={playable} pending={pending} selected={selected}
        playerName={state.seats[seat]?.bot ? 'Your seat · Bot' : 'You'} portrait={portrait}
        characterId={state.seats[seat]?.character_id ?? chosenCharacter} characterName={state.seats[seat]?.character_name}
        turnClock={ownTurn ? turnClock : undefined}
        onSelect={setSelected} onPlay={submit} />}
    </>}
  </main>;
}
