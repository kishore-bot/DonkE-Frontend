import type { usePractice } from '../../features/practice/hooks/usePractice';
import { ArenaSeats, seatPortrait } from '../../features/table/components/ArenaSeats';
import type { ThemeId } from '../../shared/theme/sceneThemes';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { CloverIcon } from '../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { HandDock } from '../components/table/HandDock';
import { TrickArena } from '../components/table/TrickArena';
import { asStoryAttempt } from '../helpers/storyAttempt';

export function TableScreen({ theme, sceneTheme, game, tableKind, showEvents, onToggleEvents, onLeave, onViewResult, onShowRules }: {
  theme: TableTheme; sceneTheme: ThemeId; game: ReturnType<typeof usePractice>;
  tableKind: 'practice' | 'story' | 'prologue'; showEvents: boolean; onToggleEvents: () => void; onLeave: () => void; onViewResult: () => void; onShowRules: () => void;
}) {
  const view = game.session?.view;
  const events = game.session?.events ?? [];
  const storyAttempt = asStoryAttempt(game.session);
  const title = { practice: 'Practice match', story: 'STORY DUEL', prologue: 'PROLOGUE · THE MOON GATE' }[tableKind];
  const portrait = storyAttempt?.character.stage_theme === 'tempest' ? 'storm' : 'ember';
  const rival = tableKind === 'prologue' ? 'The Gatekeeper' : storyAttempt?.rival;
  const status = !view ? 'Preparing the arena' : view.outcome ? 'Match complete'
    : view.turn === 0 ? 'Your turn' : 'Waiting for the table';
  return (
    <main className="arena-match">
      <header className="arena-hud">
        <div><span className="arena-hall-title">{tableKind === 'practice' && <CloverIcon name="spade" />}DonKE Match</span><span className="arena-kicker">{title}</span>
          <h1 aria-live="polite" data-own-turn={view?.turn === 0}>{status}</h1></div>
        <div className="arena-tools">
          <ExpressivePressable className="arena-control arena-icon-action" onPress={onShowRules} feedback="tap">
            {tableKind === 'practice' && <CloverIcon name="book" />}Rules
          </ExpressivePressable>
          <ExpressivePressable className="arena-control" onPress={onToggleEvents} pressed={showEvents} feedback="tap">Events</ExpressivePressable>
          <ExpressivePressable className="arena-control" onPress={onLeave} feedback="tap">Leave</ExpressivePressable>
        </div>
      </header>
      {game.error && <Text style={{ color: '#ffb5bd', padding: 12 }}>{game.error}</Text>}
      {!view ? <Text style={{ color: theme.textPrimary, padding: 14 }}>{game.busy ? 'Dealing cards…' : tableKind === 'practice' ? 'Practice is unavailable' : 'Story duel is unavailable'}</Text> : <>
        <ScrollRegion>
          <div className="arena-battlefield">
            <ArenaSeats seats={view.card_counts.slice(1).map((count, index) => ({
              index: index + 1, name: rival ?? 'Bot ' + (index + 1),
              portrait: rival ? 'keeper' : seatPortrait(index + 1), count, bot: !rival,
              status: view.escape_order.includes(index + 1) ? 'escaped' : view.turn === index + 1 ? 'turn' : 'waiting',
            }))} />
            <TrickArena view={view} events={events} sceneTheme={sceneTheme} storyAttempt={storyAttempt} />
          </div>
        </ScrollRegion>
        {showEvents && <section className="table-event-log" aria-label="Table events" tabIndex={0}>
          {events.length ? events.map((event, index) =>
            <Text key={index} style={{ color: theme.textPrimary }}>{event.event === 'vettu' ? 'Strike' : event.event.replaceAll('_', ' ')}</Text>)
            : <Text style={{ color: theme.textPrimary }}>No moves yet.</Text>}
        </section>}
        <HandDock view={view} game={game} portrait={portrait} name={storyAttempt?.character.name ?? 'You'}
          practice={tableKind === 'practice'} onViewResult={onViewResult} />
      </>}
    </main>
  );
}
