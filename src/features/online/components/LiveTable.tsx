import { useEffect, useRef, useState } from 'react';
import { playSound } from '../../../shared/audio/sfx';
import { cue } from '../../../shared/feedback/cues';
import { useTableCues } from '../../table/hooks/useTableCues';
import { useSuitVoids } from '../../table/hooks/useSuitVoids';
import { heroMvp, heroPortrait, isHero } from '../../season/heroes';
import { matchCharacter } from '../../table/components/MatchCharacterAvatar';
import { TableReaction } from '../../table/components/TableReaction';
import { EmoteAction } from '../../table/components/EmoteAction';
import { StrikeCut } from '../../table/components/StrikeCut';
import { StadiumIcon } from '../../table/components/StadiumIcon';
import { OWN_CHIP, seatSlot } from '../../table/helpers/stage';
import { useStrikeCut } from '../../table/hooks/useStrikeCut';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../../shared/ui/ScrollRegion';
import { ArenaSeats, seatPortrait, seatStageArt } from '../../table/components/ArenaSeats';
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

/** The countdown ring around the seconds left. `total` is the longest the clock has shown for this deadline. */
function Countdown({ seconds, total, urgent, label }: { seconds: number; total: number; urgent: boolean; label: string }) {
  const done = Math.min(1, Math.max(0, 1 - seconds / Math.max(total, 1)));
  return <span className="st-count" data-urgent={urgent} role="timer" title={label}>
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle className="st-count-track" cx="20" cy="20" r="17" />
      <circle className="st-count-arc" cx="20" cy="20" r="17" pathLength="100" strokeDasharray="100" strokeDashoffset={Math.round(done * 100)} />
    </svg>
    <strong aria-label="Seconds remaining">{seconds}<small>s</small></strong>
  </span>;
}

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
  // The ring needs the length of this clock: the most it has shown since the deadline began.
  const span = useRef<{ deadline?: number | null; total: number }>({ total: 1 });
  if (span.current.deadline !== deadline) span.current = { deadline, total: remaining ?? 1 };
  if (remaining !== undefined && remaining > span.current.total) span.current.total = remaining;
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
  const total = state?.seats.length ?? 0;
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
  const ownCharacter = state?.seats[seat]?.character_id ?? chosenCharacter;
  /** A seat's character art and name, for the emote and Strike actions. */
  const stage = (index: number) => {
    const entry = state?.seats[index];
    const relative = (index - seat + total) % total;
    const character = entry?.character_id ?? (index === seat ? chosenCharacter : undefined);
    return { character, name: entry?.display_name,
      art: seatStageArt(character, index === seat ? portrait : seatPortrait(relative, portrait)) };
  };
  const emoteSeat = reaction && stage(reaction.seat);
  const reactionNode = reaction && emoteSeat && <EmoteAction key={reaction.id} id={reaction.id} sku={reaction.value} seat={reaction.seat}
    own={reaction.seat === seat} art={emoteSeat.art}
    spot={reaction.seat === seat ? OWN_CHIP : seatSlot((reaction.seat - seat + total) % total, total).chip}>
    <TableReaction sku={reaction.value} character={emoteSeat.character} performer={performer} player={player}
      own={reaction.seat === seat} label={emoteLabel(reaction.value)} />
  </EmoteAction>;
  // Voice chat needs another person at the table; bots cannot talk.
  const company = state?.seats.some(item => !item.bot && item.player_id && item.player_id !== playerId);
  const fx = useFxOverlay();
  useTableCues({ view, current, playing: showing, you: seat, error, onFx: fx.play });
  const cut = useStrikeCut(current, seat, stage);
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
  const heroArt = isHero(ownCharacter) ? heroPortrait(ownCharacter) : undefined;
  return <main className="stadium screen-bg-parent" data-preparing={preparing} data-finished={resultVisible} data-cut={cut ? (cut.own ? 'own' : 'seat') : undefined}>
    <TableBackdrop />
    <span className="stadium-vignette" aria-hidden="true" />
    <header className="st-bar">
      <h1 className="st-sr">Live match{state?.admission?.season_title ? ' · ' + state.admission.season_title : ''}{state?.admission?.finals ? ' · Finals' : ''}</h1>
      <div className="st-turn" data-own-turn={playable} data-waiting={!ownTurn || undefined}>
        {remaining !== undefined && !finished && <Countdown seconds={remaining} total={span.current.total}
          urgent={remaining <= 10 && !preparing && ownTurn} label={preparing ? 'Hand setup' : 'Time left'} />}
        <p className="st-status" aria-live="polite">{status}</p>
      </div>
      <div className="st-tools">
        <ExpressivePressable className="st-round" label="Rules" feedback="tap" onPress={onShowRules}><StadiumIcon name="rules" /></ExpressivePressable>
        {company && <TableVoice gameId={id} token={token} />}
        <ExpressivePressable className={finished ? 'st-round' : 'st-round st-danger'} label={finished ? 'Back to lobby' : 'Leave match'} feedback="tap" onPress={leave}>
          <StadiumIcon name="leave" />
        </ExpressivePressable>
      </div>
    </header>
    {view && !preparing && <TurnBanner turn={finished ? null : turn} settled={connected && !showing} own={ownTurn}
      label={ownTurn ? 'Your turn' : (turnName ?? 'Next player') + '’s turn'} />}
    {!connected && !finished && <section className="arena-recovery">
      <div className="queue-sigil" data-error={Boolean(error)}><CloverIcon name="clover" /></div>
      <div><strong>{error ? 'Connection interrupted' : 'Connecting to the table'}</strong>
        {error && <p role="alert">{error}</p>}</div>
      {error && <button className="clover-button" onClick={reconnect}>Reconnect</button>}
    </section>}
    {connected && error && !finished && <p className="error st-error" role="alert">{error}</p>}
    {state && view && <>
      {preparing ? <CloverHeading title="Hand preparation" character={portrait === 'storm' ? 'yuno' : 'asta'} description="Choose how to arrange your cards" icon="cards"
        characterArt={heroArt} />
        : resultVisible ? <ScrollRegion><div className="clover-page match-results">
          <OnlineResult id={id} token={token} playerId={playerId} onRematchStart={onRematchStart} theme={theme} view={view} seats={state.seats} playerSeat={seat} playerPortrait={portrait} onExit={leave} />
        </div></ScrollRegion>
        : <section className="st-field" aria-label="Battlefield">
          <ArenaSeats arc you={seat} total={total} seats={state.seats.flatMap((item, index) => index === seat ? [] : [{
            index, playerId: item.player_id, name: item.display_name, portrait: seatPortrait((index - seat + total) % total, portrait),
            characterId: item.character_id, characterName: item.character_name,
            count: view.card_counts[index] ?? 0, bot: item.bot,
            status: view.escape_order.includes(index) ? 'escaped' : item.forfeited ? 'forfeited' : view.turn === index ? 'turn' : 'waiting',
            voids: voids.get(index),
            turnClock: view.turn === index ? turnClock : undefined,
          }])} />
          <div className="st-table" data-drop-zone>
            <TrickBoard cards={current?.cards ?? view.table} event={current?.event} names={names} you={seat} total={total} />
          </div>
          {caption && <p className="match-caption st-toast" role="status">{matchEventLabel(caption, names, seat)}</p>}
          {reactionNode}
          <aside className="st-rail" aria-label="Emotes and chat">
            <TableSocial character={state.seats[seat]?.character_id ?? chosenCharacter} feed={feed} seats={state.seats} connected={connected}
              turnSeconds={playable ? remaining : undefined} error={socialError} onSend={command => { if (command.action === 'emote') sentAt.current = Date.now(); return sendSocial(command); }} />
          </aside>
        </section>}
      {fx.active && <FxClip key={fx.active.id} name={fx.active.name} mode="overlay" onDone={fx.done} />}
      {!finished && <HandControls playerId={playerId} gameId={id} view={view} preparing={preparing} playable={playable} pending={pending} selected={selected}
        playerName={state.seats[seat]?.bot ? 'Your seat · Bot' : 'You'} portrait={portrait}
        characterId={ownCharacter} characterName={state.seats[seat]?.character_name}
        turnClock={ownTurn ? turnClock : undefined}
        onSelect={setSelected} onPlay={submit} />}
    </>}
    <StrikeCut cut={cut} />
  </main>;
}
