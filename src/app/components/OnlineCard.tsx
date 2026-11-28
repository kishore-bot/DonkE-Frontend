import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { Text } from '../../shared/ui/Text';
import { styles } from '../styles/styles';

export function OnlineCard({ theme, signedIn, onOpenLobby }: {
  theme: TableTheme; signedIn: boolean; onOpenLobby: () => void;
}) {
  return (
    <CredGlassCard theme={theme} style={{ marginTop: 14 }}>
      <Block style={styles.rowBetween}>
        <Block style={{ flex: 1 }}>
          <Text style={[styles.cardHeading, { color: theme.textPrimary }]}>
            Play online
          </Text>
          <Text style={[styles.cardSub, { color: theme.textMuted }]}>
            Classic, Ranked MMR & Private Squad Rooms
          </Text>
        </Block>
        <ExpressivePressable onPress={onOpenLobby}>
          <Block style={[styles.smallPillBtn, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}>
            <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>
              {signedIn ? 'Enter lobby' : 'Sign in'}
            </Text>
          </Block>
        </ExpressivePressable>
      </Block>
    </CredGlassCard>
  );
}
