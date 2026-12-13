import type { usePractice } from '../../features/practice/hooks/usePractice';
import { usePracticePlayback } from '../../features/practice/hooks/usePracticePlayback';
import { findDuel } from '../../features/story/helpers/campaignProgress';
import type { CampaignDuel } from '../../features/story/types';
import { ArenaSeats, portraitName, seatPortrait, seatStageArt } from '../../features/table/components/ArenaSeats';
import { StrikeCut } from '../../features/table/components/StrikeCut';
import { TableBackdrop } from '../../features/table/components/TableBackdrop';
import { useStrikeCut } from '../../features/table/hooks/useStrikeCut';
import { TurnBanner } from '../../features/table/components/TurnBanner';
import { matchEventLabel } from '../../features/table/helpers/matchEventLabel';
import { seatsBefore } from '../../features/table/helpers/rewind';
import { useTableCues } from '../../features/table/hooks/useTableCues';
import { useSuitVoids } from '../../features/table/hooks/useSuitVoids';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { CloverIcon } from '../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { FxClip, useFxOverlay } from '../../shared/ui/FxClip';
import { ManaAtmosphere } from '../../shared/ui/ManaAtmosphere';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { HandDock } from '../components/table/HandDock';
import { TrickArena } from '../components/table/TrickArena';
import { asStoryAttempt } from '../helpers/storyAttempt';

export type TableKind = 'practice' | 'story' | 'campaign';

export function TableScreen({ theme, game, tableKind, duel, showEvents, onToggleEvents, onLeave, onViewResult, onShowRules }: {
  theme: TableTheme; game: ReturnType<typeof usePractice>; tableKind: TableKind; duel?: CampaignDuel;
  showEvents: boolean; onToggleEvents: () => void; onLeave: () => void; onViewResult: () => void; onShowRules: () => void;
}) {
  const view = game.session?.view;
  const events = game.session?.events ?? [];
  const playback = usePracticePlayback(game.session);
  const storyAttempt = asStoryAttempt(game.session);
  const chapter = tableKind === 'campaign' && duel ? findDuel(duel) : undefined;
  const title = chapter ? chapter.chapter.title : tableKind === 'story' ? 'STORY DUEL' : 'Practice match';
  const portrait = chapter?.hero.portrait ?? (storyAttempt?.character.stage_theme === 'tempest' ? 'storm' : 'ember');
  const heroName = chapter?.hero.name ?? storyAttempt?.character.name ?? 'You';
  const rivals = chapter?.chapter.rivals ?? (storyAttempt ? [storyAttempt.rival] : undefined);
  // Bots are named for the character drawn at their seat, so the label matches the art.
  const names = ['You', ...(view?.card_counts.slice(1) ?? []).map((_, index) => rivals?.[index] ?? portraitName(seatPortrait(index + 1)))];
  const before = view && seatsBefore(view, playback.ahead);
  const fx = useFxOverlay();
  useTableCues({ view, current: playback.current, playing: playback.playing, you: 0, error: game.error, onFx: fx.play });
  const voids = useSuitVoids(playback.current, game.session?.game_id);
  const cut = useStrikeCut(playback.current, 0, seat => ({ name: names[seat],
    art: seatStageArt(undefined, seat === 0 ? portrait : chapter ? null : storyAttempt ? 'keeper' : seatPortrait(seat)) }));
  // While moves are being shown, the table points at whoever made the current one.
  const actor = playback.current?.event.seat;
  const turn = playback.playing ? actor : view?.turn;
  const status = !view ? 'Preparing the arena'
    : playback.playing ? (actor === undefined ? 'Watch the table' : actor === 0 ? 'Your move' : names[actor] + '’s move')
    : view.outcome ? 'Match complete' : view.turn === 0 ? 'Your turn' : 'Waiting for the table';
  return (
    <main className="arena-match screen-bg-parent">
      <TableBackdrop />
      <span className="stadium-vignette" aria-hidden="true" />
      {view && <TurnBanner turn={view.outcome ? null : view.turn} settled={!playback.playing} own={view.turn === 0}
        label={view.turn === 0 ? 'Your turn' : (view.turn != null ? names[view.turn] : '') + '’s turn'} />}
      <header className="arena-hud">
        <div><span className="arena-hall-title">{tableKind === 'practice' && <CloverIcon name="spade" />}DonKE Match</span><span className="arena-kicker">{title}</span>
          <h1 aria-live="polite" data-own-turn={!playback.playing && view?.turn === 0}>{status}</h1></div>
        <div className="arena-tools">
          <ExpressivePressable className="arena-control arena-icon-action" onPress={onShowRules} feedback="tap">
            {tableKind === 'practice' && <CloverIcon name="book" />}Rules
          </ExpressivePressable>
          <ExpressivePressable className="arena-control" onPress={onToggleEvents} pressed={showEvents} feedback="tap">Events</ExpressivePressable>
          <ExpressivePressable className="arena-control clover-danger" onPress={onLeave} feedback="tap">Leave</ExpressivePressable>
        </div>
      </header>
      {game.error && <div className="table-problem" role="alert">
        <p>{game.error}</p>
        {game.offline && <small>We will try again on our own when you are back online.</small>}
        <div className="table-problem-actions">
          <ExpressivePressable className="clover-button clover-primary" label="Retry" feedback="tap" pending={game.busy} onPress={game.retry}>Retry</ExpressivePressable>
          {!view && <ExpressivePressable className="clover-button clover-quiet" label="Back to home" feedback="tap" onPress={onLeave}>Back to home</ExpressivePressable>}
        </div>
      </div>}
      {!view || !before ? (game.error ? null : <Text style={{ color: theme.textPrimary, padding: 14 }}>{game.busy ? 'Dealing cards…' : tableKind === 'practice' ? 'Practice is unavailable' : 'Story duel is unavailable'}</Text>) : <>
        <ScrollRegion>
          <div className="arena-battlefield">
            <ManaAtmosphere character={portrait === 'storm' ? 'yuno' : 'asta'} />
            <ArenaSeats seats={before.counts.slice(1).map((count, index) => ({
              index: index + 1, name: names[index + 1]!,
              // Campaign rivals without artwork show their initial.
              portrait: chapter ? null : storyAttempt ? 'keeper' : seatPortrait(index + 1), count, bot: !rivals,
              status: before.escaped.has(index + 1) ? 'escaped' : turn === index + 1 ? 'turn' : 'waiting',
              voids: voids.get(index + 1),
            }))} />
            <TrickArena view={view} events={events} playback={playback} names={names} storyAttempt={storyAttempt} />
          </div>
        </ScrollRegion>
        {showEvents && <section className="table-event-log" aria-label="Table events" tabIndex={0}>
          {events.length ? events.map((event, index) =>
            <Text key={index} style={{ color: theme.textPrimary }}>{matchEventLabel(event, names, 0) || event.event.replaceAll('_', ' ')}</Text>)
            : <Text style={{ color: theme.textPrimary }}>No moves yet.</Text>}
        </section>}
        <HandDock view={view} game={game} portrait={portrait} name={heroName} playing={playback.playing}
          practice={tableKind === 'practice'} onViewResult={onViewResult} />
      </>}
      {fx.active && <FxClip key={fx.active.id} name={fx.active.name} mode="overlay" onDone={fx.done} />}
      <StrikeCut cut={cut} />
    </main>
  );
}
