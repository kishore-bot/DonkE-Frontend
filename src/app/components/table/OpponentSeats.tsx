import type { View } from '../../../domain/match';
import type { TableTheme } from '../../../shared/theme/tableThemes';
import { Block } from '../../../shared/ui/Block';
import { Text } from '../../../shared/ui/Text';
import { styles } from '../../styles/styles';

export function OpponentSeats({ theme, view, rival }: { theme: TableTheme; view: View; rival?: string }) {
  return (
    <Block style={styles.opponentsRow}>
      {view.card_counts.slice(1).map((count, index) => <Block key={index} style={styles.opponentSeat}>
        <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>{rival ?? 'Bot ' + (index + 1)}</Text>
        <Text style={{ color: theme.secondary }}>{view.escape_order.includes(index + 1) ? 'Escaped' : count + ' cards'}</Text>
      </Block>)}
    </Block>
  );
}
