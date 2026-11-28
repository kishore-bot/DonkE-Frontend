import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { Text } from '../../shared/ui/Text';
import { styles } from '../styles/styles';

export function EventCards({ theme }: { theme: TableTheme }) {
  return <>
    <Text style={[styles.sectionEyebrow, { color: theme.textMuted }]}>
      MAIN EVENTS · POWER SYSTEM
    </Text>
    <Block style={styles.eventRow}>
      {[
        { title: theme.strikeLabel, sub: 'Off-suit cut' },
        { title: 'CLEAN ESCAPE', sub: '0 Cards Win' },
        { title: 'DONKEY VOID', sub: 'Last Seat' },
      ].map((ev, i) => (
        <CredGlassCard key={i} theme={theme} style={styles.eventMiniCard}>
          <Text style={[styles.eventTitle, { color: theme.textPrimary }]}>
            {ev.title}
          </Text>
          <Text style={[styles.eventSub, { color: theme.accentGlow }]}>
            {ev.sub}
          </Text>
        </CredGlassCard>
      ))}
    </Block>
  </>;
}
