import type { usePractice } from '../../features/practice/hooks/usePractice';
import type { ThemeId } from '../../shared/theme/sceneThemes';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { HandDock } from '../components/table/HandDock';
import { OpponentSeats } from '../components/table/OpponentSeats';
import { TrickArena } from '../components/table/TrickArena';
import { asStoryAttempt } from '../helpers/storyAttempt';
import { styles } from '../styles/styles';

export function TableScreen({ theme, sceneTheme, game, storyTable, showEvents, onToggleEvents, onLeave, onViewResult }: {
  theme: TableTheme; sceneTheme: ThemeId; game: ReturnType<typeof usePractice>;
  storyTable: boolean; showEvents: boolean; onToggleEvents: () => void; onLeave: () => void; onViewResult: () => void;
}) {
  const view = game.session?.view;
  const events = game.session?.events ?? [];
  const storyAttempt = asStoryAttempt(game.session);
  return (
    <Block style={[styles.tableContainer, { backgroundColor: theme.tableFelt }]}>
      <Block style={styles.tableTopBar}>
        <Text style={{ color: theme.textPrimary, fontWeight: '900' }}>{storyTable ? 'STORY DUEL' : 'PRACTICE · RUST ENGINE'}</Text>
        <Block style={{ flexDirection: 'row', gap: 8 }}>
          <ExpressivePressable onPress={onToggleEvents}><Text style={[styles.tableTinyBtn, { color: theme.textPrimary }]}>Events</Text></ExpressivePressable>
          <ExpressivePressable onPress={onLeave}><Text style={[styles.tableTinyBtn, { color: '#ffc0c8' }]}>Leave</Text></ExpressivePressable>
        </Block>
      </Block>
      {game.error && <Text style={{ color: '#ffb5bd', padding: 12 }}>{game.error}</Text>}
      {!view ? <Text style={{ color: theme.textPrimary, padding: 14 }}>{game.busy ? 'Dealing cards…' : storyTable ? 'Story duel is unavailable' : 'Practice is unavailable'}</Text> : <>
        <ScrollRegion contentStyle={styles.tablePlayfield}>
          <OpponentSeats theme={theme} view={view} rival={storyAttempt?.rival} />
          <TrickArena view={view} events={events} sceneTheme={sceneTheme} storyAttempt={storyAttempt} />
        </ScrollRegion>
        {showEvents && <section className="table-event-log" aria-label="Table events" tabIndex={0}>
          {events.length ? events.map((event, index) =>
            <Text key={index} style={{ color: theme.textPrimary }}>{event.event === 'vettu' ? 'Strike' : event.event.replaceAll('_', ' ')}</Text>)
            : <Text style={{ color: theme.textPrimary }}>No moves yet.</Text>}
        </section>}
        <HandDock theme={theme} view={view} game={game} onViewResult={onViewResult} />
      </>}
    </Block>
  );
}
